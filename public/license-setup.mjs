const licenseState = document.querySelector("#license-state"), licenseForm = document.querySelector("#license-import"), licenseError = document.querySelector("#license-error");
async function licenseRequest(path, options = {}) {
  const res = await fetch(path, { cache: "no-store", ...options });
  const data = await res.json();
  if (!res.ok) { const error = Error(data.error || "Unable to access your district license."); error.status = res.status; throw error; }
  return data;
}
function showLicenseStatus(status) {
  licenseState.textContent = status.installed ? `Receipt installed for ${status.districtName}, ${status.jurisdiction}. License ${status.licenseVersion}. Registration ${status.registrationId}.` : status.required ? "A district receipt is required before production use. Record retrieval remains available." : "This installation is configured for evaluation with fictional data. Configure district license mode before production use.";
  if (status.registrationUrl) { const link = document.querySelector("#register-district"); link.href = status.registrationUrl; link.hidden = false; }
}
async function loadLicense() {
  try {
    const [bootstrap, status] = await Promise.all([licenseRequest("/api/bootstrap"), licenseRequest("/api/district-license")]);
    showLicenseStatus(status);
    licenseForm.hidden = bootstrap.session.role !== "district_admin";
    if (licenseForm.hidden) licenseError.textContent = "Your district administrator manages the district license receipt.";
  } catch (error) { licenseState.textContent = "Sign in to manage your district’s license."; licenseError.textContent = error.message; document.querySelector("#license-login").hidden = error.status !== 401; }
}
licenseForm.addEventListener("submit", async (event) => {
  event.preventDefault(); const button = licenseForm.querySelector("button"); button.disabled = true; licenseError.textContent = "";
  try {
    const file = document.querySelector("#receipt-file").files[0];
    if (!file || file.size > 16000) throw Error("Choose a JSON receipt under 16 KB.");
    const receipt = await file.text();
    const status = await licenseRequest("/api/district-license", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receipt }) });
    showLicenseStatus(status); licenseForm.reset();
  } catch (error) { licenseError.textContent = error.message; }
  finally { button.disabled = false; }
});
loadLicense();
