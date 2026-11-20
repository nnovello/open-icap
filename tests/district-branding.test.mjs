import test from "node:test";
import assert from "node:assert/strict";
import { checkDistrictLogo, districtLogoMarkup, mountDistrictLogos } from "../public/district-branding.mjs";
import { accountPanel } from "../public/account.mjs";

test("district name is escaped as backup text and image alternative text", () => {
  const name = '<District & "Schools">';
  const fallback = districtLogoMarkup(name, null);
  assert.ok(!fallback.includes("<img"));
  assert.match(fallback, /&lt;District &amp;/);
  const image = districtLogoMarkup(name, { version: "new/version" });
  assert.match(image, /src="\/api\/account\/logo\?v=new%2Fversion"/);
  assert.match(image, /alt="&lt;District &amp; &quot;Schools&quot;&gt; logo" hidden/);
  assert.match(image, /data-logo-fallback/);
});

test("backup text survives image errors and cached images reveal only after loading", () => {
  for (const cached of [false, true]) {
    const listeners = {};
    const image = { complete: cached, naturalWidth: cached ? 200 : 0, hidden: true, addEventListener: (type, fn) => { listeners[type] = fn; } };
    const fallback = { hidden: false };
    mountDistrictLogos({ querySelectorAll: () => [{ querySelector: (selector) => selector === "img" ? image : fallback }] });
    assert.equal(fallback.hidden, cached);
    image.naturalWidth = 200;
    listeners.load();
    assert.equal(image.hidden, false);
    assert.equal(fallback.hidden, true);
    listeners.error();
    assert.equal(image.hidden, true);
    assert.equal(fallback.hidden, false);
  }
});

test("district logo upload limits accept raster formats and reject mismatched or active content", () => {
  checkDistrictLogo(Uint8Array.from([137,80,78,71,13,10,26,10]), "image/png");
  checkDistrictLogo(Uint8Array.from([255,216,255]), "image/jpeg");
  checkDistrictLogo(new TextEncoder().encode("RIFF0000WEBP"), "image/webp");
  for (const type of ["image/svg+xml", "text/html", "image/png", "image/jpeg", "image/webp"])
    assert.throws(() => checkDistrictLogo(new TextEncoder().encode("<svg onload='bad()'>"), type));
  assert.throws(() => checkDistrictLogo(new Uint8Array(), "image/png"));
  assert.throws(() => checkDistrictLogo(new Uint8Array(524289), "image/png"));
});

test("only district administrators see branding upload and removal controls", () => {
  const account = { canManage: true, logo: { version: "one" }, ai: { mode: "none", available: { none: true } }, billing: null };
  const session = { name: "Staff", district: "District" };
  const admin = accountPanel(account, session);
  assert.match(admin, /id="district-logo-file"/);
  assert.match(admin, /data-remove-district-logo/);
  const school = accountPanel({ ...account, canManage: false }, session);
  assert.ok(!school.includes('id="district-logo-file"'));
  assert.ok(!school.includes('data-remove-district-logo'));
  assert.match(school, /Your district administrator manages the district logo/);
});
