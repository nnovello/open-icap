import test from "node:test";
import assert from "node:assert/strict";
import {
  tierPill,
  tooltipPosition,
  createTierHelpController,
} from "../public/tier-help.mjs";

function fixture() {
  const listeners = {};
  const element = () => ({
    dataset: {},
    style: {},
    attributes: {},
    contains(node) {
      return node === this;
    },
    closest(selector) {
      return selector === "[data-tier-help]" && this.dataset.tierHelp
        ? this
        : null;
    },
    setAttribute(name, value) {
      this.attributes[name] = value;
    },
    removeAttribute(name) {
      delete this.attributes[name];
    },
    getBoundingClientRect() {
      return { left: 100, top: 50, bottom: 80, width: 448, height: 600 };
    },
  });
  let tip;
  const doc = {
    body: { append() {} },
    createElement() {
      return (tip = element());
    },
    addEventListener(name, fn) {
      listeners[name] = fn;
    },
    activeElement: null,
  };
  const win = {
    innerWidth: 1000,
    innerHeight: 800,
    addEventListener(name, fn) {
      listeners[name] = fn;
    },
  };
  const pill = element();
  pill.dataset.tierHelp = "2";
  const controller = createTierHelpController(doc, win);
  return { controller, listeners, pill, doc, tip: () => tip };
}

test("tier help stays within the viewport near table and mobile edges", () => {
  assert.deepEqual(
    tooltipPosition(
      { left: 900, top: 700, bottom: 730 },
      { width: 448, height: 600 },
      { width: 1000, height: 800 },
    ),
    { left: 540, top: 92 },
  );
  assert.deepEqual(
    tooltipPosition(
      { left: 5, top: 20, bottom: 50 },
      { width: 296, height: 500 },
      { width: 320, height: 640 },
    ),
    { left: 12, top: 58 },
  );
});

test("hover and keyboard focus expose the full tier explanation; Escape dismisses it", async () => {
  const { controller, listeners, pill, tip, doc } = fixture();
  listeners.pointerover({ target: pill, pointerType: "mouse" });
  assert.equal(tip().hidden, false);
  assert.equal(tip().attributes.role, "tooltip");
  assert.equal(pill.attributes["aria-describedby"], tip().id);
  for (const text of [
    "Universal",
    "Targeted",
    "Intensive",
    "not a label for achievement or disability",
  ])
    assert.ok(tip().innerHTML.includes(text));
  // Moving into the explanation keeps it open, including across the gap.
  listeners.pointerout({ target: pill, relatedTarget: null });
  listeners.pointerover({ target: tip(), pointerType: "mouse" });
  await new Promise((resolve) => setTimeout(resolve, 210));
  assert.equal(tip().hidden, false);
  assert.equal(controller.escape(), true);
  assert.equal(tip().hidden, true);
  assert.equal(pill.attributes["aria-describedby"], undefined);
  assert.equal(controller.escape(), false);
  doc.activeElement = pill;
  listeners.focusin({ target: pill });
  assert.equal(tip().hidden, false);
  listeners.pointerout({ target: pill, relatedTarget: null });
  await new Promise((resolve) => setTimeout(resolve, 210));
  assert.equal(tip().hidden, false);
  doc.activeElement = null;
  listeners.focusout({ target: pill, relatedTarget: null });
  await new Promise((resolve) => setTimeout(resolve, 210));
  assert.equal(tip().hidden, true);
});

test("tap pins tier help, second tap and outside clicks dismiss, scroll preserves tooltip reading", () => {
  const { controller, listeners, pill, tip } = fixture();
  listeners.pointerover({ target: pill, pointerType: "touch" });
  assert.equal(tip(), undefined);
  assert.equal(controller.click(pill), true);
  assert.equal(tip().hidden, false);
  listeners.scroll({ target: tip() });
  assert.equal(tip().hidden, false);
  controller.click(pill);
  assert.equal(tip().hidden, true);
  controller.click(pill);
  controller.click({});
  assert.equal(tip().hidden, true);
  controller.click(pill);
  listeners.resize();
  assert.equal(tip().hidden, true);
  controller.click(pill);
  listeners.scroll({ target: {} });
  assert.equal(tip().hidden, true);
  assert.match(tierPill(3), /data-tier-help="3"/);
  assert.equal(tierPill('3" onclick="bad'), "");
});
