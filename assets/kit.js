/*
 * Kit compartilhado pelos jogos: armazenamento, utilidades, pronúncia em
 * alemão e efeitos visuais. Expõe window.DS.
 */
window.DS = (() => {
  "use strict";

  /* ---------- storage ---------- */
  const load = (k, d) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; }
  };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* ---------- utils ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Animação de "pulo" ao atualizar um número.
  function setVal(node, v) {
    node.textContent = v;
    node.classList.remove("bump");
    void node.offsetWidth;
    node.classList.add("bump");
  }

  function toast(html, ms = 12000) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `${html}<button aria-label="Fechar">✕</button>`;
    t.querySelector("button").addEventListener("click", () => t.remove());
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms);
  }

  /* ---------- pronúncia em alemão ----------
   * Só fala com uma voz alemã de verdade: sem ela, o navegador cai na voz
   * padrão (inglês) e lê a palavra com pronúncia errada. */
  const hasTTS = "speechSynthesis" in window;
  let deVoice = null;
  const normLang = (l) => (l || "").replace("_", "-").toLowerCase();
  const isGerman = (v) => normLang(v.lang).startsWith("de") || /deutsch|german/i.test(v.name);

  function findVoice() {
    if (!hasTTS) return null;
    const voices = speechSynthesis.getVoices().filter(isGerman);
    const score = (v) =>
      (normLang(v.lang) === "de-de" ? 4 : 0) +
      (/google|anna|helena|petra|katja|marlene|vicki/i.test(v.name) ? 2 : 0) +
      (v.localService ? 1 : 0);
    deVoice = voices.sort((a, b) => score(b) - score(a))[0] || null;
    return deVoice;
  }

  // A lista de vozes pode chegar depois do carregamento da página.
  if (hasTTS) {
    findVoice();
    speechSynthesis.addEventListener("voiceschanged", findVoice);
  }

  // iPhone/iPad: o Safari só deixa falar dentro de um toque. Uma fala muda no
  // primeiro toque libera a voz para o resto da sessão.
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let unlocked = false;
  function unlock() {
    if (unlocked || !hasTTS) return;
    unlocked = true;
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
  }
  if (hasTTS) {
    ["pointerdown", "touchend", "keydown"].forEach((t) =>
      document.addEventListener(t, unlock, { capture: true, once: true, passive: true })
    );
  }

  let silentHintShown = false;
  function silentHint() {
    if (!isIOS || silentHintShown) return;
    silentHintShown = true;
    let seen = false;
    try { seen = localStorage.getItem("ds.silentHint") === "1"; localStorage.setItem("ds.silentHint", "1"); } catch {}
    if (!seen) toast("<b>Sem som?</b> No iPhone, o modo silencioso também desliga a pronúncia.");
  }

  let warnedNoVoice = false;
  function warnNoVoice() {
    if (warnedNoVoice) return;
    warnedNoVoice = true;
    const isMac = /Mac/i.test(navigator.platform || navigator.userAgent);
    const how = isIOS
      ? "No iPhone: Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Alemão. Depois feche e abra o app."
      : isMac
      ? "No Mac: Ajustes do Sistema → Acessibilidade → Conteúdo Falado → Voz do Sistema → Gerenciar Vozes → Alemão (ex.: Anna). Depois recarregue a página."
      : "Instale uma voz em alemão nas configurações de fala do sistema e recarregue a página. No Chrome, a voz “Google Deutsch” já vem incluída.";
    toast(`<b>Nenhuma voz em alemão encontrada.</b> A pronúncia foi desativada para não ler em inglês. ${how}`);
  }

  // Fala na hora, sem esperar nada: um await aqui tira a fala de dentro do
  // toque e o Safari do iPhone fica mudo.
  let current = null;
  function speak(text) {
    if (!hasTTS) return;
    unlock();
    const voice = deVoice || findVoice();
    const known = speechSynthesis.getVoices().length > 0;
    if (!voice && known) { warnNoVoice(); return; }
    // Cancelar e falar logo em seguida às vezes engole a fala no Safari:
    // só cancela se uma palavra ainda estiver tocando.
    if (current && speechSynthesis.speaking) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : "de-DE"; // lista ainda vazia: o sistema escolhe a voz alemã
    u.rate = 0.9;
    u.onend = u.onerror = () => { if (current === u) current = null; };
    current = u;
    speechSynthesis.speak(u);
    silentHint();
  }

  /* ---------- efeitos ---------- */
  const ARTICLES = ["der", "die", "das"];
  const COLORS = { der: "#2447c8", die: "#d63a24", das: "#f2b300" };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fxLayer() {
    let fx = document.getElementById("fx");
    if (!fx) {
      fx = document.createElement("div");
      fx.id = "fx";
      fx.className = "fx";
      fx.setAttribute("aria-hidden", "true");
      document.body.appendChild(fx);
    }
    return fx;
  }

  function particle(x, y, kind, size) {
    const p = document.createElement("i");
    const color = COLORS[kind];
    p.style.left = x + "px";
    p.style.top = y + "px";
    if (kind === "das") {
      p.style.borderLeft = p.style.borderRight = `${size / 2}px solid transparent`;
      p.style.borderBottom = `${size}px solid ${color}`;
    } else {
      p.style.width = p.style.height = size + "px";
      p.style.background = color;
      if (kind === "der") p.style.borderRadius = "50%";
    }
    fxLayer().appendChild(p);
    return p;
  }

  // Explosão de formas (círculo/quadrado/triângulo) a partir de um elemento.
  // main: forma predominante ("der"|"die"|"das") ou null para misturar.
  function burst(target, main) {
    if (reduceMotion || !target) return;
    const r = target.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < 16; i++) {
      const kind = main && Math.random() < 0.6 ? main : ARTICLES[i % 3];
      const p = particle(cx, cy, kind, 8 + Math.random() * 10);
      const ang = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 90;
      p.animate(
        [
          { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
          { transform: `translate(${Math.cos(ang) * dist - 5}px, ${Math.sin(ang) * dist - 40}px) rotate(${Math.random() * 360}deg)`, opacity: 0 },
        ],
        { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" }
      ).onfinish = () => p.remove();
    }
  }

  // Chuva de formas para rodadas perfeitas.
  function celebrate() {
    if (reduceMotion) return;
    for (let i = 0; i < 60; i++) {
      const kind = ARTICLES[i % 3];
      const p = particle(Math.random() * window.innerWidth, -20, kind, 10 + Math.random() * 12);
      p.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: `translateY(${window.innerHeight + 60}px) rotate(${(Math.random() - 0.5) * 720}deg)` },
        ],
        { duration: 1800 + Math.random() * 1600, delay: Math.random() * 600, easing: "cubic-bezier(.3,.1,.6,1)", fill: "forwards" }
      ).onfinish = () => p.remove();
    }
  }

  return { load, save, esc, shuffle, setVal, toast, hasTTS, speak, burst, celebrate };
})();
