import { DurableObject } from "cloudflare:workers";
import { startSafeContainer, safeCompletion } from "./runtime.mjs";

export class SafeAI extends DurableObject {
  starting;
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "POST" || !["/questions", "/search"].includes(url.pathname)) return new Response(null, { status: 404 });
    let completion;
    try {
      // Bound the request without trusting a caller-supplied Content-Length.
      const reader = request.body?.getReader();
      if (!reader) throw Error();
      const chunks = []; let length = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > (url.pathname === "/search" ? 48000 : 6000)) { await reader.cancel(); throw Error(); }
        chunks.push(value);
      }
      const body = new Uint8Array(length); let offset = 0;
      for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
      completion = safeCompletion(JSON.parse(new TextDecoder().decode(body)), url.pathname === "/search");
    } catch { return new Response("Invalid private inference request.", { status: 400 }); }
    try {
      this.starting ??= startSafeContainer(this.ctx.container, (ms) => scheduler.wait(ms)).finally(() => { this.starting = undefined; });
      await this.starting;
      return await this.ctx.container.getTcpPort(8080).fetch("http://container/v1/chat/completions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(completion), signal: AbortSignal.timeout(30000), redirect: "manual",
      });
    } catch { return new Response("Private model unavailable.", { status: 503 }); }
  }
}
export default {
  async fetch(request, env) {
    // No public route is provisioned. A service binding is the only caller.
    if (new URL(request.url).hostname !== "safe-ai.internal") return new Response(null, { status: 404 });
    return env.SAFE_AI_CONTAINER.getByName("private-inference-v1").fetch(request);
  },
};
