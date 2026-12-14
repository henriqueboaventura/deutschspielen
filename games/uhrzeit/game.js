/*
 * Horas — Wie spät ist es? (resumo: seção 15).
 * Formato: relógio interativo. Três modos:
 *   acertar  — lê a frase em alemão e acerta os ponteiros
 *   ler      — vê o relógio e escolhe a frase certa
 *   ouvir    — ouve a hora e acerta os ponteiros
 */
(() => {
  "use strict";
  const { esc, shuffle, speak } = window.DS;

  const W = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
  const wrapH = (h) => ((h - 1 + 12) % 12) + 1;

  function phrase(h, m) {
    const nh = wrapH(h + 1);
    switch (m) {
      case 0: return `${h === 1 ? "ein" : W[h]} Uhr`;
      case 5: return `fünf nach ${W[h]}`;
      case 10: return `zehn nach ${W[h]}`;
      case 15: return `Viertel nach ${W[h]}`;
      case 20: return `zwanzig nach ${W[h]}`;
      case 25: return `fünf vor halb ${W[nh]}`;
      case 30: return `halb ${W[nh]}`;
      case 35: return `fünf nach halb ${W[nh]}`;
      case 40: return `zwanzig vor ${W[nh]}`;
      case 45: return `Viertel vor ${W[nh]}`;
      case 50: return `zehn vor ${W[nh]}`;
      case 55: return `fünf vor ${W[nh]}`;
    }
  }
  const sentence = (h, m) => `Es ist ${phrase(h, m)}.`;
  const digital = (h, m) => `${h}:${String(m).padStart(2, "0")}`;

  const RULE = {
    0: { t: "Hora cheia: … Uhr", x: "Na hora exata: <b>sieben Uhr</b>. Para 1h diz-se <b>ein Uhr</b> (não “eins Uhr”)." },
    nach: { t: "nach = depois de", x: "Até 20 minutos depois da hora: <b>fünf / zehn / zwanzig nach</b> + a hora atual. 6:10 = zehn nach sechs." },
    15: { t: "Viertel nach = e quinze", x: "<b>Viertel</b> = um quarto de hora. 6:15 = Viertel nach sechs." },
    halbish: { t: "fünf vor / nach halb", x: "Perto da meia hora, a referência é o <b>halb</b> — que olha para a <b>próxima</b> hora. 6:25 = fünf vor halb sieben · 6:35 = fünf nach halb sieben." },
    30: { t: "halb olha para a próxima hora", x: "<b>halb sieben</b> = meia hora ANTES das sete = <b>6:30</b>. É a pegadinha mais comum!" },
    vor: { t: "vor = antes de", x: "Depois da meia hora, conta-se quanto falta para a <b>próxima</b> hora: 6:40 = zwanzig vor sieben · 6:50 = zehn vor sieben." },
    45: { t: "Viertel vor = quinze para", x: "6:45 = <b>Viertel vor sieben</b> (um quarto antes das sete)." },
  };
  const ruleKey = (m) => (m === 0 ? 0 : m === 15 ? 15 : m === 30 ? 30 : m === 45 ? 45 : m === 25 || m === 35 ? "halbish" : m < 30 ? "nach" : "vor");

  /* ---------- relógio SVG ---------- */
  function clockSVG(h, m, { interactive = false, ghost = null } = {}) {
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const big = i % 5 === 0;
      return `<line class="tick ${big ? "big" : ""}" x1="0" y1="${big ? -88 : -92}" x2="0" y2="-98" transform="rotate(${i * 6})"/>`;
    }).join("");
    const nums = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, a = (n * 30 - 90) * (Math.PI / 180);
      return `<text class="num" x="${(Math.cos(a) * 74).toFixed(1)}" y="${(Math.sin(a) * 74).toFixed(1)}">${n}</text>`;
    }).join("");
    const hands = (hh, mm, cls = "") => `
      <line class="hand-h ${cls}" x1="0" y1="10" x2="0" y2="-50" style="transform: rotate(${((hh % 12) + mm / 60) * 30}deg)"/>
      <line class="hand-m ${cls}" x1="0" y1="12" x2="0" y2="-80" style="transform: rotate(${mm * 6}deg)"/>`;
    return `<svg class="clock ${interactive ? "interactive" : ""}" viewBox="-110 -110 220 220" role="img" aria-label="relógio">
      <circle class="face" r="104"/>${ticks}${nums}
      ${ghost ? hands(ghost[0], ghost[1], "ghost") : ""}
      <g class="hands">${hands(h, m)}</g>
      <circle class="pin" r="6"/>
    </svg>`;
  }

  /* ---------- pool ---------- */
  const MIN = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  function pool() {
    const out = [];
    for (let h = 1; h <= 12; h++) for (const m of MIN) for (const mode of ["set", "read", "listen"]) out.push({ h, m, mode });
    return out;
  }

  function readOptions(it) {
    const right = phrase(it.h, it.m);
    const c = [];
    if (it.m !== 0 && it.m !== 30) c.push(phrase(it.h, 60 - it.m));     // vor ↔ nach
    c.push(phrase(wrapH(it.h - 1), it.m), phrase(wrapH(it.h + 1), it.m)); // hora errada (halb!)
    if (it.m === 15 || it.m === 45) c.push(phrase(it.h, 30));
    c.push(phrase(it.h, (it.m + 5) % 60), phrase(it.h, (it.m + 55) % 60));
    const uniq = [...new Set(c)].filter((x) => x !== right);
    const opts = [right, ...uniq.slice(0, 2), ...shuffle(uniq.slice(2)).slice(0, 1)].slice(0, 4);
    return shuffle(opts).map((v) => ({ html: esc(v), label: v, ok: v === right }));
  }

  const MODE_TAG = { set: "Acerte o relógio", read: "Que horas são?", listen: "Ouça e acerte o relógio" };
  const SPEAKER = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>`;

  DS.quiz({
    id: "uhrzeit",
    title: "Horas",
    unit: "Horas",
    masteryLabel: "Horas dominadas",
    brandHTML: `<i class="shape shape-der"></i>`,
    eyebrow: "Jogo 08 · Wie spät ist es?",
    titleHTML: `<span>halb</span><span class="art-die">sieben</span><span class="arrow">=</span><span class="soft">6:30</span>`,
    lede: "Três jeitos de treinar: <b>acerte os ponteiros</b> a partir da frase, <b>leia o relógio</b> e escolha a frase, ou <b>ouça</b> a hora e acerte o relógio.",
    legendHTML: `<div><b>nach</b><span>depois de</span></div><div><b>vor</b><span>antes de</span></div><div><b>Viertel</b><span>15 min</span></div><div><b>halb</b><span>próxima hora!</span></div>`,
    speak: (it) => sentence(it.h, it.m),
    modes: [
      { v: "mix", label: "Misto" },
      { v: "set", label: "Acertar", title: "Frase → relógio", filter: (it) => it.mode === "set" },
      { v: "read", label: "Ler", title: "Relógio → frase", filter: (it) => it.mode === "read" },
      { v: "listen", label: "Ouvir", title: "Áudio → relógio", filter: (it) => it.mode === "listen" },
    ],
    pool,
    key: (it) => `${it.mode}:${it.h}:${it.m}`,
    group: (it) => `${it.h}:${it.m}`,
    accent: (it) => (it.m === 30 || it.m === 25 || it.m === 35 ? "die" : it.m > 30 ? "das" : "der"),
    columns: 2,
    question: (it) => {
      const tag = `<div class="q-tag">${MODE_TAG[it.mode]}</div>`;
      if (it.mode === "read") return `${tag}${clockSVG(it.h, it.m)}`;
      if (it.mode === "listen") return `${tag}<button class="btn listen-btn" type="button" id="listen">${SPEAKER} Ouvir a hora</button>`;
      return `${tag}<p class="q-big">${esc(sentence(it.h, it.m))}</p>`;
    },
    reveal: (it, res) => `<div class="q-tag">${esc(RULE[ruleKey(it.m)].t)}</div>
      ${it.mode === "read" ? clockSVG(it.h, it.m) : ""}
      <p class="q-sentence">Es ist <span class="ans">${esc(phrase(it.h, it.m))}</span>.</p>
      <p class="digital">${digital(it.h, it.m)}</p>`,
    options: (it) => readOptions(it),
    // "ler" usa as opções; "acertar" e "ouvir" usam o relógio interativo.
    inputFor: (it) => (it.mode === "read" ? null : (root, submit) => mountClock(it, root, submit)),
    answer: (it) => `${phrase(it.h, it.m)} (${digital(it.h, it.m)})`,
    compact: (it) => `<span><b>${esc(RULE[ruleKey(it.m)].t)}</b> · ${digital(it.h, it.m)}</span>`,
    explain: (it) => DS.ruleHTML({
      tag: "Uhrzeit", rel: digital(it.h, it.m), color: "der",
      title: esc(RULE[ruleKey(it.m)].t), text: RULE[ruleKey(it.m)].x,
      ex: [esc(sentence(it.h, it.m)) + ` = ${digital(it.h, it.m)}`],
    }),
    review: (it) => ({ head: esc(sentence(it.h, it.m)), pt: digital(it.h, it.m), sub: esc(RULE[ruleKey(it.m)].t) }),
    rulesTitle: "Guia das horas",
    rulesHTML: `
      <div class="rules-grid">
        <div>
          <h3>Palavras</h3>
          <p><b>nach</b> = depois de · <b>vor</b> = antes de · <b>Viertel</b> = quarto (15 min) · <b>halb</b> = meia (30 min).</p>
          <p><b>halb olha para a próxima hora:</b> halb sieben = 6:30.</p>
          <p>Wie spät ist es? / Wie viel Uhr ist es? → Es ist …</p>
        </div>
        <div>
          <h3>A volta no relógio</h3>
          <table><tr><th>hora</th><th>em alemão</th></tr>
            <tr><td>6:00</td><td>sechs Uhr</td></tr><tr><td>6:05</td><td>fünf nach sechs</td></tr>
            <tr><td>6:10</td><td>zehn nach sechs</td></tr><tr><td>6:15</td><td>Viertel nach sechs</td></tr>
            <tr><td>6:20</td><td>zwanzig nach sechs</td></tr><tr><td>6:25</td><td>fünf vor halb sieben</td></tr>
            <tr class="hl"><td>6:30</td><td>halb sieben</td></tr><tr><td>6:35</td><td>fünf nach halb sieben</td></tr>
            <tr><td>6:40</td><td>zwanzig vor sieben</td></tr><tr><td>6:45</td><td>Viertel vor sieben</td></tr>
            <tr><td>6:50</td><td>zehn vor sieben</td></tr><tr><td>6:55</td><td>fünf vor sieben</td></tr></table>
        </div>
      </div>`,
  });

  function mountClock(it, root, submit) {
    let h = 12, m = 0, hand = "h";
    root.className = "clock-ctrl";
    root.innerHTML = `
      <div class="clock-wrap"></div>
      <div class="hand-pick">
        <button type="button" data-hand="h" class="on"><i style="background:var(--die)"></i>Hora</button>
        <button type="button" data-hand="m"><i style="background:var(--der)"></i>Minutos</button>
      </div>
      <div class="steppers">
        <span class="grp"><button type="button" data-step="h-">−</button><span class="digital" id="dg"></span><button type="button" data-step="h+">+</button></span>
        <span class="grp"><button type="button" data-step="m-">−5</button><button type="button" data-step="m+">+5</button></span>
      </div>
      <button class="btn" type="button" id="clock-check">Verificar <kbd>Enter</kbd></button>`;
    const wrap = root.querySelector(".clock-wrap");
    const draw = () => {
      wrap.innerHTML = clockSVG(h, m, { interactive: true });
      root.querySelector("#dg").textContent = digital(h, m);
      bind();
    };
    const setHand = (x) => {
      hand = x;
      root.querySelectorAll(".hand-pick button").forEach((b) => b.classList.toggle("on", b.dataset.hand === x));
    };
    let dragging = false;
    const fromPointer = (e) => {
      const svg = wrap.querySelector("svg");
      const r = svg.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      let ang = (Math.atan2(y, x) * 180) / Math.PI + 90;
      if (ang < 0) ang += 360;
      if (hand === "h") h = wrapH(Math.round(ang / 30) || 12);
      else m = (Math.round(ang / 30) * 5) % 60;
      draw();
    };
    function bind() {
      const svg = wrap.querySelector("svg");
      svg.addEventListener("pointerdown", (e) => {
        if (done) return;
        dragging = true;
        svg.setPointerCapture?.(e.pointerId);
        fromPointer(e);
      });
      svg.addEventListener("pointermove", (e) => { if (dragging && !done) fromPointer(e); });
      svg.addEventListener("pointerup", () => {
        if (dragging && hand === "h") setHand("m"); // depois da hora, vai para os minutos
        dragging = false;
      });
    }
    let done = false;
    root.querySelector(".hand-pick").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b) setHand(b.dataset.hand);
    });
    root.querySelector(".steppers").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || done) return;
      const s = b.dataset.step;
      if (s === "h-") h = wrapH(h - 1);
      if (s === "h+") h = wrapH(h + 1);
      if (s === "m-") m = (m + 55) % 60;
      if (s === "m+") m = (m + 5) % 60;
      draw();
    });
    const check = () => {
      if (done) return;
      done = true;
      const ok = h === it.h && m === it.m;
      wrap.innerHTML = clockSVG(it.h, it.m, { ghost: ok ? null : [h, m] });
      root.querySelectorAll("button").forEach((b) => (b.disabled = true));
      submit({ ok, label: ok ? "" : `${digital(h, m)} (${phrase(h, m)})`, btn: wrap });
    };
    root.querySelector("#clock-check").addEventListener("click", check);
    root._enter = check;
    draw();

    if (it.mode === "listen") {
      const btn = document.getElementById("listen");
      const say = () => speak(sentence(it.h, it.m));
      btn?.addEventListener("click", say);
      say();
    }
  }
})();
