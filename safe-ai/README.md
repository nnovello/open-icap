# Private Safe AI service

**Model sourced from [Hugging Face · New York](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct)**  
<small>Model: SmolLM2-135M-Instruct</small>

Hugging Face, Inc. is based in New York, United States, with operations in France. It develops this model; questions and records are not sent to Hugging Face. The deployment uses a compressed (quantized) copy published by bartowski and runs it privately on Cloudflare. See [Hugging Face company information](https://huggingface.co/privacy).

This deployable service uses the Apache 2.0 model with approximately 105 MB of Q4_K_M weights. Runtime memory and the complete Docker image are larger than the weight file. It is intended for short optional planning questions, not student assessment, legal interpretation, eligibility or automated review decisions. Evaluate its output for your deployment before enabling it.

- Original model and license: https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct
- Quantized weights, immutable revision and SHA256: https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/blob/09816acd5d99df7be770d85ea30822623dab342c/SmolLM2-135M-Instruct-Q4_K_M.gguf
- Runtime: https://github.com/ggml-org/llama.cpp/tree/master/tools/server
- Cloudflare no-egress boundary: https://developers.cloudflare.com/containers/configuration/outbound-traffic/
- Container lifecycle API and configuration: https://developers.cloudflare.com/containers/get-started/

PII means personally identifiable information, such as student names, student IDs, or other details that identify a student.

## Deployment

Requires a Cloudflare account with Containers, Docker running locally, and a Wrangler version supporting the November 2026 Container API. This is a separate private Worker; do not upload the weights to the main app's Worker bundle (Workers have a 128 MB isolate memory limit).

From this directory run `npx wrangler deploy`. Build-time network access downloads the public model only; the Dockerfile pins its revision and verifies its checksum. Pin the llama.cpp server image to a reviewed digest in your production image policy. Retain the model's Apache 2.0 license and attribution when distributing the image. The service has no public workers.dev address, previews, custom domain or route. Keep it that way.

In the main application's `wrangler.jsonc`, add:

```json
"services": [{ "binding": "SAFE_AI", "service": "open-icap-safe-ai" }]
```

Add `SAFE_AI_ISOLATION: "no-egress-v1"` to the main Worker's vars after deploying and verifying this service. This flag declares the operator has installed this exact isolation boundary; it is not an independent network audit. Deploy the main Worker, then choose Safe AI in Account controls. The private Sites review deployment does not automatically provision this separate service or its binding.

The Durable Object always starts containers with `enableInternet: false`. No outbound intercepts are registered, so neither DNS/HTTP/HTTPS nor other public Internet connections are available to the model process. No provider credentials are passed to the container. Inference uses a local port; no external model fallback exists. Model weights are included in the image, so cold starts require no download. The model is given no executable tools. Neither the application nor the service logs prompts or outputs; Cloudflare remains the infrastructure processor.

## Verification before activation

1. Build the image for linux/amd64 and run it locally with `--network none`. Confirm startup and an actual chat completion through a local in-container probe. Docker is unavailable in the current development environment, so live model inference was not verified here.
2. Deploy to Cloudflare and test the authenticated `/api/ai/questions` route in Safe AI mode. Verify blocked public-network probes from inside a test container using the same start configuration, including DNS, HTTP/HTTPS and a non-HTTP port. Do not add outbound intercepts to make probes succeed.
3. Verify a model error returns an unavailable response without any external-provider request. Set No AI and confirm direct AI requests fail while ordinary record edits and exports still work. Check that stale in-flight results are discarded after a policy revision.

The repository tests exercise the start configuration, private-port routing inputs and application mode boundaries with fakes. They do not substitute for deploying and validating Cloudflare's network enforcement or evaluating model output quality.


Workspace search uses the private `/search` route with the same strict identity-free context as Full AI (up to 9,000 characters): authored topics/guidance, summary counts and approved requirement statuses under temporary labels such as `Student 003`. Original questions, names, real IDs, contact details, school/staff identities, free-text records, uploaded evidence, filenames and identity mappings are excluded. The UI restores real names after inference only for authorized staff with student details revealed. Search uses up to 600 output tokens and a 4,096-token model context. Planning questions continue to use `/questions` with static feature context and 180 output tokens. Redeploy this service with the main application when upgrading from the questions-only version. Both routes keep prompt caching disabled and share the same no-egress container; neither falls back to external inference. The small model may provide limited explanations; ICAP also displays deterministic local facts and guidance.
