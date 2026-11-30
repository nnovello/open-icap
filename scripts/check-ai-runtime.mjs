// Integration check against workerd, rather than Node's more permissive fetch.
// Use an installed miniflare, or set ICAP_MINIFLARE_MODULE_PATH to its entrypoint.
// Only dummy credentials and in-process fake services are used; no provider calls.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const { Miniflare, convertV4MiniflareOptions } = await import(process.env.ICAP_MINIFLARE_MODULE_PATH || "miniflare");
const strip = (source) => source.replace(/^import.*;\r?\n/gm, "").replace(/^export /gm, "");
const support = (await Promise.all(["src/security.mjs", "public/quality-elements.mjs", "public/resource-catalog.mjs", "public/ai-policy.mjs"]
  .map(async (file) => strip(await readFile(new URL("../" + file, import.meta.url), "utf8"))))).join("\n");
const ai = strip(await readFile(new URL("../src/ai.mjs", import.meta.url), "utf8"));
const handler = `export default { async fetch(request, env) {
  try {
    const url = new URL(request.url), mode = url.searchParams.get("mode") || "full";
    const result = url.pathname === "/search"
      ? await generateSearchAnswer(env, mode, { modelContext: "Authored ICAP guidance" })
      : await generateAIQuestions(env, mode, url.pathname === "/worksheet" ? "worksheet:self-management:1:q1" : "goal");
    return Response.json({ result });
  } catch (error) { return Response.json({ error: error.message }, { status: error.status || 500 }); }
} };`;
for (const scenario of ["old-option", "fixed"]) {
  let externalCalls = 0, privateCalls = 0;
  const reply = () => Response.json({ choices: [{ message: { content: "What would you like to explore?" } }] });
  const options = {
    modules: true,
    compatibilityDate: "2026-11-18",
    script: support + "\n" + (scenario === "old-option" ? ai.replaceAll('redirect: "manual"', 'redirect: "error"') : ai) + "\n" + handler,
    bindings: { FULL_AI_API_KEY: "dummy-runtime-key", FULL_AI_MODEL: "gpt-4.1-mini" },
    outboundService: async (request) => {
      externalCalls++;
      assert.equal(request.url, "https://api.openai.com/v1/chat/completions");
      assert.equal(request.headers.get("Authorization"), "Bearer dummy-runtime-key");
      return reply();
    },
    serviceBindings: { SAFE_AI: async (request) => {
      privateCalls++;
      assert.equal(new URL(request.url).hostname, "safe-ai.internal");
      assert.equal(request.headers.get("Authorization"), null);
      return reply();
    } },
  };
  const runtime = new Miniflare(convertV4MiniflareOptions ? convertV4MiniflareOptions(options) : options);
  try {
    for (const mode of ["full", "safe"]) for (const feature of ["questions", "search", "worksheet"]) {
      const response = await runtime.dispatchFetch(`https://worker.test/${feature}?mode=${mode}`);
      assert.equal(response.status, scenario === "old-option" ? 503 : 200, await response.text());
    }
    assert.equal(externalCalls, scenario === "old-option" ? 0 : 3);
    assert.equal(privateCalls, scenario === "old-option" ? 0 : 3);
    console.log(scenario === "old-option" ? "Confirmed old redirect option fails before any AI request leaves workerd." : "Full AI and Safe AI question/search/worksheet calls pass in workerd with redirects disabled.");
  } finally { await runtime.dispose(); }
}
