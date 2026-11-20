// Public receipt verification only. Signing keys and registration records belong
// to Advocate's separate private service. No network calls are made here.
import { LICENSE_TRUSTED_KEYS } from "./license-keys.mjs";
export const DISTRICT_LICENSE_VERSION = "1.0";
export const DISTRICT_LICENSE_RELEASE = "0.1.0";
export const DISTRICT_LICENSE_PRODUCT = "open-icap";
const licenseEncoder = new TextEncoder();
export const districtNameKey = (name) => String(name || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
export function receiptEncode(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function receiptDecode(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value) || value.length > 12000) throw Error("Invalid district license receipt.");
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
}
export async function verifyDistrictReceipt(receipt, { districtName, registrationId, jurisdiction, termsHash, keys = LICENSE_TRUSTED_KEYS, at = Date.now() } = {}) {
  if (typeof receipt === "string") {
    if (receipt.length > 16000) throw Error("Choose a district license receipt under 16 KB.");
    try { receipt = JSON.parse(receipt); } catch { throw Error("Choose a valid JSON district license receipt."); }
  }
  if (!receipt || Object.keys(receipt).sort().join(",") !== "payload,signature" || typeof receipt.payload !== "string") throw Error("Invalid district license receipt.");
  let claims;
  try { claims = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(receiptDecode(receipt.payload))); }
  catch { throw Error("Invalid district license receipt."); }
  if (!claims || claims.schema !== 1 || claims.product !== DISTRICT_LICENSE_PRODUCT || claims.licenseVersion !== DISTRICT_LICENSE_VERSION ||
      !Array.isArray(claims.releases) || !claims.releases.includes(DISTRICT_LICENSE_RELEASE) ||
      !/^[a-f0-9]{64}$/.test(claims.termsHash || "") || !/^[a-f0-9]{64}$/.test(claims.evidenceHash || "") || !/^[a-f0-9-]{36}$/.test(claims.registrationId || "") ||
      !/^[a-f0-9-]{36}$/.test(claims.acceptanceId || "") || !/^[a-f0-9-]{36}$/.test(claims.receiptId || "") ||
      typeof claims.districtName !== "string" || !claims.districtName.trim() || claims.districtName.length > 200 ||
      typeof claims.jurisdiction !== "string" || !claims.jurisdiction.trim() || claims.jurisdiction.length > 100 ||
      !Number.isSafeInteger(claims.issuedAt) || claims.issuedAt < 0 || claims.issuedAt > Math.floor(at / 1000) + 300 ||
      typeof claims.keyId !== "string" || !Object.hasOwn(keys, claims.keyId)) throw Error("This receipt is not valid for this Open ICAP release.");
  const key = await crypto.subtle.importKey("jwk", keys[claims.keyId], { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  if (!await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, receiptDecode(receipt.signature), licenseEncoder.encode(receipt.payload))) throw Error("The district license receipt signature is invalid.");
  if (districtName !== undefined && districtNameKey(districtName) !== districtNameKey(claims.districtName)) throw Error("This receipt was issued to a different district.");
  if (registrationId !== undefined && registrationId !== claims.registrationId) throw Error("This receipt does not match the configured district registration.");
  if (jurisdiction !== undefined && districtNameKey(jurisdiction) !== districtNameKey(claims.jurisdiction)) throw Error("This receipt does not match the configured district jurisdiction.");
  if (termsHash !== undefined && termsHash !== claims.termsHash) throw Error("This receipt refers to different license terms.");
  return claims;
}
