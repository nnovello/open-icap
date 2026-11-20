const node = document.querySelector("#license-text");
fetch("/license.txt", { cache: "no-store" }).then((res) => { if (!res.ok) throw Error(); return res.text(); }).then((text) => { node.textContent = text; }).catch(() => { node.textContent = "The license could not be loaded. Use the download link above."; });
