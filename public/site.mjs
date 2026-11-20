const form = document.querySelector("#login-form");
if (form)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button");
    btn.disabled = true;
    const out = document.querySelector("#login-error");
    out.textContent = "";
    try {
      const r = await fetch("/auth/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: new FormData(form).get("token") }),
      });
      const b = await r.json();
      if (!r.ok) throw Error(b.error || "Unable to sign in.");
      const next = new URLSearchParams(location.search).get("next");
      location.href = next === "license" ? "/license-setup" : next === "account" ? "/app?section=account" : "/app";
    } catch (err) {
      out.textContent = err.message;
    } finally {
      btn.disabled = false;
      form.reset();
    }
  });
fetch("/api/config")
  .then((r) => (r.ok ? r.json() : null))
  .then((c) => {
    if (!c) return;
    const n = document.querySelector("#sso-note");
    if (n && !c.sso)
      n.textContent =
        "School sign-in is not configured yet. Choose Administrator access below, or use Try It to explore the sample district.";
    const a = document.querySelector("#sso-link");
    if (a && !c.sso) {
      a.removeAttribute("href");
      a.setAttribute("aria-disabled", "true");
      a.textContent = "School sign-in · configuration pending";
    }
  })
  .catch(() => {});
