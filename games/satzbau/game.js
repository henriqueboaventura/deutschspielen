/*
 * Ordem da frase (resumo: seções 8, 9, 10, 19, 20, 21, 24).
 * Formato: montar a frase tocando nos blocos na ordem certa.
 *
 * Cada frase: o = ordens aceitas (blocos separados por |; a primeira define os
 * blocos), r = regra, pt = tradução, v = índice do bloco do verbo conjugado,
 * end = pontuação.
 */
(() => {
  "use strict";
  const { esc, shuffle } = window.DS;

  const RULES = {
    v2: { t: "Verbo na posição 2", x: "Na frase afirmativa o verbo conjugado fica sempre na <b>2ª posição</b>. A posição 1 pode ser o sujeito ou outra parte (tempo, lugar…)." },
    inv: { t: "Inversão", x: "Qualquer parte pode abrir a frase, mas o verbo continua na <b>posição 2</b> e o sujeito vem logo depois: <b>Morgen fahre ich</b> …" },
    tkml: { t: "Te-Ka-Mo-Lo", x: "Depois do verbo: <b>Te</b>mporal (wann?) → <b>Ka</b>usal (warum?) → <b>Mo</b>dal (wie? mit wem?) → <b>Lo</b>kal (wo? wohin?). Tempo antes do lugar: Ich fahre <b>morgen</b> <b>zur Arbeit</b>." },
    sep: { t: "Verbo separável", x: "O verbo conjugado fica na posição 2 e o <b>prefixo vai para o final</b>: auf|stehen → Ich stehe um 7 Uhr <b>auf</b>." },
    modal: { t: "Verbo modal", x: "O modal (müssen, wollen…) fica na posição 2 e o outro verbo vai <b>no infinitivo para o final</b>. Separável fica junto: Ich muss früh <b>aufstehen</b>." },
    perf: { t: "Perfekt", x: "<b>haben/sein</b> na posição 2 e o <b>Partizip II no final</b>: Ich habe das Buch <b>gelesen</b>." },
    fut: { t: "Futur (werden)", x: "<b>werden</b> conjugado na posição 2 e o <b>infinitivo no final</b>: Ich werde morgen <b>arbeiten</b>." },
    wq: { t: "Pergunta com W", x: "W-Frage: a palavra interrogativa (wo, wann, was…) na posição 1, o <b>verbo na posição 2</b>, depois o sujeito." },
    jn: { t: "Pergunta de sim/não", x: "Pergunta sem W: o <b>verbo vai para a posição 1</b>: <b>Kommst</b> du morgen?" },
    nicht: { t: "nicht", x: "nicht nega o verbo, um adjetivo ou a frase. Normalmente fica <b>depois do objeto e das expressões de tempo</b>, mas antes de adjetivos, lugares e da parte final do verbo." },
    objs: { t: "Dois objetos", x: "Com dois substantivos: <b>Dativ (pessoa) antes do Akkusativ (coisa)</b> — Ich gebe dem Mann das Buch. Com dois pronomes: <b>Akkusativ antes do Dativ</b> — Ich gebe es ihm." },
  };

  const S = [
    // v2 / inversão
    { o: ["ich|wohne|in Berlin", "in Berlin|wohne|ich"], r: "v2", pt: "Eu moro em Berlim." },
    { o: ["meine Schwester|lernt|Deutsch", "Deutsch|lernt|meine Schwester"], r: "v2", pt: "Minha irmã aprende alemão." },
    { o: ["am Wochenende|habe|ich|Zeit", "ich|habe|am Wochenende|Zeit"], r: "inv", pt: "No fim de semana eu tenho tempo." },
    { o: ["heute|kocht|mein Vater", "mein Vater|kocht|heute"], r: "inv", pt: "Hoje meu pai cozinha." },
    { o: ["morgen|fahre|ich|mit dem Bus|zur Arbeit", "ich|fahre|morgen|mit dem Bus|zur Arbeit"], r: "inv", pt: "Amanhã vou de ônibus para o trabalho." },
    { o: ["im Sommer|fahren|wir|ans Meer", "wir|fahren|im Sommer|ans Meer"], r: "inv", pt: "No verão vamos para a praia." },
    { o: ["jeden Morgen|trinke|ich|Kaffee", "ich|trinke|jeden Morgen|Kaffee"], r: "inv", pt: "Toda manhã eu tomo café." },
    { o: ["leider|habe|ich|keine Zeit", "ich|habe|leider|keine Zeit"], r: "inv", pt: "Infelizmente não tenho tempo." },
    { o: ["um 8 Uhr|beginnt|der Kurs", "der Kurs|beginnt|um 8 Uhr"], r: "inv", pt: "O curso começa às 8 horas." },
    // Te-Ka-Mo-Lo
    { o: ["wir|gehen|am Samstag|mit Anna|ins Kino", "am Samstag|gehen|wir|mit Anna|ins Kino"], r: "tkml", pt: "No sábado vamos ao cinema com a Anna." },
    { o: ["ich|lerne|jeden Abend|zu Hause", "jeden Abend|lerne|ich|zu Hause"], r: "tkml", pt: "Estudo toda noite em casa." },
    { o: ["ich|fahre|mit dem Fahrrad|zur Schule", "mit dem Fahrrad|fahre|ich|zur Schule"], r: "tkml", pt: "Vou de bicicleta para a escola." },
    { o: ["er|geht|heute|zu Fuß|nach Hause", "heute|geht|er|zu Fuß|nach Hause"], r: "tkml", pt: "Hoje ele vai a pé para casa." },
    { o: ["sie|fliegt|nächste Woche|nach Brasilien", "nächste Woche|fliegt|sie|nach Brasilien"], r: "tkml", pt: "Ela voa para o Brasil semana que vem." },
    { o: ["wir|essen|heute Abend|im Restaurant", "heute Abend|essen|wir|im Restaurant"], r: "tkml", pt: "Hoje à noite comemos no restaurante." },
    { o: ["ich|treffe|morgen|meine Freunde|im Park", "morgen|treffe|ich|meine Freunde|im Park"], r: "tkml", pt: "Amanhã encontro meus amigos no parque." },
    { o: ["die Kinder|spielen|nach der Schule|im Garten", "nach der Schule|spielen|die Kinder|im Garten"], r: "tkml", pt: "As crianças brincam no jardim depois da escola." },
    // separáveis
    { o: ["ich|stehe|um 7 Uhr|auf", "um 7 Uhr|stehe|ich|auf"], r: "sep", pt: "Eu me levanto às 7 horas." },
    { o: ["ich|rufe|dich|morgen|an", "morgen|rufe|ich|dich|an"], r: "sep", pt: "Amanhã eu te ligo." },
    { o: ["wir|kaufen|heute|ein", "heute|kaufen|wir|ein"], r: "sep", pt: "Hoje fazemos compras." },
    { o: ["er|sieht|am Abend|fern", "am Abend|sieht|er|fern"], r: "sep", pt: "À noite ele vê TV." },
    { o: ["der Zug|kommt|um 10 Uhr|an", "um 10 Uhr|kommt|der Zug|an"], r: "sep", pt: "O trem chega às 10 horas." },
    { o: ["ich|räume|am Samstag|mein Zimmer|auf", "am Samstag|räume|ich|mein Zimmer|auf"], r: "sep", pt: "No sábado arrumo meu quarto." },
    { o: ["kommst|du|mit"], r: "sep", end: "?", pt: "Você vem junto?" },
    { o: ["wann|stehst|du|auf"], r: "sep", end: "?", pt: "Quando você se levanta?" },
    { o: ["sie|schläft|sofort|ein", "sofort|schläft|sie|ein"], r: "sep", pt: "Ela adormece na hora." },
    // modal
    { o: ["ich|muss|heute|arbeiten", "heute|muss|ich|arbeiten"], r: "modal", pt: "Hoje eu preciso trabalhar." },
    { o: ["ich|muss|früh|aufstehen", "früh|muss|ich|aufstehen"], r: "modal", pt: "Preciso levantar cedo." },
    { o: ["wir|müssen|morgen|einkaufen", "morgen|müssen|wir|einkaufen"], r: "modal", pt: "Amanhã precisamos fazer compras." },
    { o: ["du|musst|mehr|Wasser|trinken"], r: "modal", pt: "Você precisa beber mais água." },
    { o: ["er|will|in Deutschland|studieren", "in Deutschland|will|er|studieren"], r: "modal", pt: "Ele quer estudar na Alemanha." },
    { o: ["ich|will|heute Abend|fernsehen", "heute Abend|will|ich|fernsehen"], r: "modal", pt: "Hoje à noite eu quero ver TV." },
    // Perfekt
    { o: ["ich|habe|das Buch|gelesen", "das Buch|habe|ich|gelesen"], r: "perf", pt: "Eu li o livro." },
    { o: ["wir|sind|nach Berlin|gefahren", "nach Berlin|sind|wir|gefahren"], r: "perf", pt: "Fomos para Berlim." },
    { o: ["ich|habe|gestern|Pizza|gegessen", "gestern|habe|ich|Pizza|gegessen"], r: "perf", pt: "Ontem comi pizza." },
    { o: ["er|ist|gestern|mit dem Auto|nach Hause|gefahren", "gestern|ist|er|mit dem Auto|nach Hause|gefahren"], r: "perf", pt: "Ontem ele foi de carro para casa." },
    { o: ["sie|ist|um 8 Uhr|aufgestanden", "um 8 Uhr|ist|sie|aufgestanden"], r: "perf", pt: "Ela se levantou às 8 horas." },
    { o: ["wir|haben|den Film|gesehen", "den Film|haben|wir|gesehen"], r: "perf", pt: "Nós vimos o filme." },
    { o: ["ich|habe|am Wochenende|eingekauft", "am Wochenende|habe|ich|eingekauft"], r: "perf", pt: "No fim de semana fiz compras." },
    { o: ["hast|du|gut|geschlafen"], r: "perf", end: "?", pt: "Você dormiu bem?" },
    { o: ["was|hast|du|gestern|gemacht"], r: "perf", end: "?", pt: "O que você fez ontem?" },
    { o: ["meine Eltern|sind|im Urlaub|nach Italien|geflogen", "im Urlaub|sind|meine Eltern|nach Italien|geflogen"], r: "perf", pt: "Meus pais voaram para a Itália nas férias." },
    // Futur
    { o: ["ich|werde|morgen|arbeiten", "morgen|werde|ich|arbeiten"], r: "fut", pt: "Amanhã vou trabalhar." },
    { o: ["morgen|wird|es|regnen", "es|wird|morgen|regnen"], r: "fut", pt: "Amanhã vai chover." },
    { o: ["wir|werden|nach Berlin|fahren", "nach Berlin|werden|wir|fahren"], r: "fut", pt: "Vamos viajar para Berlim." },
    { o: ["ich|werde|dir|helfen"], r: "fut", pt: "Vou te ajudar." },
    { o: ["wirst|du|mich|anrufen"], r: "fut", end: "?", pt: "Você vai me ligar?" },
    { o: ["ich|werde|früh|aufstehen", "früh|werde|ich|aufstehen"], r: "fut", pt: "Vou levantar cedo." },
    { o: ["nächstes Jahr|werde|ich|nach Deutschland|reisen", "ich|werde|nächstes Jahr|nach Deutschland|reisen"], r: "fut", pt: "Ano que vem vou viajar para a Alemanha." },
    { o: ["du|wirst|das|schaffen"], r: "fut", end: "!", pt: "Você vai conseguir!" },
    // W-Fragen
    { o: ["wo|wohnst|du"], r: "wq", end: "?", pt: "Onde você mora?" },
    { o: ["woher|kommst|du"], r: "wq", end: "?", pt: "De onde você vem?" },
    { o: ["wohin|fährst|du|im Urlaub"], r: "wq", end: "?", pt: "Para onde você vai nas férias?" },
    { o: ["wann|beginnt|der Kurs"], r: "wq", end: "?", pt: "Quando começa o curso?" },
    { o: ["was|machst|du|am Wochenende"], r: "wq", end: "?", pt: "O que você faz no fim de semana?" },
    { o: ["wie|heißt|deine Schwester"], r: "wq", end: "?", pt: "Como se chama sua irmã?" },
    { o: ["warum|lernst|du|Deutsch"], r: "wq", end: "?", pt: "Por que você aprende alemão?" },
    { o: ["wem|gehört|das Buch"], r: "wq", end: "?", pt: "De quem é o livro?" },
    { o: ["wen|besuchst|du|morgen"], r: "wq", end: "?", pt: "Quem você visita amanhã?" },
    // sim/não
    { o: ["hast|du|Zeit"], r: "jn", end: "?", pt: "Você tem tempo?" },
    { o: ["kommst|du|morgen"], r: "jn", end: "?", pt: "Você vem amanhã?" },
    { o: ["sprichst|du|Deutsch"], r: "jn", end: "?", pt: "Você fala alemão?" },
    { o: ["ist|das|dein Hund"], r: "jn", end: "?", pt: "Esse é o seu cachorro?" },
    { o: ["fährst|du|mit dem Zug|nach Hamburg"], r: "jn", end: "?", pt: "Você vai de trem para Hamburgo?" },
    // nicht / kein
    { o: ["ich|bin|nicht|müde"], r: "nicht", pt: "Não estou cansado." },
    { o: ["das|ist|nicht|teuer"], r: "nicht", pt: "Isso não é caro." },
    { o: ["heute|komme|ich|nicht", "ich|komme|heute|nicht"], r: "nicht", pt: "Hoje eu não venho." },
    { o: ["ich|werde|heute|nicht|kommen", "heute|werde|ich|nicht|kommen"], r: "nicht", pt: "Hoje não vou vir." },
    { o: ["er|wohnt|nicht|in Berlin"], r: "nicht", pt: "Ele não mora em Berlim." },
    { o: ["ich|habe|keinen Computer"], r: "nicht", pt: "Não tenho computador.", n: "kein nega substantivos: keinen Computer (Akkusativ masculino)." },
    { o: ["das|ist|kein Problem"], r: "nicht", pt: "Isso não é problema.", n: "kein nega substantivos." },
    // dois objetos
    { o: ["ich|gebe|dem Mann|das Buch", "das Buch|gebe|ich|dem Mann"], r: "objs", pt: "Dou o livro ao homem." },
    { o: ["ich|gebe|es|ihm"], r: "objs", pt: "Eu o dou a ele." },
    { o: ["ich|schenke|meiner Mutter|einen Kuchen"], r: "objs", pt: "Dou um bolo de presente para minha mãe." },
    { o: ["er|zeigt|uns|die Stadt"], r: "objs", pt: "Ele nos mostra a cidade." },
    { o: ["die Lehrerin|erklärt|den Kindern|die Regel"], r: "objs", pt: "A professora explica a regra às crianças." },
  ];

  const ITEMS = S.map((s, i) => ({ ...s, id: i, tiles: s.o[0].split("|"), end: s.end || "." }));

  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const sentence = (parts, end) => parts.map((p, i) => (i === 0 ? cap(p) : p)).join(" ") + end;
  const correct = (it) => sentence(it.tiles, it.end);
  const verbs = (it) => {
    // bloco do verbo conjugado: posição 2 em afirmativas/W-Fragen, 1 em sim/não.
    const idx = it.r === "jn" || (it.end === "?" && !/^(wo|woher|wohin|wann|was|wie|warum|wem|wen)$/.test(it.tiles[0])) ? 0 : 1;
    return it.tiles[idx];
  };

  // Aceita também inversões que não estão listadas: outra parte vai para a
  // posição 1, o verbo fica na 2 e o sujeito vem logo depois; o resto mantém a ordem.
  const NO_FRONT = new Set(["nicht", "es", "ihm", "ihr", "dir", "dich", "mir", "mich", "uns", "euch", "auf", "an", "ein", "fern", "mit"]);
  function isValid(it, got) {
    if (it.o.includes(got.join("|"))) return true;
    const c = it.tiles;
    if (it.end === "?" || c.length < 3) return false;
    const [subj, verb, ...rest] = c;
    if (got[1] !== verb || got[2] !== subj) return false;
    const x = got[0];
    if (NO_FRONT.has(x) || !rest.includes(x)) return false;
    if (["sep", "modal", "perf", "fut"].includes(it.r) && x === c[c.length - 1]) return false;
    const restGot = got.slice(3), restWant = rest.filter((t) => t !== x);
    return restGot.join("|") === restWant.join("|");
  }

  // Estado para atalhos de teclado.
  let cur = null;
  document.addEventListener("keydown", (e) => {
    if (!cur || cur.done || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    if (e.key === "Backspace") { e.preventDefault(); cur.undo(); }
    else if (e.key === "Enter" && cur.full()) { e.preventDefault(); cur.check(); }
    else if (/^[1-9]$/.test(e.key)) { e.preventDefault(); cur.tapPool(Number(e.key) - 1); }
  });

  DS.quiz({
    id: "satzbau",
    title: "Ordem da frase",
    unit: "Frases",
    masteryLabel: "Frases dominadas",
    brandHTML: `<i class="shape shape-die"></i><i class="shape shape-der"></i><i class="shape shape-das"></i>`,
    eyebrow: "Jogo 07 · Satzbau",
    titleHTML: `<span>Ich</span><span class="art-der">fahre</span><span class="soft">morgen</span>`,
    lede: "Toque nos <b>blocos</b> na ordem certa para montar a frase. Toque num bloco da frase para devolvê-lo. O verbo conjugado aparece em azul.",
    legendHTML: `<div><b>pos. 2</b><span>verbo</span></div><div><b>Te-Ka-Mo-Lo</b><span>ordem</span></div><div><b>…final</b><span>prefixo, Partizip, infinitivo</span></div>`,
    speak: (it) => correct(it),
    modes: [
      { v: "mix", label: "Misto" },
      { v: "basic", label: "Posição 2", title: "V2, inversão, perguntas, Te-Ka-Mo-Lo", filter: (it) => ["v2", "inv", "tkml", "wq", "jn", "nicht", "objs"].includes(it.r) },
      { v: "end", label: "Verbo no final", title: "Separáveis, modal, Perfekt, Futur", filter: (it) => ["sep", "modal", "perf", "fut"].includes(it.r) },
    ],
    pool: () => ITEMS,
    key: (it) => `s:${it.o[0]}`,
    question: (it) => `<div class="q-tag">Monte a frase</div><p class="q-pt">${esc(it.pt)}</p>`,
    reveal: (it) => `<div class="q-tag">${esc(RULES[it.r].t)}</div>
      <p class="q-sentence">${it.tiles.map((t, i) => {
        const txt = esc(i === 0 ? cap(t) : t);
        return t === verbs(it) ? `<span class="ans">${txt}</span>` : txt;
      }).join(" ")}${esc(it.end)}</p>
      <p class="q-pt">${esc(it.pt)}</p>`,
    mountInput(it, root, submit) {
      const order = shuffle(it.tiles.map((t, i) => i));
      // Embaralha de novo se ficou igual à resposta.
      if (order.every((v, i) => v === i) && order.length > 1) order.push(order.shift());
      const verb = verbs(it);
      root.className = "builder";
      root.innerHTML = `
        <div class="built" aria-label="Sua frase"></div>
        <div class="tile-pool"></div>
        <div class="builder-actions">
          <button class="btn ghost small" type="button" id="b-undo">↶ Desfazer</button>
          <button class="btn small" type="button" id="b-check" disabled>Verificar <kbd>Enter</kbd></button>
        </div>`;
      const built = root.querySelector(".built");
      const poolEl = root.querySelector(".tile-pool");
      const placed = [];
      const state = { done: false };
      cur = state;
      const render = () => {
        built.innerHTML = placed.map((ti, k) => {
          const t = it.tiles[ti];
          return `<button class="tile placed ${t === verb ? "verb" : ""}" data-k="${k}">${esc(k === 0 ? cap(t) : t)}</button>`;
        }).join("") + (placed.length === it.tiles.length ? `<span class="end-punct">${esc(it.end)}</span>` : "");
        const left = order.filter((ti) => !placed.includes(ti));
        poolEl.innerHTML = left.map((ti) => {
          const t = it.tiles[ti];
          return `<button class="tile ${t === verb ? "verb" : ""}" data-t="${ti}">${esc(t)}</button>`;
        }).join("");
        root.querySelector("#b-check").disabled = !state.full();
      };
      state.full = () => placed.length === it.tiles.length;
      state.tapPool = (n) => {
        const left = order.filter((ti) => !placed.includes(ti));
        if (left[n] === undefined || state.done) return;
        placed.push(left[n]);
        render();
      };
      state.undo = () => { if (!state.done && placed.length) { placed.pop(); render(); } };
      state.check = () => {
        if (state.done || !state.full()) return;
        state.done = true;
        const ok = isValid(it, placed.map((ti) => it.tiles[ti]));
        built.classList.add(ok ? "ok" : "bad");
        root.querySelectorAll("button").forEach((b) => (b.disabled = true));
        submit({ ok, label: ok ? "" : sentence(placed.map((ti) => it.tiles[ti]), it.end), btn: built });
      };
      poolEl.addEventListener("click", (e) => {
        const b = e.target.closest(".tile");
        if (!b || state.done) return;
        placed.push(Number(b.dataset.t));
        render();
      });
      built.addEventListener("click", (e) => {
        const b = e.target.closest(".tile");
        if (!b || state.done) return;
        placed.splice(Number(b.dataset.k), 1);
        render();
      });
      root.querySelector("#b-undo").addEventListener("click", state.undo);
      root.querySelector("#b-check").addEventListener("click", state.check);
      render();
    },
    answer: (it) => correct(it),
    compact: (it) => `<span><b>${esc(RULES[it.r].t)}</b>${it.o.length > 1 ? ` · também vale: ${esc(sentence(it.o[1].split("|"), it.end))}` : ""}</span>`,
    explain: (it) => DS.ruleHTML({
      tag: "Ordem da frase", rel: RULES[it.r].t, color: "der",
      title: esc(RULES[it.r].t), text: RULES[it.r].x,
      ex: it.o.map((o) => esc(sentence(o.split("|"), it.end))),
      note: it.n ? esc(it.n) : it.o.length > 1 ? "As duas ordens acima estão certas: o verbo continua na posição 2." : "",
    }),
    review: (it) => ({ head: esc(correct(it)), pt: esc(it.pt), sub: esc(RULES[it.r].t) }),
    rulesTitle: "Guia da ordem da frase",
    rulesHTML: `
      <div class="rules-grid">
        <div>
          <h3>Verbo na posição 2</h3>
          <p>Ich <b>fahre</b> morgen zur Arbeit. · Morgen <b>fahre</b> ich zur Arbeit.</p>
          <p>Perguntas com W: <b>Wo wohnst</b> du? · Sim/não: o verbo vai para a frente: <b>Kommst</b> du?</p>
        </div>
        <div>
          <h3>Te-Ka-Mo-Lo</h3>
          <table><tr><th>Te</th><th>Ka</th><th>Mo</th><th>Lo</th></tr>
            <tr><td>wann?</td><td>warum?</td><td>wie? mit wem?</td><td>wo? wohin?</td></tr>
            <tr><td>morgen</td><td>wegen…</td><td>mit dem Bus</td><td>zur Arbeit</td></tr></table>
        </div>
        <div>
          <h3>Estrutura em 2 partes</h3>
          <p>Conjugado na posição 2, o resto no final:</p>
          <p>Separável: Ich <b>stehe</b> um 7 Uhr <b>auf</b>.<br>Modal: Ich <b>muss</b> heute <b>arbeiten</b>.<br>Perfekt: Ich <b>habe</b> heute <b>gearbeitet</b>.<br>Futur: Ich <b>werde</b> heute <b>arbeiten</b>.</p>
        </div>
        <div>
          <h3>Objetos</h3>
          <p>Ich gebe <b>dem Mann</b> (Dat.) <b>das Buch</b> (Akk.). · Ich gebe <b>es</b> (Akk.) <b>ihm</b> (Dat.).</p>
          <p><b>nicht</b> nega verbo/adjetivo/frase; <b>kein</b> nega substantivo.</p>
        </div>
      </div>`,
  });
})();
