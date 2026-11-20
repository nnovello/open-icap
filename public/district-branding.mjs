import { escapeHtml as e } from "./model.mjs";

export const DISTRICT_LOGO_MAX_BYTES = 512 * 1024;
export const DISTRICT_LOGO_ACCEPT = "image/png,image/jpeg,image/webp";
export function checkDistrictLogo(bytes, type) {
  if (!bytes.length || bytes.length > DISTRICT_LOGO_MAX_BYTES)
    throw Error("Choose a logo up to 512 KB.");
  const starts = (values, offset = 0) => values.every((value, i) => bytes[offset + i] === value);
  const valid = type === "image/png" ? starts([137, 80, 78, 71, 13, 10, 26, 10])
    : type === "image/jpeg" ? starts([255, 216, 255])
    : type === "image/webp" ? starts([82, 73, 70, 70]) && starts([87, 69, 66, 80], 8) : false;
  if (!valid) throw Error("Choose a PNG, JPEG or WebP logo with matching image contents.");
}
export function districtLogoMarkup(district, logo) {
  const src = logo?.imageUrl || logo?.previewUrl || (logo?.version ? `/api/account/logo?v=${encodeURIComponent(logo.version)}` : "");
  return `<div class="district-logo" data-district-logo>${src ? `<img src="${e(src)}" alt="${e(district)} logo" hidden>` : ""}<strong data-logo-fallback>${e(district)}</strong></div>`;
}
// Keep readable text visible until the image has actually loaded, including
// cached images and failures after an account refresh or a replaced upload.
export function mountDistrictLogos(container) {
  for (const logo of container.querySelectorAll("[data-district-logo]")) {
    const image = logo.querySelector("img"), fallback = logo.querySelector("[data-logo-fallback]");
    if (!image) continue;
    const show = (loaded) => { image.hidden = !loaded; fallback.hidden = loaded; };
    image.addEventListener("load", () => show(image.naturalWidth > 0));
    image.addEventListener("error", () => show(false));
    if (image.complete) show(image.naturalWidth > 0);
  }
}
