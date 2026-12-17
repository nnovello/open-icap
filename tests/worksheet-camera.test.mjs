import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mountWorksheetCamera } from "../public/worksheet-camera.mjs";

// No camera, browser permission prompt, or real worksheet is used by these tests.
function setup({ demo = false, secure = true, framed = false } = {}) {
  const requests = [], tracks = [], files = [], drawings = [];
  const observer = {};
  const devices = {
    async getUserMedia(constraints) {
      requests.push(constraints);
      const track = Object.assign(new EventTarget(), {
        stop() { this.stopped = true; },
        getSettings() { return { deviceId: constraints.video.deviceId?.exact || "a" }; }
      });
      tracks.push(track);
      return { getVideoTracks: () => [track], getTracks: () => [track] };
    },
    async enumerateDevices() {
      return [{ kind: "audioinput", deviceId: "mic" }, ...["a", "b"].map(deviceId => ({ kind: "videoinput", deviceId }))];
    }
  };
  const win = Object.assign(new EventTarget(), {
    File, isSecureContext: secure, location: new URL("https://example.org/demo"),
    navigator: { mediaDevices: devices },
    MutationObserver: class {
      constructor(callback) { observer.check = callback; }
      observe() {}
      disconnect() { observer.check = null; }
    }
  });
  win.top = framed ? {} : win;
  const doc = Object.assign(new EventTarget(), { defaultView: win });
  const dialog = Object.assign(new EventTarget(), { open: true });
  const video = {
    videoWidth: 1280, videoHeight: 960, readyState: 3,
    pause() {}, load() {}, async play() {}
  };
  const canvas = {
    getContext: () => ({ drawImage(...args) { drawings.push(args); } }),
    toBlob(callback, type) { callback(new Blob(["test"], { type })); }
  };
  const nodes = { video, canvas, "[data-scan-status]": {} };
  const host = {
    ownerDocument: doc, isConnected: true, closest: () => dialog,
    querySelector(selector) { return nodes[selector] ||= { focus() {} }; },
    replaceChildren() { this.innerHTML = ""; }
  };
  let permission = true;
  const dispose = mountWorksheetCamera(host, {
    allowed: () => permission, demo, onCapture: async file => files.push(file)
  });
  const get = name => nodes['[data-scan="' + name + '"]'];
  const click = name => get(name).onclick();
  return { host, get, click, dispose, video, canvas, doc, win, dialog, files, drawings, requests, tracks,
    devices, observer, revoke() { permission = false; observer.check(); } };
}

test("camera needs a secure top-level workspace and an explicit click", async () => {
  for (const options of [{ secure: false }, { framed: true }]) {
    const f = setup(options);
    assert.equal(f.get("start").hidden, true);
    assert.equal(f.get("start").onclick, undefined);
    assert.equal(f.requests.length, 0);
  }
  const f = setup({ demo: true });
  assert.match(f.host.innerHTML, /Fictional demo only/);
  assert.match(f.host.innerHTML, /temporary copies/);
  assert.match(f.host.innerHTML, /laptop webcam/);
  f.revoke();
  await f.click("start");
  assert.equal(f.requests.length, 0);
});

test("laptop and phone capture uses the unmirrored full frame, stops live video and waits for confirmation", async () => {
  const f = setup();
  assert.equal(f.requests.length, 0);
  assert.doesNotMatch(f.host.innerHTML, /Fictional demo only/);
  await f.click("start");
  assert.deepEqual(f.requests[0].video.facingMode, { ideal: "environment" });
  assert.equal(f.requests[0].audio, false);
  assert.equal(f.get("switch").hidden, false);
  await f.click("switch");
  assert.equal(f.tracks[0].stopped, true);
  assert.deepEqual(f.requests[1].video.deviceId, { exact: "b" });
  f.click("snap");
  assert.deepEqual(f.drawings[0], [f.video, 0, 0, 1280, 960]);
  assert.equal(f.video.srcObject, null);
  assert.equal(f.tracks[1].stopped, true);
  assert.equal(f.files.length, 0);
  assert.equal(f.canvas.hidden, false);
  await f.click("retake");
  assert.equal(f.canvas.width, 0);
  assert.equal(f.requests[2].video.deviceId.exact, "b");
  f.click("snap");
  await Promise.all([f.click("confirm"), f.click("confirm")]);
  assert.equal(f.files.length, 1);
  assert.equal(f.files[0].name, "worksheet-scan.jpg");
  assert.equal(f.files[0].type, "image/jpeg");
  assert.equal(f.canvas.width, 0);
  assert.equal(f.canvas.height, 0);
  f.dispose();
});

test("leaving, hiding details or discarding clears previews and stops active tracks", async () => {
  for (const change of [
    f => f.click("discard"),
    f => f.dialog.dispatchEvent(new Event("cancel")),
    f => f.dialog.dispatchEvent(new Event("close")),
    f => f.win.dispatchEvent(new Event("pagehide")),
    f => { f.host.isConnected = false; f.observer.check(); },
    f => { f.doc.hidden = true; f.doc.dispatchEvent(new Event("visibilitychange")); },
    f => f.revoke()
  ]) {
    for (const preview of [true, false]) {
      const f = setup();
      await f.click("start");
      if (preview) f.click("snap");
      change(f);
      assert.equal(f.tracks[0].stopped, true);
      assert.equal(f.video.srcObject, null);
      assert.equal(f.canvas.width, 0);
      await f.click("confirm");
      assert.equal(f.files.length, 0);
      f.dispose();
      assert.equal(f.observer.check, null);
    }
  }
});

test("stale permission and JPEG callbacks cannot restart a scan or submit after access changes", async () => {
  const f = setup();
  const opening = f.click("start");
  f.click("discard");
  await opening;
  assert.equal(f.tracks[0].stopped, true);
  await f.click("start");
  f.tracks[1].dispatchEvent(new Event("ended"));
  assert.equal(f.video.srcObject, null);
  await f.click("start");
  f.click("snap");
  let encode;
  f.canvas.toBlob = cb => { encode = cb; };
  const saving = f.click("confirm");
  f.revoke();
  encode(new Blob(["test"], { type: "image/jpeg" }));
  await saving;
  assert.equal(f.files.length, 0);
  assert.equal(f.canvas.width, 0);
  const denied = setup();
  denied.devices.getUserMedia = async () => { throw Error("private details"); };
  await denied.click("start");
  assert.equal(denied.video.srcObject, null);
  assert.equal(denied.get("start").hidden, false);
  assert.doesNotMatch(denied.host.querySelector("[data-scan-status]").textContent, /private details/);
});

test("camera has no file picker, local persistence, network, object URL, or logging path", () => {
  const source = readFileSync(new URL("../public/worksheet-camera.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /<input|localStorage|sessionStorage|indexedDB|caches\.|createObjectURL|toDataURL|fetch\(|XMLHttpRequest|sendBeacon|console\.|download=/);
});
