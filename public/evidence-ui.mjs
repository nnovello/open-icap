import { escapeHtml as e } from "./model.mjs";
import { evidenceSize } from "./evidence-policy.mjs";

let evidencePreview = null;
export function closeEvidencePreview() { evidencePreview?.close(); }
export async function previewEvidenceDocument(document, getBlob, download) {
  closeEvidencePreview();
  const dialog = window.document.createElement("dialog");
  evidencePreview = dialog;
  dialog.className = "evidence-preview-dialog";
  dialog.innerHTML = `<header class="evidence-preview-head"><div><h2>${e(document.filename)}</h2><p>${e(document.academic_year)} · ${e(evidenceSize(document.byte_size))} · Added ${e(new Date(document.created_at).toLocaleString())}</p></div><button type="button" class="btn small" data-evidence-download>Download original</button><button type="button" class="icon-button" data-evidence-close aria-label="Close evidence preview">×</button></header><div class="evidence-preview-body" aria-live="polite"><p>Loading preview…</p></div>`;
  window.document.body.append(dialog);
  const urls = [];
  let pdfLoading = null;
  let pdfRender = null;
  dialog.addEventListener("close", () => { pdfRender?.cancel(); pdfLoading?.destroy()?.catch(() => {}); urls.forEach((url) => URL.revokeObjectURL(url)); dialog.remove(); if (evidencePreview === dialog) evidencePreview = null; }, { once: true });
  dialog.querySelector("[data-evidence-close]").onclick = () => dialog.close();
  dialog.querySelector("[data-evidence-download]").onclick = async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try { await download(); } catch (error) { dialog.querySelector(".evidence-preview-body").textContent = error.message; }
    finally { button.disabled = false; }
  };
  dialog.addEventListener("keydown", (event) => { if (event.key === "Escape") event.stopPropagation(); });
  dialog.showModal();
  const body = dialog.querySelector(".evidence-preview-body");
  try {
    let blob = await getBlob();
    if (!dialog.open) return;
    if (document.content_type === "application/pdf") {
      body.textContent = "Preparing PDF preview…";
      const pdfjs = await import("/pdfjs.mjs");
      if (!dialog.open) return;
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs-worker.mjs";
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (!dialog.open) return;
      pdfLoading = pdfjs.getDocument({ data: bytes, isEvalSupported: false, disableFontFace: true, useWasm: false, cMapUrl: "/pdf/cmaps/", cMapPacked: true, standardFontDataUrl: "/pdf/standard_fonts/", wasmUrl: "/pdf/wasm/", verbosity: 0 });
      const pdf = await pdfLoading.promise;
      if (!dialog.open) return;
      body.innerHTML = '<nav class="pdf-preview-controls" aria-label="PDF pages"><button type="button" class="btn small" data-pdf-prev>Previous page</button><span data-pdf-page aria-live="polite"></span><button type="button" class="btn small" data-pdf-next>Next page</button></nav><div class="pdf-preview-page"><canvas role="img"></canvas></div>';
      const canvas = body.querySelector("canvas");
      const prev = body.querySelector("[data-pdf-prev]");
      const next = body.querySelector("[data-pdf-next]");
      let pageNumber = 1;
      const renderPage = async () => {
        prev.disabled = next.disabled = true;
        body.querySelector("[data-pdf-page]").textContent = `Page ${pageNumber} of ${pdf.numPages}`;
        const page = await pdf.getPage(pageNumber);
        if (!dialog.open) return;
        const original = page.getViewport({ scale: 1 });
        const scale = Math.min(Math.max(0.2, (body.clientWidth - 32) / original.width), 2) * Math.min(window.devicePixelRatio || 1, 2);
        const boundedScale = Math.min(scale, Math.sqrt(16000000 / (original.width * original.height)));
        const viewport = page.getViewport({ scale: boundedScale });
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
        canvas.setAttribute("aria-label", `PDF evidence, page ${pageNumber} of ${pdf.numPages}`);
        pdfRender = page.render({ canvasContext: canvas.getContext("2d"), canvas, viewport });
        await pdfRender.promise;
        prev.disabled = pageNumber === 1; next.disabled = pageNumber === pdf.numPages;
      };
      const changePage = async (direction) => { pageNumber += direction; try { await renderPage(); } catch { if (dialog.open) body.textContent = "This PDF page could not be rendered. Download the original to view it."; } };
      prev.onclick = () => changePage(-1); next.onclick = () => changePage(1);
      await renderPage();
      return;
    }
    if (["image/heic", "image/heif"].includes(document.content_type)) {
      body.textContent = "Preparing image preview…";
      const { heicTo } = await import("/heic-decoder.mjs");
      if (!dialog.open) return;
      blob = await heicTo({ blob, type: "image/jpeg", quality: 0.85 });
      if (!dialog.open) return;
    }
    const url = URL.createObjectURL(blob); urls.push(url);
    const element = window.document.createElement("img");
    element.alt = document.filename;
    element.onerror = () => { body.textContent = "This image cannot be displayed by your browser. Download the original to view it in an image application."; };
    element.src = url;
    body.replaceChildren(element);
  } catch (error) {
    if (dialog.open) body.textContent = "Preview unavailable. You can download the original. " + (error.message || "The image could not be decoded.");
  }
}
