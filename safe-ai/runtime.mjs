// No global fetch or outbound intercepts. This code can only address the local
// container port. Cloudflare blocks Internet traffic at container startup.
export async function startSafeContainer(container, sleep) {
  if (!container.running) container.start({ image: container.images.base, instance: "lite", enableInternet: false });
  await container.setInactivityTimeout(120000);
  const port = container.getTcpPort(8080);
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const health = await port.fetch("http://container/health", { signal: AbortSignal.timeout(1000) });
      await health.body?.cancel();
      if (health.ok) return;
    } catch { /* Cold-start health probe only; inference is never retried. */ }
    await sleep(200);
  }
  throw Error("Private model did not become ready.");
}
export function safeCompletion(data, search = false) {
  if (!data || Object.keys(data).some((k) => !["messages", "max_tokens"].includes(k)) ||
      data.max_tokens !== (search ? 600 : 180) || !Array.isArray(data.messages) || data.messages.length !== 2 ||
      data.messages.some((m, i) => !m || m.role !== ["system", "user"][i] || typeof m.content !== "string" || m.content.length > (search && i === 1 ? 10000 : 1000) || Object.keys(m).some((k) => !["role", "content"].includes(k))))
    throw Error("Invalid private inference request.");
  return { messages: data.messages.map(({ role, content }) => ({ role, content })),
    max_tokens: search ? 600 : 180, temperature: 0.2, stream: false, cache_prompt: false };
}
