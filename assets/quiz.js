/*
 * Motor de quiz compartilhado: monta a página inteira (topo, tela inicial,
 * rodada, feedback com regra, fim de rodada, guia de regras) a partir de uma
 * configuração. Cada jogo só descreve seus itens.
 *
 * DS.quiz({
 *   id, title, brandHTML, eyebrow, titleHTML, lede, legendHTML,
 *   rulesTitle, rulesHTML,
 *   pool(): item[]                     todos os itens possíveis
 *   key(item): string                  id estável (estatísticas)
 *   modes: [{ v, label, title, filter(item) }]   (o primeiro é o padrão)
 *   filters: [{ key, label, options: [{ v, label, title, filter(item) }] }]
 *                                      seletores extras na tela inicial (ex.: faixa de números)
 *   accent(item): "der"|"die"|"das"|null        cor da sombra do card
 *   question(item): html               conteúdo do card antes da resposta
 *   reveal(item, res): html            conteúdo do card depois da resposta
 *   options(item): [{ html, label, ok }]  modo múltipla escolha
 *   mountInput(item, el, submit)       modo personalizado; submit({ ok, label })
 *   inputFor(item) → fn(el, submit) | null   entrada diferente por item (null = opções)
 *   columns: 2 | 3 | 1                 colunas das opções
 *   answer(item): texto da resposta certa (cabeçalho do erro)
 *   compact(item): html                linha curta quando acerta
 *   explain(item, res): html           regra completa
 *   review(item, res): { head, sub }   linha no fim da rodada
 *   speak(item): texto em alemão (opcional)
 *   unit: "frases" | "palavras"...     texto da tela inicial
 * })
 */
