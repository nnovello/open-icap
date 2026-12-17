// This component owns the live stream and preview only. The existing evidence
// handler owns the scoped attachment and must recheck the destination on save.
export function mountWorksheetCamera(host, { allowed, onCapture, demo = true }) {
  const doc = host.ownerDocument;
  const win = doc.defaultView;
  const dialog = host.closest("dialog");
  const devices = win.navigator.mediaDevices;
  const secure = win.isSecureContext && win.top === win &&
    (win.location.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(win.location.hostname));
  host.innerHTML = `<section class="worksheet-camera" aria-label="Scan a worksheet">
    <h3>Scan a worksheet</h3>
    ${demo ? "<p class='scan-warning'><strong>Fictional demo only.</strong> Use a blank worksheet. The demo keeps confirmed scans in this tab until you reload it.</p>" : ""}
    <p>Use a phone camera or laptop webcam without adding a copy to Photos, where it could sync to a personal cloud account. Open ICAP does not save scans in persistent browser storage. Your browser or device may still create temporary copies. The preview clears when details hide or you leave this tab.</p>
    <video hidden muted playsinline disablepictureinpicture aria-label="Live worksheet camera"></video>
    <canvas hidden role="img" aria-label="Preview of the scanned page"></canvas>
    <p data-scan-status role="status" aria-live="polite"></p>
    <div class="scan-actions">
      <button type="button" class="btn" data-scan="start">Open camera</button>
      <button type="button" class="btn primary" data-scan="snap" hidden>Capture page</button>
      <button type="button" class="btn" data-scan="switch" hidden>Switch camera</button>
      <button type="button" class="btn primary" data-scan="confirm" hidden>${demo ? "Attach to demo" : "Upload this page"}</button>
      <button type="button" class="btn" data-scan="retake" hidden>Retake</button>
      <button type="button" class="btn" data-scan="discard" hidden>Discard</button>
    </div>
  </section>`;
  const video = host.querySelector("video");
  const canvas = host.querySelector("canvas");
  const status = host.querySelector("[data-scan-status]");
  const button = name => host.querySelector(`[data-scan="${name}"]`);
  if (!secure || !devices?.getUserMedia || !canvas.toBlob || !win.File) {
    button("start").hidden = true;
    status.textContent = "Camera unavailable. Open the workspace directly in a browser that supports camera access over HTTPS.";
    return () => host.replaceChildren();
  }

  let stream, nextDevice, currentDevice;
  let phase = "idle";
  let sequence = 0;
  let disposed = false;
  function canUse() {
    return !disposed && host.isConnected && (!dialog || dialog.open) && !doc.hidden && allowed();
  }
  function show(name, message, focus) {
    phase = name;
    video.hidden = name !== "live" && name !== "opening";
    canvas.hidden = name !== "preview";
    button("start").hidden = name !== "idle";
    button("snap").hidden = name !== "live";
    button("switch").hidden = name !== "live" || !nextDevice;
    button("retake").hidden = button("confirm").hidden = name !== "preview";
    button("discard").hidden = !["opening", "live", "preview"].includes(name);
    status.textContent = message;
    if (focus && canUse()) {
      button(focus).focus();
      // Keep controls within reach when the preview expands a short phone dialog.
      if (name === "live" || name === "preview")
        host.querySelector(".scan-actions").scrollIntoView?.({ block: "nearest" });
    }
  }
  function stopCamera() {
    const old = stream;
    stream = null;
    old?.getTracks().forEach(track => track.stop());
    video.pause();
    video.srcObject = null;
    video.load();
    nextDevice = null;
  }
  function clear(message = "", focus = false) {
    ++sequence;
    stopCamera();
    currentDevice = null;
    canvas.width = canvas.height = 0;
    show("idle", message, focus ? "start" : null);
  }
  function valid(id) {
    if (disposed || id !== sequence) return false;
    if (canUse()) return true;
    clear();
    return false;
  }
  function checkAccess() {
    if (phase !== "idle" && !canUse()) clear("Scan cleared. Open the camera to start again.");
  }
  async function openCamera(deviceId) {
    if (!canUse()) return;
    clear();
    const id = sequence;
    show("opening", "Allow camera access, then hold the page flat in good light.", "discard");
    try {
      const media = await devices.getUserMedia({
        audio: false,
        video: {
          ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: "environment" } }),
          width: { ideal: 1920 }, height: { ideal: 1440 }
        }
      });
      if (!valid(id)) {
        media.getTracks().forEach(track => track.stop());
        return;
      }
      stream = media;
      const camera = media.getVideoTracks()[0];
      if (!camera || camera.readyState === "ended") throw Error();
      camera.addEventListener("ended", () => {
        if (stream === media) clear("Camera disconnected. Try again.", true);
      }, { once: true });
      currentDevice = camera.getSettings?.().deviceId;
      video.muted = true;
      video.srcObject = media;
      await video.play();
      if (!valid(id)) return;
      show("live", "Fit all four corners in the frame. Keep other people and papers out of view.", "snap");
      if (currentDevice && devices.enumerateDevices) {
        // Never retain a hardware ID outside the active capture.
        const available = await devices.enumerateDevices().catch(() => []);
        if (!valid(id) || phase !== "live") return;
        const ids = available.filter(d => d.kind === "videoinput" && d.deviceId).map(d => d.deviceId);
        const active = ids.indexOf(currentDevice);
        if (active >= 0 && ids.length > 1) {
          nextDevice = ids[(active + 1) % ids.length];
          button("switch").hidden = false;
        }
      }
    } catch {
      if (valid(id)) clear("Camera could not open. Check browser permissions and try again.", true);
    }
  }
  button("start").onclick = () => phase === "idle" && openCamera();
  button("switch").onclick = () => phase === "live" && nextDevice && openCamera(nextDevice);
  button("retake").onclick = () => phase === "preview" && openCamera(currentDevice);
  button("discard").onclick = () => clear("Scan discarded.", true);
  button("snap").onclick = () => {
    if (phase !== "live" || !valid(sequence)) return;
    if (!video.videoWidth || !video.videoHeight || video.readyState < 2) {
      status.textContent = "Wait until the page is visible, then capture it.";
      return;
    }
    try {
      const scale = Math.min(1, 2400 / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      // Draw the original frame without mirroring, even on a front camera.
      canvas.getContext("2d", { alpha: false }).drawImage(video, 0, 0, canvas.width, canvas.height);
      stopCamera();
      show("preview", "Camera off. Check the text and the selected worksheet before attaching.", "confirm");
    } catch {
      clear("Unable to capture this page. Try again.", true);
    }
  };
  button("confirm").onclick = async () => {
    if (phase !== "preview" || !valid(sequence)) return;
    const id = sequence;
    show("sending", demo ? "Attaching to the demo…" : "Uploading to this worksheet…");
    try {
      // Only encode a file after confirmation. No data URLs or browser storage.
      const jpeg = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!valid(id)) return;
      canvas.width = canvas.height = 0;
      currentDevice = null;
      if (!jpeg?.size || jpeg.type !== "image/jpeg") throw Error();
      await onCapture(new win.File([jpeg], "worksheet-scan.jpg", { type: jpeg.type }));
      if (valid(id)) clear("Page attached.", true);
    } catch {
      if (valid(id)) clear("Attachment unconfirmed. Check the worksheet before scanning again.", true);
    }
  };
  const leave = () => clear("Preview cleared.");
  const changes = new win.MutationObserver(checkAccess);
  // The privacy gate detaches the whole form, then may restore it later.
  if (dialog) changes.observe(dialog, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
  doc.addEventListener("visibilitychange", checkAccess);
  win.addEventListener("pagehide", leave);
  dialog?.addEventListener("cancel", leave);
  dialog?.addEventListener("close", dispose);
  function dispose() {
    if (disposed) return;
    disposed = true;
    changes.disconnect();
    doc.removeEventListener("visibilitychange", checkAccess);
    win.removeEventListener("pagehide", leave);
    dialog?.removeEventListener("cancel", leave);
    dialog?.removeEventListener("close", dispose);
    clear();
    host.replaceChildren();
  }
  return dispose;
}
