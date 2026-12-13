(() => {
  "use strict";

  const RULES = window.PLURAL_RULES;
  const WORDS = window.PLURAL_WORDS;
  const TYPES = window.PLURAL_TYPES;
  const L = window.PluralLogic;
  const { load, save, esc, setVal, shuffle, speak, burst, celebrate } = window.DS;

  const POINTS_RIGHT = 10;
  const POINTS_WRONG = -5;
  const STREAK_BONUS = 2;
  const MAX_BONUS_STEPS = 5;
  const AUTO_NEXT_MS = 2600;
  const N_OPTIONS = 4;

  /* ---------- storage ---------- */
  const KEY_STATS = "ds.plural.stats";
  const KEY_BEST = "ds.plural.best";
  const KEY_PREFS = "ds.plural.prefs";
  let stats = load(KEY_STATS, {});
  let best = load(KEY_BEST, 0);
  const prefs = Object.assign({ len: 20, mode: "mix", audio: true }, load(KEY_PREFS, {}));

  const idOf = (w) => w.a + " " + w.s;
  const typeOf = (w) => (w._t ??= L.typeOf(w));
  const isException = (w) => w.r !== "none" && !RULES[w.r].types.includes(typeOf(w));
  const wordStat = (w) => stats[idOf(w)] || { c: 0, x: 0 };
  const isMastered = (w) => { const s = wordStat(w); return s.c >= 3 && s.c >= s.x * 3; };

  /* ---------- dom ---------- */
  const $ = (s) => document.querySelector(s);
  const screens = { start: $("#screen-start"), play: $("#screen-play"), end: $("#screen-end") };
  const el = {
    score: $("#score"), streak: $("#streak"), streakBox: $("#streak-box"), counter: $("#counter"),
    progress: $("#progress"), card: $("#card"), singArt: $("#sing-art"), word: $("#word"),
    translation: $("#translation"), slot: $("#plural-slot"), badge: $("#type-badge"),
    speak: $("#btn-speak"), delta: $("#delta"), choices: $("#choices"), feedback: $("#feedback"),
    audio: $("#btn-audio"), rules: $("#rules-dialog"),
  };

  /* ---------- state ---------- */
  const game = {
    queue: [], i: 0, score: 0, streak: 0, bestStreak: 0, right: 0,
    answered: false, results: [], timer: null, opts: [],
  };
  let current = "start";

  function show(name) {
    current = name;
    for (const [k, node] of Object.entries(screens)) node.hidden = k !== name;
    window.scrollTo({ top: 0 });
  }

  /* ---------- seleção de palavras ---------- */
  function poolFor(mode) {
    if (mode === "rules") return WORDS.filter((w) => w.r !== "none" && !isException(w));
    if (mode === "tricky") return WORDS.filter((w) => w.r === "none" || isException(w));
    return WORDS.slice();
  }

  function weight(w) {
    const s = wordStat(w);
    if (s.c + s.x === 0) return 1.4;
    return Math.max(0.2, 1 + s.x * 1.6 - s.c * 0.35);
  }

  function pick(list, n) {
    const bag = list.map((w) => ({ w, k: weight(w) }));
    const out = [];
    n = Math.min(n, bag.length);
    while (out.length < n) {
      const total = bag.reduce((s, b) => s + b.k, 0);
      let r = Math.random() * total;
      let idx = 0;
      while (idx < bag.length - 1 && (r -= bag[idx].k) > 0) idx++;
      out.push(bag.splice(idx, 1)[0].w);
    }
    return out;
  }

  /* ---------- helpers de renderização ---------- */
  const shape = (a) => `<i class="shape shape-${a}"></i>`;
  const artSpan = (a) => `<span class="art art-${a}">${a}</span>`;
  const typeLabel = (t) => `${TYPES[t].label} · ${TYPES[t].name}`;

  function pluralHTML(w) {
    const parts = L.diffParts(w.s, w.p);
    const html = parts.map((p) => (p.changed ? `<mark>${esc(p.text)}</mark>` : esc(p.text))).join("");
    return typeOf(w) === "0" ? `${html}<span class="none">(igual)</span>` : html;
  }

  function ruleBlock(w) {
    const rule = RULES[w.r];
    const t = typeOf(w);
    const ex = rule.ex.length
      ? `<div class="ex">${rule.ex.map((e) => `<span>${esc(e)}</span>`).join("")}</div>`
      : "";
    const types = rule.types.length
      ? `<span class="types">${rule.types.map((x) => `<span>${esc(TYPES[x].label)}</span>`).join("")}</span>`
      : "";
    let html = "";
    if (isException(w)) {
      html += `<div class="exception"><span class="warn">⚠️</span><div>
        <b>Exceção à regra!</b>
        A regra abaixo prevê ${rule.types.map((x) => `<b>${esc(TYPES[x].label)}</b>`).join(" ou ")},
        mas aqui o plural é <b>${esc(TYPES[t].label)}</b>: die ${esc(w.p)}.
      </div></div>`;
    }
    html += `<div class="rule ${rule.types.length ? "pl" : "none"}">
      <div class="rule-tag">${rule.types.length ? "Regra" : "Atenção"} <span class="rel">${esc(rule.rel)}</span></div>
      <h3>${esc(rule.title)} ${types}</h3>
      <p>${esc(rule.text)}</p>
      ${ex}
    </div>`;
    if (w.n) html += `<p class="note">${esc(w.n)}</p>`;
    return html;
  }

  /* ---------- fluxo do jogo ---------- */
  function start(queue) {
    clearTimeout(game.timer);
    Object.assign(game, {
      queue, i: 0, score: 0, streak: 0, bestStreak: 0, right: 0, answered: false, results: [],
    });
    el.score.textContent = "0";
    el.score.classList.remove("neg");
    el.streak.textContent = "0";
    el.streakBox.classList.remove("hot");
    el.progress.innerHTML = queue.map(() => "<i></i>").join("");
    show("play");
    renderWord();
  }

  function renderWord() {
    const w = game.queue[game.i];
    game.answered = false;
    clearTimeout(game.timer);

    el.card.dataset.a = w.a;
    el.card.classList.remove("enter", "shake");
    void el.card.offsetWidth;
    el.card.classList.add("enter");

    el.singArt.className = `sing-art art-${w.a}`;
    el.singArt.innerHTML = `${shape(w.a)}${w.a}`;
    el.word.textContent = w.s;
    el.translation.textContent = w.pt;
    el.slot.className = "plural-slot";
    el.slot.innerHTML = `<span class="slot-q">?</span>`;
    el.badge.hidden = true;
    el.speak.hidden = true;
    el.feedback.hidden = true;
    el.feedback.innerHTML = "";

    game.opts = L.options(w, N_OPTIONS);
    el.choices.innerHTML = game.opts
      .map((o, idx) => `<button class="choice" data-i="${idx}"><span class="pre">die</span><span>${esc(o)}</span><kbd>${idx + 1}</kbd></button>`)
      .join("");

    el.counter.textContent = `${game.i + 1}/${game.queue.length}`;
    [...el.progress.children].forEach((n, idx) => n.classList.toggle("cur", idx === game.i));
  }

  function answer(idx) {
    if (game.answered || current !== "play") return;
    const chosen = game.opts[idx];
    if (chosen === undefined) return;
    game.answered = true;
    const w = game.queue[game.i];
    const ok = chosen === w.p;

    const s = wordStat(w);
    if (ok) s.c++; else s.x++;
    stats[idOf(w)] = s;
    save(KEY_STATS, stats);

    let delta;
    if (ok) {
      game.streak++;
      game.right++;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      delta = POINTS_RIGHT + Math.min(game.streak - 1, MAX_BONUS_STEPS) * STREAK_BONUS;
    } else {
      game.streak = 0;
      delta = POINTS_WRONG;
    }
    game.score += delta;
    game.results.push({ w, chosen, ok });

    setVal(el.score, game.score);
    el.score.classList.toggle("neg", game.score < 0);
    setVal(el.streak, game.streak);
    el.streakBox.classList.toggle("hot", game.streak >= 3);
    el.progress.children[game.i].className = ok ? "ok" : "bad";

    el.delta.className = "delta";
    void el.delta.offsetWidth;
    el.delta.textContent = (delta > 0 ? "+" : "") + delta;
    el.delta.classList.add("show", ok ? "plus" : "minus");

    // revela o plural
    el.slot.className = "plural-slot filled";
    el.slot.innerHTML = pluralHTML(w);
    el.badge.textContent = typeLabel(typeOf(w));
    el.badge.hidden = false;
    el.speak.hidden = !window.DS.hasTTS;

    const btns = [...el.choices.children];
    btns.forEach((b) => {
      b.disabled = true;
      const form = game.opts[Number(b.dataset.i)];
      if (form === w.p) b.classList.add("is-right");
      else if (form === chosen) b.classList.add("is-wrong");
      else b.classList.add("is-dim");
    });

    if (prefs.audio) speak(`${w.a} ${w.s}. die ${w.p}`);

    if (ok) {
      burst(btns.find((b) => game.opts[Number(b.dataset.i)] === w.p), "die");
      renderFeedbackRight(w, delta);
    } else {
      el.card.classList.remove("enter");
      void el.card.offsetWidth;
      el.card.classList.add("shake");
      renderFeedbackWrong(w, chosen);
    }
  }

  function renderFeedbackRight(w, delta) {
    const rule = RULES[w.r];
    const bonus = delta - POINTS_RIGHT;
    const why = rule.types.length
      ? isException(w)
        ? `<span>⚠️ <b>Exceção</b> à regra “${esc(rule.title)}”.</span>`
        : `<span>Regra: <b>${esc(rule.title)}</b></span>`
      : `<span>Plural irregular — <b>muito bem lembrado!</b></span>`;
    el.feedback.innerHTML = `<div class="fb-wrap">
      <div class="fb-head ok"><span class="icon">✓</span>
        <span class="grow">Richtig! die ${esc(w.p)}</span>
        <span>+${POINTS_RIGHT}${bonus ? ` · +${bonus} sequência` : ""}</span>
      </div>
      <div class="compact">${why}${w.n ? `<span>· ${esc(w.n)}</span>` : ""}</div>
      <div class="fb-actions">
        <button class="btn ghost small" id="btn-more">Ver regra</button>
        <button class="btn small next-btn" id="btn-next">Próxima <kbd>Enter</kbd><span class="timer"></span></button>
      </div></div>`;
    el.feedback.hidden = false;

    const timer = el.feedback.querySelector(".timer");
    timer.style.setProperty("--dur", AUTO_NEXT_MS + "ms");
    timer.classList.add("run");
    game.timer = setTimeout(next, AUTO_NEXT_MS);

    const pause = () => { clearTimeout(game.timer); timer.remove(); };
    el.feedback.firstElementChild.addEventListener("pointerenter", pause, { once: true });
    $("#btn-next").addEventListener("click", next);
    $("#btn-more").addEventListener("click", () => {
      pause();
      el.feedback.querySelector(".compact").outerHTML = `<div class="fb-body">${ruleBlock(w)}</div>`;
      $("#btn-more").remove();
    });
  }

  function renderFeedbackWrong(w, chosen) {
    el.feedback.innerHTML = `<div class="fb-wrap">
      <div class="fb-head bad"><span class="icon">✕</span>
        <span class="grow">Falsch! Não é <s>${esc(chosen)}</s> — é <b>die ${esc(w.p)}</b></span>
        <span>${POINTS_WRONG}</span>
      </div>
      <div class="fb-body">${ruleBlock(w)}</div>
      <div class="fb-actions">
        <button class="btn small next-btn" id="btn-next">Entendi, próxima <kbd>Enter</kbd></button>
      </div></div>`;
    el.feedback.hidden = false;
    $("#btn-next").addEventListener("click", next);
    $("#btn-next").focus({ preventScroll: true });
    el.feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function next() {
    if (current !== "play" || !game.answered) return;
    clearTimeout(game.timer);
    game.i++;
    if (game.i >= game.queue.length) end();
    else renderWord();
  }

  function end() {
    clearTimeout(game.timer);
    const total = game.results.length;
    const acc = total ? Math.round((game.right / total) * 100) : 0;
    const newRecord = game.score > best && total > 0;
    if (newRecord) { best = game.score; save(KEY_BEST, best); }

    const wrong = game.results.filter((r) => !r.ok);
    const title =
      total === 0 ? "Rodada encerrada"
      : acc === 100 ? "Perfekt!"
      : acc >= 80 ? "Sehr gut!"
      : acc >= 60 ? "Gut gemacht!"
      : "Weiter üben!";

    screens.end.innerHTML = `
      <div class="end">
        ${newRecord ? `<div class="record">🏆 Novo recorde!</div>` : ""}
        <p class="eyebrow">Fim da rodada</p>
        <h1>${title}</h1>
        <p class="sub">${game.right} de ${total} acertos · recorde: ${best} pts</p>
        <div class="end-stats">
          <div><span class="val">${game.score}</span><span class="lbl">Pontos</span></div>
          <div><span class="val">${acc}%</span><span class="lbl">Acertos</span></div>
          <div><span class="val">${game.bestStreak}</span><span class="lbl">Maior sequência</span></div>
        </div>
        <div class="end-actions">
          ${wrong.length ? `<button class="btn" id="btn-review">Treinar meus erros (${wrong.length})</button>` : ""}
          <button class="btn ${wrong.length ? "ghost" : ""}" id="btn-again">Nova rodada</button>
          <button class="btn ghost" id="btn-home">Menu</button>
        </div>
        <div class="mistakes">
          ${wrong.length
            ? `<h2>Para revisar</h2><ul>${wrong.map(({ w, chosen }) => {
                const rule = RULES[w.r];
                return `<li>
                  <span class="w">${artSpan(w.a)} ${esc(w.s)} → ${artSpan("die")} ${esc(w.p)}</span>
                  <span class="pt">${esc(w.pt)}</span>
                  <span class="r">Você marcou <span class="you">${esc(chosen)}</span> ·
                    ${rule.types.length ? `${isException(w) ? "⚠️ Exceção a" : "Regra:"} ${esc(rule.title)}` : "Irregular — memorize"}
                    ${w.n ? ` · ${esc(w.n)}` : ""}</span>
                </li>`;
              }).join("")}</ul>`
            : total ? `<div class="perfect">Nenhum erro nesta rodada. Ausgezeichnet! 🎉</div>` : ""}
        </div>
      </div>`;
    show("end");
    if (acc === 100 && total) celebrate();

    const review = $("#btn-review");
    if (review) review.addEventListener("click", () => start(shuffle(wrong.map((r) => r.w))));
    $("#btn-again").addEventListener("click", startFromPrefs);
    $("#btn-home").addEventListener("click", renderStart);
  }

  function startFromPrefs() {
    start(pick(poolFor(prefs.mode), prefs.len));
  }

  /* ---------- tela inicial ---------- */
  function renderStart() {
    document.querySelectorAll(".chips").forEach((group) => {
      const opt = group.dataset.opt;
      group.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("on", String(prefs[opt]) === b.dataset.v);
      });
    });

    const mastered = WORDS.filter(isMastered).length;
    $("#mastery").innerHTML = `
      <div class="row"><span>Plurais dominados</span><b>${mastered} / ${WORDS.length}</b></div>
      <div class="bar"><i style="width:${(mastered / WORDS.length) * 100}%;background:var(--die)"></i></div>
      <div class="row" style="margin-top:8px"><span>Recorde</span><b>${best} pts</b></div>`;
    show("start");
  }

  document.querySelectorAll(".chips").forEach((group) => {
    group.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const opt = group.dataset.opt;
      prefs[opt] = opt === "len" ? Number(b.dataset.v) : b.dataset.v;
      save(KEY_PREFS, prefs);
      group.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    });
  });

  $("#btn-start").addEventListener("click", startFromPrefs);
  $("#btn-quit").addEventListener("click", () => {
    if (game.results.length === 0) renderStart();
    else end();
  });

  /* ---------- escolhas & teclado ---------- */
  el.choices.addEventListener("click", (e) => {
    const b = e.target.closest(".choice");
    if (b) answer(Number(b.dataset.i));
  });

  document.addEventListener("keydown", (e) => {
    if (el.rules.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (current === "play") {
      if (!game.answered && /^[1-4]$/.test(e.key)) { e.preventDefault(); answer(Number(e.key) - 1); return; }
      if (game.answered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); }
    } else if (current === "start" && e.key === "Enter") {
      e.preventDefault();
      startFromPrefs();
    }
  });

  /* ---------- áudio ---------- */
  el.speak.addEventListener("click", () => {
    const w = game.queue[game.i];
    if (w) speak(`${w.a} ${w.s}. die ${w.p}`);
  });
  const syncAudioBtn = () => el.audio.setAttribute("aria-pressed", String(prefs.audio));
  syncAudioBtn();
  el.audio.addEventListener("click", () => {
    prefs.audio = !prefs.audio;
    save(KEY_PREFS, prefs);
    syncAudioBtn();
  });

  /* ---------- guia de regras ---------- */
  function renderRules() {
    const groups = [
      { title: "Femininos e -e", ids: ["e_n", "f_suffix", "f_in", "f_en", "f_uml_e"] },
      { title: "Masculinos e neutros", ids: ["m_e", "mn_elr", "n_chen", "n_mono", "weak_m"] },
      { title: "Terminações especiais", ids: ["s_foreign", "latin", "m_or", "m_ling", "nis", "ment"] },
    ];
    const cols = $("#rules-cols");
    cols.innerHTML = groups.map((g) => `<div class="rules-col">
      <h3 class="small">${esc(g.title)}</h3>
      ${g.ids.map((id) => {
        const r = RULES[id];
        return `<div class="item">
          <b>${esc(r.title)}</b>
          <p>${esc(r.text)}</p>
          <small>${esc(r.rel)} · ${r.ex.map(esc).join(", ")}</small>
        </div>`;
      }).join("")}
    </div>`).join("");
  }
  $("#btn-rules").addEventListener("click", () => {
    clearTimeout(game.timer);
    el.feedback.querySelector(".timer")?.remove();
    el.rules.showModal();
  });
  $("#btn-close-rules").addEventListener("click", () => el.rules.close());
  el.rules.addEventListener("click", (e) => { if (e.target === el.rules) el.rules.close(); });

  /* ---------- boot ---------- */
  renderRules();
  renderStart();
})();