(() => {
  "use strict";
  const { load, save, esc, setVal, shuffle, speak, burst, celebrate } = window.DS;

  const POINTS_RIGHT = 10;
  const POINTS_WRONG = -5;
  const STREAK_BONUS = 2;
  const MAX_BONUS_STEPS = 5;
  const AUTO_NEXT_MS = 2600;

  const SPEAK_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5a5 5 0 0 1 0 7"/></svg>`;

  function shell(cfg) {
    const modes = cfg.modes.map((m) => `<button data-v="${m.v}" title="${esc(m.title || "")}">${esc(m.label)}</button>`).join("");
    return `
  <div class="bg-shapes" aria-hidden="true"><span class="s-circle"></span><span class="s-square"></span><span class="s-tri"></span></div>
  <header class="topbar">
    <a class="back" href="../../index.html" title="Voltar à seleção de jogos"><span aria-hidden="true">←</span> <span class="back-label">Jogos</span></a>
    <div class="brand">${cfg.brandHTML}<span>${esc(cfg.title)}</span></div>
    <div class="top-actions">
      ${cfg.speak ? `<button class="icon-btn" id="btn-audio" title="Pronúncia automática" aria-pressed="true">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path class="wave" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/><path class="mute" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 9l6 6M22 9l-6 6"/></svg>
      </button>` : ""}
      <button class="btn ghost small" id="btn-rules">Regras</button>
    </div>
  </header>
  <main>
    <section class="screen" id="screen-start">
      <div class="start">
        <p class="eyebrow">${esc(cfg.eyebrow)}</p>
        <h1 class="start-title quiz-title">${cfg.titleHTML}</h1>
        <p class="start-lede">${cfg.lede}</p>
        ${cfg.legendHTML ? `<div class="legend">${cfg.legendHTML}</div>` : ""}
        <div class="options">
          <div class="opt-group">
            <span class="opt-label">${esc(cfg.unit || "Perguntas")} por rodada</span>
            <div class="chips" data-opt="len"><button data-v="10">10</button><button data-v="20">20</button><button data-v="40">40</button></div>
          </div>
          ${(cfg.filters || []).map((f) => `<div class="opt-group">
            <span class="opt-label">${esc(f.label)}</span>
            <div class="chips" data-opt="${f.key}">${f.options.map((o) => `<button data-v="${o.v}" title="${esc(o.title || "")}">${esc(o.label)}</button>`).join("")}</div>
          </div>`).join("")}
          ${cfg.modes.length > 1 ? `<div class="opt-group">
            <span class="opt-label">Modo</span>
            <div class="chips" data-opt="mode">${modes}</div>
          </div>` : ""}
        </div>
        <button class="btn start-btn" id="btn-start">Começar <kbd>Enter</kbd></button>
        <div class="mastery" id="mastery"></div>
      </div>
    </section>

    <section class="screen" id="screen-play" hidden>
      <div class="hud">
        <div class="stat"><span class="lbl">Pontos</span><span class="val" id="score">0</span></div>
        <div class="stat streak" id="streak-box"><span class="lbl">Sequência</span><span class="val" id="streak">0</span></div>
        <div class="stat right"><span class="lbl">Pergunta</span><span class="val" id="counter">1/20</span></div>
      </div>
      <div class="progress" id="progress" aria-hidden="true"></div>
      <div class="stage">
        <article class="card quiz-card" id="card">
          <div class="q" id="q"></div>
          ${cfg.speak ? `<button class="speak" id="btn-speak" title="Ouvir pronúncia" hidden>${SPEAK_ICON} Ouvir</button>` : ""}
          <div class="delta" id="delta" aria-live="polite"></div>
        </article>
        <div id="input"></div>
        <section class="feedback" id="feedback" hidden aria-live="polite"></section>
      </div>
      <div class="play-foot"><button class="link" id="btn-quit">Encerrar rodada</button></div>
    </section>

    <section class="screen" id="screen-end" hidden></section>
  </main>

  <dialog class="rules-dialog" id="rules-dialog">
    <div class="rules-head"><h2>${esc(cfg.rulesTitle || "Guia de regras")}</h2><button class="icon-btn" id="btn-close-rules" title="Fechar">✕</button></div>
    <div class="rules-body">${cfg.rulesHTML}</div>
  </dialog>`;
  }

  DS.quiz = function (cfg) {
    const K = `ds.${cfg.id}.`;
    let stats = load(K + "stats", {});
    let best = load(K + "best", 0);
    const prefs = Object.assign({ len: 20, mode: cfg.modes[0].v, audio: true }, load(K + "prefs", {}));
    if (!cfg.modes.some((m) => m.v === prefs.mode)) prefs.mode = cfg.modes[0].v;
    for (const f of cfg.filters || []) {
      if (!f.options.some((o) => o.v === prefs[f.key])) prefs[f.key] = f.options[0].v;
    }

    const POOL = cfg.pool();
    const wordStat = (it) => stats[cfg.key(it)] || { c: 0, x: 0 };
    const isMastered = (it) => { const s = wordStat(it); return s.c >= 3 && s.c >= s.x * 3; };

    const app = document.getElementById("app");
    app.innerHTML = shell(cfg);

    const $ = (s) => document.querySelector(s);
    const screens = { start: $("#screen-start"), play: $("#screen-play"), end: $("#screen-end") };
    const el = {
      score: $("#score"), streak: $("#streak"), streakBox: $("#streak-box"), counter: $("#counter"),
      progress: $("#progress"), card: $("#card"), q: $("#q"), speak: $("#btn-speak"), delta: $("#delta"),
      input: $("#input"), feedback: $("#feedback"), audio: $("#btn-audio"), rules: $("#rules-dialog"),
    };

    const game = { queue: [], i: 0, score: 0, streak: 0, bestStreak: 0, right: 0, answered: false, results: [], timer: null, opts: [] };
    let current = "start";

    function show(name) {
      current = name;
      for (const [k, node] of Object.entries(screens)) node.hidden = k !== name;
      window.scrollTo({ top: 0 });
    }

    /* ---------- seleção ---------- */
    function poolFor(mode) {
      const m = cfg.modes.find((x) => x.v === mode) || cfg.modes[0];
      const tests = [m.filter, ...(cfg.filters || []).map((f) => (f.options.find((o) => o.v === prefs[f.key]) || f.options[0]).filter)].filter(Boolean);
      const list = tests.length ? POOL.filter((it) => tests.every((t) => t(it))) : POOL.slice();
      return list.length ? list : POOL.slice();
    }
    function weight(it) {
      const s = wordStat(it);
      if (s.c + s.x === 0) return 1.4;
      return Math.max(0.2, 1 + s.x * 1.6 - s.c * 0.35);
    }
    function pick(list, n) {
      // Em pools grandes, sorteia uma amostra antes do sorteio ponderado.
      if (list.length > 600) list = shuffle(list.slice()).slice(0, 600);
      const bag = list.map((w) => ({ w, k: weight(w) }));
      const out = [];
      const seen = new Set();
      n = Math.min(n, bag.length);
      while (out.length < n && bag.length) {
        const total = bag.reduce((s, b) => s + b.k, 0);
        let r = Math.random() * total;
        let idx = 0;
        while (idx < bag.length - 1 && (r -= bag[idx].k) > 0) idx++;
        const it = bag.splice(idx, 1)[0].w;
        const g = cfg.group ? cfg.group(it) : cfg.key(it); // evita repetir o mesmo "assunto" na rodada
        if (seen.has(g) && bag.length > n - out.length) continue;
        seen.add(g);
        out.push(it);
      }
      return out;
    }

    /* ---------- rodada ---------- */
    function start(queue) {
      clearTimeout(game.timer);
      Object.assign(game, { queue, i: 0, score: 0, streak: 0, bestStreak: 0, right: 0, answered: false, results: [] });
      el.score.textContent = "0";
      el.score.classList.remove("neg");
      el.streak.textContent = "0";
      el.streakBox.classList.remove("hot");
      el.progress.innerHTML = queue.map(() => "<i></i>").join("");
      show("play");
      render();
    }

    function render() {
      const it = game.queue[game.i];
      game.answered = false;
      clearTimeout(game.timer);

      const a = cfg.accent ? cfg.accent(it) : null;
      if (a) el.card.dataset.a = a; else el.card.removeAttribute("data-a");
      el.card.classList.remove("enter", "shake");
      void el.card.offsetWidth;
      el.card.classList.add("enter");
      el.q.innerHTML = cfg.question(it);
      if (el.speak) el.speak.hidden = true;
      el.feedback.hidden = true;
      el.feedback.innerHTML = "";

      el.input.innerHTML = "";
      el.input.className = "";
      el.input._enter = null; // o jogo pode definir o que o Enter faz antes da resposta
      const mount = cfg.inputFor ? cfg.inputFor(it) : cfg.mountInput ? (root, submit) => cfg.mountInput(it, root, submit) : null;
      game.custom = !!mount;
      if (mount) {
        mount(el.input, (res) => answer(res));
      } else {
        game.opts = cfg.options(it);
        el.input.className = `choices quiz-choices cols-${cfg.columns || 2}`;
        el.input.innerHTML = game.opts
          .map((o, idx) => `<button class="choice" data-i="${idx}"><span class="lbl">${o.html}</span><kbd>${idx + 1}</kbd></button>`)
          .join("");
      }

      el.counter.textContent = `${game.i + 1}/${game.queue.length}`;
      [...el.progress.children].forEach((n, idx) => n.classList.toggle("cur", idx === game.i));
    }

    function choose(idx) {
      const o = game.opts[idx];
      if (!o) return;
      const btns = [...el.input.children];
      btns.forEach((b, j) => {
        b.disabled = true;
        if (game.opts[j].ok) b.classList.add("is-right");
        else if (j === idx) b.classList.add("is-wrong");
        else b.classList.add("is-dim");
      });
      answer({ ok: !!o.ok, label: o.label, btn: btns.find((_, j) => game.opts[j].ok) });
    }

    function answer(res) {
      if (game.answered || current !== "play") return;
      game.answered = true;
      // Tira o foco de campos de texto para o Enter ir para a próxima.
      if (document.activeElement && document.activeElement.matches("input, textarea")) document.activeElement.blur();
      const it = game.queue[game.i];
      const ok = res.ok;

      const s = wordStat(it);
      if (ok) s.c++; else s.x++;
      stats[cfg.key(it)] = s;
      save(K + "stats", stats);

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
      game.results.push({ it, res, ok });

      setVal(el.score, game.score);
      el.score.classList.toggle("neg", game.score < 0);
      setVal(el.streak, game.streak);
      el.streakBox.classList.toggle("hot", game.streak >= 3);
      el.progress.children[game.i].className = ok ? "ok" : "bad";

      el.delta.className = "delta";
      void el.delta.offsetWidth;
      el.delta.textContent = (delta > 0 ? "+" : "") + delta;
      el.delta.classList.add("show", ok ? "plus" : "minus");

      el.q.innerHTML = cfg.reveal(it, res);
      const said = cfg.speak ? cfg.speak(it) : null;
      if (el.speak) el.speak.hidden = !(said && window.DS.hasTTS);
      // Fala direto no toque/tecla (exigência do Safari no iPhone).
      if (said && prefs.audio) speak(said);

      if (ok) {
        burst(res.btn || el.card, null);
        feedbackRight(it, delta);
      } else {
        el.card.classList.remove("enter");
        void el.card.offsetWidth;
        el.card.classList.add("shake");
        feedbackWrong(it, res);
      }
    }

    function feedbackRight(it, delta) {
      const bonus = delta - POINTS_RIGHT;
      el.feedback.innerHTML = `<div class="fb-wrap">
        <div class="fb-head ok"><span class="icon">✓</span>
          <span class="grow">Richtig! ${esc(cfg.answer(it))}</span>
          <span>+${POINTS_RIGHT}${bonus ? ` · +${bonus} sequência` : ""}</span>
        </div>
        <div class="compact">${cfg.compact(it)}</div>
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
        el.feedback.querySelector(".compact").outerHTML = `<div class="fb-body">${cfg.explain(it, { ok: true })}</div>`;
        $("#btn-more").remove();
      });
    }

    function feedbackWrong(it, res) {
      el.feedback.innerHTML = `<div class="fb-wrap">
        <div class="fb-head bad"><span class="icon">✕</span>
          <span class="grow">Falsch!${res.label ? ` Não é <s>${esc(res.label)}</s> —` : ""} é <b>${esc(cfg.answer(it))}</b></span>
          <span>${POINTS_WRONG}</span>
        </div>
        <div class="fb-body">${cfg.explain(it, res)}</div>
        <div class="fb-actions"><button class="btn small next-btn" id="btn-next">Entendi, próxima <kbd>Enter</kbd></button></div>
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
      else render();
    }

    function end() {
      clearTimeout(game.timer);
      const total = game.results.length;
      const acc = total ? Math.round((game.right / total) * 100) : 0;
      const newRecord = game.score > best && total > 0;
      if (newRecord) { best = game.score; save(K + "best", best); }
      const wrong = game.results.filter((r) => !r.ok);
      const title = total === 0 ? "Rodada encerrada" : acc === 100 ? "Perfekt!" : acc >= 80 ? "Sehr gut!" : acc >= 60 ? "Gut gemacht!" : "Weiter üben!";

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
              ? `<h2>Para revisar</h2><ul>${wrong.map(({ it, res }) => {
                  const r = cfg.review(it, res);
                  return `<li><span class="w">${r.head}</span><span class="pt">${r.pt || ""}</span>
                    <span class="r">${res.label ? `Você marcou <span class="you">${esc(res.label)}</span> · ` : ""}${r.sub}</span></li>`;
                }).join("")}</ul>`
              : total ? `<div class="perfect">Nenhum erro nesta rodada. Ausgezeichnet! 🎉</div>` : ""}
          </div>
        </div>`;
      show("end");
      if (acc === 100 && total) celebrate();
      const review = $("#btn-review");
      if (review) review.addEventListener("click", () => start(shuffle(wrong.map((r) => r.it))));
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
        group.querySelectorAll("button").forEach((b) => b.classList.toggle("on", String(prefs[opt]) === b.dataset.v));
      });
      const mastered = POOL.filter(isMastered).length;
      const big = POOL.length > 400;
      $("#mastery").innerHTML = `
        <div class="row"><span>${esc(cfg.masteryLabel || "Itens dominados")}</span><b>${mastered}${big ? "" : ` / ${POOL.length}`}</b></div>
        ${big ? "" : `<div class="bar"><i style="width:${(mastered / POOL.length) * 100}%;background:var(--ok)"></i></div>`}
        <div class="row" style="margin-top:8px"><span>Recorde</span><b>${best} pts</b></div>`;
      show("start");
    }

    document.querySelectorAll(".chips").forEach((group) => {
      group.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        const opt = group.dataset.opt;
        prefs[opt] = opt === "len" ? Number(b.dataset.v) : b.dataset.v;
        save(K + "prefs", prefs);
        group.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      });
    });
    $("#btn-start").addEventListener("click", startFromPrefs);
    $("#btn-quit").addEventListener("click", () => (game.results.length === 0 ? renderStart() : end()));

    el.input.addEventListener("click", (e) => {
      if (game.custom) return;
      const b = e.target.closest(".choice");
      if (b && !game.answered) choose(Number(b.dataset.i));
    });

    document.addEventListener("keydown", (e) => {
      if (el.rules.open || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest && e.target.closest("input, textarea")) return;
      if (current === "play") {
        if (!game.answered && game.custom && e.key === "Enter" && el.input._enter) { e.preventDefault(); el.input._enter(); return; }
        if (!game.answered && !game.custom && /^[1-9]$/.test(e.key) && Number(e.key) <= game.opts.length) {
          e.preventDefault();
          choose(Number(e.key) - 1);
          return;
        }
        if (game.answered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); }
      } else if (current === "start" && e.key === "Enter") {
        e.preventDefault();
        startFromPrefs();
      }
    });

    /* ---------- áudio ---------- */
    if (el.speak) {
      el.speak.addEventListener("click", () => {
        const it = game.queue[game.i];
        const t = it && cfg.speak(it);
        if (t) speak(t);
      });
    }
    if (el.audio) {
      const sync = () => el.audio.setAttribute("aria-pressed", String(prefs.audio));
      sync();
      el.audio.addEventListener("click", () => { prefs.audio = !prefs.audio; save(K + "prefs", prefs); sync(); });
    }

    /* ---------- regras ---------- */
    $("#btn-rules").addEventListener("click", () => {
      clearTimeout(game.timer);
      el.feedback.querySelector(".timer")?.remove();
      el.rules.showModal();
    });
    $("#btn-close-rules").addEventListener("click", () => el.rules.close());
    el.rules.addEventListener("click", (e) => { if (e.target === el.rules) el.rules.close(); });

    renderStart();
    return { pool: POOL };
  };

  /* ---------- helpers para os jogos ---------- */
  // Bloco de regra no mesmo estilo dos outros jogos.
  DS.ruleHTML = function ({ tag = "Regra", rel, title, text, ex = [], color = "der", warn, note }) {
    let h = "";
    if (warn) h += `<div class="exception"><span class="warn">⚠️</span><div>${warn}</div></div>`;
    h += `<div class="rule ${color}">
      <div class="rule-tag">${esc(tag)}${rel ? ` <span class="rel">${esc(rel)}</span>` : ""}</div>
      <h3>${title}</h3>
      <p>${text}</p>
      ${ex.length ? `<div class="ex">${ex.map((e) => `<span>${e}</span>`).join("")}</div>` : ""}
    </div>`;
    if (note) h += `<p class="note">${note}</p>`;
    return h;
  };

  // Teclas ä ö ü ß que escrevem no último campo de texto focado.
  DS.umlautKeys = function (root) {
    let last = root.querySelector("input");
    root.addEventListener("focusin", (e) => { if (e.target.matches("input")) last = e.target; });
    const bar = document.createElement("div");
    bar.className = "uml-keys";
    bar.innerHTML = ["ä", "ö", "ü", "ß"].map((c) => `<button type="button" tabindex="-1">${c}</button>`).join("");
    bar.addEventListener("pointerdown", (e) => e.preventDefault()); // mantém o foco no campo
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || !last || last.disabled) return;
      const s = last.selectionStart ?? last.value.length, t = last.selectionEnd ?? s;
      last.value = last.value.slice(0, s) + b.textContent + last.value.slice(t);
      last.focus();
      last.setSelectionRange(s + 1, s + 1);
    });
    return bar;
  };

  // Compara respostas digitadas: ignora espaços extras e maiúsculas; aceita ss por ß.
  DS.sameAnswer = function (typed, expected) {
    const norm = (x) => String(x).trim().replace(/\s+/g, " ").toLowerCase();
    const a = norm(typed), b = norm(expected);
    return a === b || a === b.replace(/ß/g, "ss");
  };

  // Escolhe n distratores únicos (sem a resposta certa) e embaralha com ela.
  DS.mcOptions = function (correct, distractors, n = 4) {
    const pool = shuffle([...new Set(distractors)].filter((d) => d !== correct)).slice(0, n - 1);
    return shuffle([correct, ...pool]).map((v) => ({ html: esc(v), label: v, ok: v === correct }));
  };
})();
