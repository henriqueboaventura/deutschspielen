/*
 * Liga o modo app (PWA): registra o service worker para funcionar offline e,
 * no hub, mostra no iPhone como adicionar o app à Tela de Início.
 */
(() => {
  "use strict";
  const root = new URL("../", document.currentScript.src);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(new URL("sw.js", root), { scope: root.pathname }).catch(() => {});
    });
  }

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  if (standalone) document.documentElement.classList.add("standalone");

  const KEY = "ds.installHint.dismissed";
  let dismissed = false;
  try { dismissed = localStorage.getItem(KEY) === "1"; } catch {}
  if (!isIOS || standalone || dismissed || document.body.dataset.page !== "hub") return;

  const hint = document.createElement("aside");
  hint.className = "install-hint";
  hint.innerHTML = `
    <img src="${new URL("assets/icons/apple-touch-icon.png", root)}" alt="" width="44" height="44" />
    <p><b>Instale no iPhone.</b> Toque em <span class="share" aria-label="Compartilhar"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> Compartilhar</span> e depois em <b>Adicionar à Tela de Início</b>. Funciona offline.</p>
    <button type="button" aria-label="Fechar">✕</button>`;
  hint.querySelector("button").addEventListener("click", () => {
    hint.remove();
    try { localStorage.setItem(KEY, "1"); } catch {}
  });
  document.body.appendChild(hint);
})();
