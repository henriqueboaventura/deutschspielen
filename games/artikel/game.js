(() => {
  "use strict";

  const RULES = window.RULES;
  const WORDS = window.WORDS;
  const ARTICLES = ["der", "die", "das"];

  const POINTS_RIGHT = 10;
  const POINTS_WRONG = -5;
  const STREAK_BONUS = 2; // por acerto seguido, até MAX_BONUS_STEPS
  const MAX_BONUS_STEPS = 5;
  const AUTO_NEXT_MS = 2600;

  /* ---------- storage ---------- */
  const KEY_STATS = "ds.artikel.stats";
  const KEY_BEST = "ds.artikel.best";
  const KEY_PREFS = "ds.artikel.prefs";
  const { load, save, esc, setVal, shuffle, speak, burst, celebrate } = window.DS;
  let stats = load(KEY_STATS, {});
  let best = load(KEY_BEST, 0);
  const prefs = Object.assign({ len: 20, mode: "mix", audio: true }, load(KEY_PREFS, {}));

  const idOf = (w) => w.a + " " + w.w;
  const isException = (w) => w.r !== "none" && RULES[w.r].a !== w.a;
  const wordStat = (w) => stats[idOf(w)] || { c: 0, x: 0 };
  const isMastered = (w) => { const s = wordStat(w); return s.c >= 3 && s.c >= s.x * 3; };

  /* ---------- dom ---------- */
  const $ = (s) => document.querySelector(s);
  const screens = { start: $("#screen-start"), play: $("#screen-play"), end: $("#screen-end") };
  const el = {
    score: $("#score"), streak: $("#streak"), streakBox: $("#streak-box"), counter: $("#counter"),
    progress: $("#progress"), card: $("#card"), slot: $("#slot"), word: $("#word"),
    translation: $("#translation"), speak: $("#btn-speak"), delta: $("#delta"),
    choices: $("#choices"), feedback: $("#feedback"),
    audio: $("#btn-audio"), rules: $("#rules-dialog"),
  };
  const choiceBtns = [...el.choices.querySelectorAll(".choice")];

  /* ---------- state ---------- */
  const game = {
    queue: [], i: 0, score: 0, streak: 0, bestStreak: 0, right: 0,
    answered: false, results: [], timer: null,
  };
  let current = "start";

  function show(name) {
    current = name;
    for (const [k, node] of Object.entries(screens)) node.hidden = k !== name;
    window.scrollTo({ top: 0 });
  }

  /* ---------- word selection ---------- */
  function poolFor(mode) {
    if (mode === "rules") return WORDS.filter((w) => w.r !== "none" && !isException(w));
    if (mode === "tricky") return WORDS.filter((w) => w.r === "none" || isException(w));
    return WORDS.slice();
  }

  // Palavras erradas aparecem mais; dominadas, menos.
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

  /* ---------- rendering helpers ---------- */
  function highlighted(w) {
    const rule = RULES[w.r];
    if (rule && rule.prefix && w.w.startsWith(rule.prefix)) {
      return `<mark>${esc(rule.prefix)}</mark>${esc(w.w.slice(rule.prefix.length))}`;
    }
    const suffixes = rule && rule.suffix ? [].concat(rule.suffix).sort((a, b) => b.length - a.length) : [];
    const lower = w.w.toLowerCase();
    const s = suffixes.find((suf) => lower.endsWith(suf) && lower.length > suf.length);
    if (!s) return esc(w.w);
    return `${esc(w.w.slice(0, -s.length))}<mark>${esc(w.w.slice(-s.length))}</mark>`;
  }

  const shape = (a) => `<i class="shape shape-${a}"></i>`;
  const artSpan = (a) => `<span class="art art-${a}">${a}</span>`;

  function ruleTitle(rule) {
    if (!rule.a) return esc(rule.title);
    return `${esc(rule.title)} <span class="arrow">→</span> ${shape(rule.a)} ${artSpan(rule.a)}`;
  }

  function ruleBlock(w) {
    const rule = RULES[w.r];
    const exc = isException(w);
    const cls = rule.a || "none";
    const ex = rule.ex.length
      ? `<div class="ex">${rule.ex.map((e) => `<span>${esc(e)}</span>`).join("")}</div>`
      : "";
    let html = "";
    if (exc) {
      html += `<div class="exception"><span class="warn">⚠️</span><div>
        <b>Exceção à regra!</b>
        A regra abaixo diria <b class="art-${rule.a}">${rule.a}</b>, mas o correto é ${artSpan(w.a)} ${esc(w.w)}.
      </div></div>`;
    }
    html += `<div class="rule ${cls}">
      <div class="rule-tag">${rule.a ? "Regra" : "Atenção"} <span class="rel">${esc(rule.rel)}</span></div>
      <h3>${ruleTitle(rule)}</h3>
      <p>${esc(rule.text)}</p>
      ${ex}
    </div>`;
    if (w.n) html += `<p class="note">${esc(w.n)}</p>`;
    return html;
  }

  /* ---------- game flow ---------- */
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

    el.card.removeAttribute("data-a");
    el.card.classList.remove("enter", "shake");
    void el.card.offsetWidth;
    el.card.classList.add("enter");

    el.slot.className = "slot";
    el.slot.innerHTML = `<span class="slot-q">?</span>`;
    el.word.textContent = w.w;
    el.word.classList.toggle("long", w.w.length > 11);
    el.translation.textContent = w.pt;
    el.speak.hidden = true;
    el.feedback.hidden = true;
    el.feedback.innerHTML = "";

    choiceBtns.forEach((b) => { b.disabled = false; b.className = "choice"; });

    el.counter.textContent = `${game.i + 1}/${game.queue.length}`;
    [...el.progress.children].forEach((n, idx) => n.classList.toggle("cur", idx === game.i));
  }

  function answer(a) {
    if (game.answered || current !== "play") return;
    game.answered = true;
    const w = game.queue[game.i];
    const ok = a === w.a;

    // stats
    const s = wordStat(w);
    if (ok) s.c++; else s.x++;
    stats[idOf(w)] = s;
    save(KEY_STATS, stats);

    // score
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
    game.results.push({ w, chosen: a, ok });

    setVal(el.score, game.score);
    el.score.classList.toggle("neg", game.score < 0);
    setVal(el.streak, game.streak);
    el.streakBox.classList.toggle("hot", game.streak >= 3);
    el.progress.children[game.i].className = ok ? "ok" : "bad";

    el.delta.className = "delta";
    void el.delta.offsetWidth;
    el.delta.textContent = (delta > 0 ? "+" : "") + delta;
    el.delta.classList.add("show", ok ? "plus" : "minus");

    // card reveal
    el.card.dataset.a = w.a;
    el.slot.className = `slot filled ${w.a}`;
    el.slot.textContent = w.a;
    el.word.innerHTML = highlighted(w);
    el.speak.hidden = !window.DS.hasTTS;

    choiceBtns.forEach((b) => {
      b.disabled = true;
      if (b.dataset.a === w.a) b.classList.add("is-right");
      else if (b.dataset.a === a) b.classList.add("is-wrong");
      else b.classList.add("is-dim");
    });

    if (prefs.audio) speak(`${w.a} ${w.w}`);

    if (ok) {
      burst(choiceBtns.find((b) => b.dataset.a === w.a), w.a);
      renderFeedbackRight(w, delta);
    } else {
      el.card.classList.remove("enter");
      void el.card.offsetWidth;
      el.card.classList.add("shake");
      renderFeedbackWrong(w, a);
    }
  }

  function renderFeedbackRight(w, delta) {
    const rule = RULES[w.r];
    const exc = isException(w);
    const bonus = delta - POINTS_RIGHT;
    const why = rule.a
      ? exc
        ? `<span>⚠️ <b>Exceção</b> à regra “${esc(rule.title)}”.</span>`
        : `<span>Regra: <b>${esc(rule.title)}</b> → ${artSpan(rule.a)}</span>`
      : `<span>Sem regra — <b>muito bem lembrado!</b></span>`;
    el.feedback.innerHTML = `<div class="fb-wrap">
      <div class="fb-head ok"><span class="icon">✓</span>
        <span class="grow">Richtig! ${artSpan(w.a)} ${esc(w.w)}</span>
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
    el.feedback.innerHTML = `
      <div class="fb-head bad"><span class="icon">✕</span>
        <span class="grow">Falsch! Não é <s>${chosen}</s> — é <b>${w.a} ${esc(w.w)}</b></span>
        <span>${POINTS_WRONG}</span>
      </div>
      <div class="fb-body">${ruleBlock(w)}</div>
      <div class="fb-actions">
        <button class="btn small next-btn" id="btn-next">Entendi, próxima <kbd>Enter</kbd></button>
      </div>`;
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
                const exc = isException(w);
                return `<li>
                  <span class="w">${artSpan(w.a)} ${esc(w.w)}</span>
                  <span class="pt">${esc(w.pt)}</span>
                  <span class="r">Você marcou <span class="you">${chosen}</span> ·
                    ${rule.a ? `${exc ? "⚠️ Exceção a" : "Regra:"} ${esc(rule.title)}` : "Sem regra — memorize"}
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

  /* ---------- start screen ---------- */
  function renderStart() {
    document.querySelectorAll(".chips").forEach((group) => {
      const opt = group.dataset.opt;
      group.querySelectorAll("button").forEach((b) => {
        b.classList.toggle("on", String(prefs[opt]) === b.dataset.v);
      });
    });

    const by = { der: [0, 0], die: [0, 0], das: [0, 0] };
    WORDS.forEach((w) => { by[w.a][1]++; if (isMastered(w)) by[w.a][0]++; });
    const mastered = by.der[0] + by.die[0] + by.das[0];
    const pct = (n) => (n / WORDS.length) * 100;
    $("#mastery").innerHTML = `
      <div class="row"><span>Palavras dominadas</span><b>${mastered} / ${WORDS.length}</b></div>
      <div class="bar">
        <i style="width:${pct(by.der[0])}%;background:var(--der)"></i>
        <i style="width:${pct(by.die[0])}%;background:var(--die)"></i>
        <i style="width:${pct(by.das[0])}%;background:var(--das)"></i>
      </div>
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

  /* ---------- choices & keys ---------- */
  choiceBtns.forEach((b) => b.addEventListener("click", () => answer(b.dataset.a)));

  document.addEventListener("keydown", (e) => {
    if (el.rules.open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (current === "play") {
      const map = { "1": "der", "2": "die", "3": "das", ArrowLeft: "der", ArrowDown: "die", ArrowRight: "das" };
      if (!game.answered && map[e.key]) { e.preventDefault(); answer(map[e.key]); return; }
      if (game.answered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); }
    } else if (current === "start" && e.key === "Enter") {
      e.preventDefault();
      startFromPrefs();
    }
  });

  /* ---------- audio ---------- */
  el.speak.addEventListener("click", () => {
    const w = game.queue[game.i];
    if (w) speak(`${w.a} ${w.w}`);
  });
  const syncAudioBtn = () => el.audio.setAttribute("aria-pressed", String(prefs.audio));
  syncAudioBtn();
  el.audio.addEventListener("click", () => {
    prefs.audio = !prefs.audio;
    save(KEY_PREFS, prefs);
    syncAudioBtn();
  });

  /* ---------- rules dialog ---------- */
  function renderRules() {
    const cols = ARTICLES.map((a) => {
      const items = Object.values(RULES).filter((r) => r.a === a);
      return `<div class="rules-col">
        <h3>${shape(a)} ${artSpan(a)}</h3>
        ${items.map((r) => `<div class="item">
          <b>${esc(r.title)}</b>
          <p>${esc(r.text)}</p>
          <small>${esc(r.rel)} · ${r.ex.map(esc).join(", ")}</small>
        </div>`).join("")}
      </div>`;
    }).join("");
    $("#rules-cols").innerHTML = cols;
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
