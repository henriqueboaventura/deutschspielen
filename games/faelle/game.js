/*
 * Casos — Nominativ, Akkusativ, Dativ (resumo: seções 3, 4, 6, 7, 23).
 * Formato: digitar a forma certa do artigo ou pronome.
 */
(() => {
  "use strict";
  const { esc } = window.DS;

  /* ---------- tabelas ---------- */
  const CASES = { nom: "Nominativ", akk: "Akkusativ", dat: "Dativ" };
  const G_PT = { m: "masculino", f: "feminino", n: "neutro", p: "plural" };
  const DET = {
    def:  { label: "artigo definido", m: ["der", "den", "dem"], f: ["die", "die", "der"], n: ["das", "das", "dem"], p: ["die", "die", "den"] },
    ein:  { label: "artigo indefinido", m: ["ein", "einen", "einem"], f: ["eine", "eine", "einer"], n: ["ein", "ein", "einem"] },
    kein: { label: "kein (negativo)", m: ["kein", "keinen", "keinem"], f: ["keine", "keine", "keiner"], n: ["kein", "kein", "keinem"], p: ["keine", "keine", "keinen"] },
    mein: { label: "possessivo (mein…)", m: ["mein", "meinen", "meinem"], f: ["meine", "meine", "meiner"], n: ["mein", "mein", "meinem"], p: ["meine", "meine", "meinen"] },
  };
  const CI = { nom: 0, akk: 1, dat: 2 };
  const PRON = {
    ich: { pt: "eu", f: ["ich", "mich", "mir"] },
    du: { pt: "você", f: ["du", "dich", "dir"] },
    er: { pt: "ele", f: ["er", "ihn", "ihm"] },
    sie: { pt: "ela", f: ["sie", "sie", "ihr"] },
    wir: { pt: "nós", f: ["wir", "uns", "uns"] },
    ihr: { pt: "vocês", f: ["ihr", "euch", "euch"] },
    sie3: { label: "sie", pt: "eles", f: ["sie", "sie", "ihnen"] },
    Sie: { pt: "o senhor/a senhora", f: ["Sie", "Sie", "Ihnen"] },
  };

  /* ---------- substantivos ---------- */
  // kind: p = pessoa, t = coisa, v = veículo. dat = forma do plural no Dativ.
  const NOUNS = [
    { w: "Mann", g: "m", k: "p", pt: "o homem" }, { w: "Vater", g: "m", k: "p", pt: "o pai" },
    { w: "Bruder", g: "m", k: "p", pt: "o irmão" }, { w: "Lehrer", g: "m", k: "p", pt: "o professor" },
    { w: "Freund", g: "m", k: "p", pt: "o amigo" }, { w: "Arzt", g: "m", k: "p", pt: "o médico" },
    { w: "Frau", g: "f", k: "p", pt: "a mulher" }, { w: "Mutter", g: "f", k: "p", pt: "a mãe" },
    { w: "Schwester", g: "f", k: "p", pt: "a irmã" }, { w: "Lehrerin", g: "f", k: "p", pt: "a professora" },
    { w: "Freundin", g: "f", k: "p", pt: "a amiga" }, { w: "Kind", g: "n", k: "p", pt: "a criança" },
    { w: "Mädchen", g: "n", k: "p", pt: "a menina" }, { w: "Baby", g: "n", k: "p", pt: "o bebê" },
    { w: "Kinder", g: "p", k: "p", dat: "Kindern", pt: "as crianças" },
    { w: "Eltern", g: "p", k: "p", dat: "Eltern", pt: "os pais" },
    { w: "Freunde", g: "p", k: "p", dat: "Freunden", pt: "os amigos" },
    { w: "Hund", g: "m", k: "t", pt: "o cachorro" }, { w: "Tisch", g: "m", k: "t", pt: "a mesa" },
    { w: "Apfel", g: "m", k: "t", pt: "a maçã" }, { w: "Computer", g: "m", k: "t", pt: "o computador" },
    { w: "Kuchen", g: "m", k: "t", pt: "o bolo" }, { w: "Film", g: "m", k: "t", pt: "o filme" },
    { w: "Lampe", g: "f", k: "t", pt: "a luminária" }, { w: "Tasche", g: "f", k: "t", pt: "a bolsa" },
    { w: "Zeitung", g: "f", k: "t", pt: "o jornal" }, { w: "Katze", g: "f", k: "t", pt: "o gato" },
    { w: "Buch", g: "n", k: "t", pt: "o livro" }, { w: "Handy", g: "n", k: "t", pt: "o celular" },
    { w: "Fahrrad", g: "n", k: "t", pt: "a bicicleta" }, { w: "Geschenk", g: "n", k: "t", pt: "o presente" },
    { w: "Bücher", g: "p", k: "t", dat: "Büchern", pt: "os livros" },
    { w: "Bus", g: "m", k: "v", pt: "o ônibus" }, { w: "Zug", g: "m", k: "v", pt: "o trem" },
    { w: "Bahn", g: "f", k: "v", pt: "o trem/metrô" }, { w: "Auto", g: "n", k: "v", pt: "o carro" },
  ];

  /* ---------- frases ----------
   * s: frase com _ no lugar do artigo + substantivo
   * c: caso; k: tipos de substantivo aceitos; why: gatilho do caso
   * dets: artigos permitidos (ex.: bei dem vira beim, então só ein/mein)
   * noP: sem plural; first: lacuna no começo da frase */
  const T = [
    { id: "nom-hier", s: "_ ist hier.", c: "nom", k: "pt", why: "sujeito", trig: "Quem/o que está aqui? → sujeito", plural: "_ sind hier.", first: true },
    { id: "nom-das", s: "Das ist _.", c: "nom", k: "pt", noP: true, why: "sein", trig: "Depois de sein (ser) vem Nominativ" },
    { id: "akk-sehen", s: "Ich sehe _.", c: "akk", k: "pt", why: "sehen", trig: "sehen → objeto direto (Wen? Was?)" },
    { id: "akk-kaufen", s: "Wir kaufen _.", c: "akk", k: "t", dets: ["def", "ein", "kein"], why: "kaufen", trig: "kaufen → objeto direto" },
    { id: "akk-brauchen", s: "Ich brauche _.", c: "akk", k: "tv", why: "brauchen", trig: "brauchen → objeto direto" },
    { id: "akk-haben", s: "Er hat _.", c: "akk", k: "t", why: "haben", trig: "haben → objeto direto" },
    { id: "akk-gibt", s: "Hier gibt es _.", c: "akk", k: "t", dets: ["ein", "kein"], why: "es gibt", trig: "es gibt sempre pede Akkusativ" },
    { id: "akk-besuchen", s: "Morgen besuche ich _.", c: "akk", k: "p", why: "besuchen", trig: "besuchen → objeto direto" },
    { id: "akk-fuer", s: "Das Geschenk ist für _.", c: "akk", k: "p", why: "für", trig: "für é sempre Akkusativ (DOGFU: durch, ohne, gegen, für, um)" },
    { id: "akk-ohne", s: "Ich gehe nicht ohne _.", c: "akk", k: "p", why: "ohne", trig: "ohne é sempre Akkusativ (DOGFU)" },
    { id: "dat-helfen", s: "Ich helfe _.", c: "dat", k: "p", why: "helfen", trig: "helfen é verbo de Dativ (helfen, danken, gefallen, gehören, antworten, schmecken)" },
    { id: "dat-danken", s: "Wir danken _.", c: "dat", k: "p", why: "danken", trig: "danken é verbo de Dativ" },
    { id: "dat-antworten", s: "Er antwortet _ nicht.", c: "dat", k: "p", why: "antworten", trig: "antworten é verbo de Dativ" },
    { id: "dat-gehoert", s: "Das Buch gehört _.", c: "dat", k: "p", why: "gehören", trig: "gehören (pertencer a) é verbo de Dativ" },
    { id: "dat-gefaellt", s: "Der Film gefällt _.", c: "dat", k: "p", why: "gefallen", trig: "gefallen (agradar a) é verbo de Dativ" },
    { id: "dat-mitv", s: "Ich fahre mit _.", c: "dat", k: "v", dets: ["def", "mein"], why: "mit", trig: "mit é sempre Dativ (aus, bei, mit, nach, seit, von, zu)" },
    { id: "dat-mitp", s: "Ich spreche mit _.", c: "dat", k: "p", why: "mit", trig: "mit é sempre Dativ" },
    { id: "dat-bei", s: "Ich wohne bei _.", c: "dat", k: "p", dets: ["ein", "mein"], why: "bei", trig: "bei é sempre Dativ" },
    { id: "dat-geben", s: "Ich gebe _ das Buch.", c: "dat", k: "p", why: "2 objetos", trig: "Dois objetos: a pessoa vai no Dativ (a quem?), a coisa no Akkusativ" },
    { id: "akk-geben", s: "Ich gebe dem Mann _.", c: "akk", k: "t", why: "2 objetos", trig: "Dois objetos: a coisa vai no Akkusativ (o quê?), a pessoa no Dativ" },
  ];

  // Frases com pronome pessoal (seção 4).
  const TP = [
    { id: "p-sehen", s: "Ich sehe _ morgen.", c: "akk", why: "sehen", trig: "sehen → objeto direto → Akkusativ", skip: ["ich", "wir"] },
    { id: "p-kenne", s: "Kennst du _?", c: "akk", why: "kennen", trig: "kennen → objeto direto → Akkusativ", skip: ["du", "ihr"] },
    { id: "p-fuer", s: "Das ist für _.", c: "akk", why: "für", trig: "für → sempre Akkusativ" },
    { id: "p-helfen", s: "Ich helfe _ gern.", c: "dat", why: "helfen", trig: "helfen → Dativ", skip: ["ich", "wir"] },
    { id: "p-danken", s: "Wir danken _.", c: "dat", why: "danken", trig: "danken → Dativ", skip: ["wir"] },
    { id: "p-mit", s: "Kommst du mit _?", c: "dat", why: "mit", trig: "mit → sempre Dativ", skip: ["du"] },
    { id: "p-gehoert", s: "Das Handy gehört _.", c: "dat", why: "gehören", trig: "gehören → Dativ" },
    { id: "p-schmeckt", s: "Die Pizza schmeckt _.", c: "dat", why: "schmecken", trig: "schmecken → Dativ" },
  ];

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- pool ---------- */
  function pool() {
    const items = [];
    for (const t of T) {
      for (const n of NOUNS) {
        if (!t.k.includes(n.k)) continue;
        if (n.g === "p" && t.noP) continue;
        for (const d of Object.keys(DET)) {
          if (!DET[d][n.g]) continue;
          if (t.dets && !t.dets.includes(d)) continue;
          if (t.id === "akk-geben" && d === "def" && n.w === "Buch") continue;
          // Formas que não mudam aparecem só com o artigo definido, para não
          // encher a rodada de respostas iguais à dica.
          const same = DET[d][n.g][CI[t.c]] === DET[d][n.g][0];
          if (same && d !== "def") continue;
          items.push({ kind: "n", t, n, d });
        }
      }
    }
    for (const t of TP) {
      for (const p of Object.keys(PRON)) {
        if (t.skip && t.skip.includes(p)) continue;
        items.push({ kind: "p", t, p });
      }
    }
    return items;
  }

  function solve(it) {
    if (it.kind === "p") return PRON[it.p].f[CI[it.t.c]];
    return DET[it.d][it.n.g][CI[it.t.c]];
  }
  function nounForm(it) {
    return it.n.g === "p" && it.t.c === "dat" ? it.n.dat : it.n.w;
  }
  function hint(it) {
    if (it.kind === "p") return it.p === "sie3" ? "sie · eles" : it.p === "sie" ? "sie · ela" : it.p;
    return DET[it.d][it.n.g][0];
  }
  function sentence(it, filler) {
    const t = it.t;
    let s = it.kind === "n" && it.n.g === "p" && t.plural ? t.plural : t.s;
    const noun = it.kind === "n" ? ` ${esc(nounForm(it))}` : "";
    const [a, b] = s.split("_");
    let html = esc(a) + filler + noun + esc(b);
    return html;
  }
  const answerText = (it) => {
    const a = solve(it);
    return it.t.first ? cap(a) : a;
  };
  function fullSentence(it) {
    const t = it.t;
    const s = it.kind === "n" && it.n.g === "p" && t.plural ? t.plural : t.s;
    const noun = it.kind === "n" ? " " + nounForm(it) : "";
    return s.replace("_", answerText(it) + noun);
  }

  /* ---------- tabelas para a explicação ---------- */
  function detTable(it) {
    const d = DET[it.d];
    const rows = ["m", "f", "n", "p"].filter((g) => d[g]).map((g) => {
      const cells = d[g].map((f, i) => `<td class="${g === it.n.g && i === CI[it.t.c] ? "hl" : ""}">${f}</td>`).join("");
      return `<tr><th>${G_PT[g]}</th>${cells}</tr>`;
    }).join("");
    return `<table class="mini"><tr><th></th><th>Nom.</th><th>Akk.</th><th>Dat.</th></tr>${rows}</table>`;
  }
  function pronTable(it) {
    const keys = ["ich", "du", "er", "sie", "wir", "ihr", "sie3", "Sie"];
    const rows = keys.map((k) => {
      const p = PRON[k];
      return `<tr><th>${p.label || k}</th>${p.f.map((f, i) => `<td class="${k === it.p && i === CI[it.t.c] ? "hl" : ""}">${f}</td>`).join("")}</tr>`;
    }).join("");
    return `<table class="mini"><tr><th></th><th>Nom.</th><th>Akk.</th><th>Dat.</th></tr>${rows}</table>`;
  }

  function changeText(it) {
    if (it.kind === "p") {
      const p = PRON[it.p];
      return `${p.label || it.p} → <b>${p.f[CI[it.t.c]]}</b> no ${CASES[it.t.c]}.`;
    }
    const g = it.n.g, c = it.t.c;
    const base = DET[it.d][g][0], res = DET[it.d][g][CI[c]];
    let rule = "";
    if (c === "nom") rule = "No Nominativ a forma não muda.";
    else if (c === "akk") rule = g === "m" ? "No Akkusativ <b>só o masculino muda</b>: ganha -en." : "No Akkusativ só o masculino muda; feminino, neutro e plural ficam iguais ao Nominativ.";
    else rule = { m: "No Dativ, masculino e neutro terminam em <b>-m</b>.", n: "No Dativ, masculino e neutro terminam em <b>-m</b>.", f: "No Dativ, o feminino termina em <b>-r</b>.", p: "No Dativ plural o artigo termina em <b>-n</b> e o substantivo também ganha -n." }[g];
    return `${rule} ${G_PT[g]}: ${base} → <b>${res}</b>.`;
  }

  const caseColor = { nom: "der", akk: "die", dat: "das" };

  DS.quiz({
    id: "faelle",
    title: "Casos",
    unit: "Frases",
    masteryLabel: "Frases dominadas",
    brandHTML: `<i class="shape shape-der"></i><i class="shape shape-die"></i><i class="shape shape-das"></i>`,
    eyebrow: "Jogo 03 · Nominativ · Akkusativ · Dativ",
    titleHTML: `<span class="art-der">der</span><span class="arrow">→</span><span class="art-die">den</span><span class="arrow">→</span><span class="art-das">dem</span>`,
    lede: "Leia a frase e <b>digite</b> a forma certa do artigo ou pronome que está entre parênteses. Pense: é sujeito, objeto direto ou indireto? Tem verbo ou preposição que pede um caso?",
    legendHTML: `<div><b>Wer?</b><span>Nominativ</span></div><div><b>Wen? Was?</b><span>Akkusativ</span></div><div><b>Wem?</b><span>Dativ</span></div>`,
    speak: (it) => fullSentence(it),
    modes: [
      { v: "mix", label: "Misto", title: "Artigos e pronomes" },
      { v: "art", label: "Artigos", title: "der/ein/kein/mein", filter: (it) => it.kind === "n" },
      { v: "pron", label: "Pronomes", title: "mich, mir, ihn, ihm…", filter: (it) => it.kind === "p" },
      { v: "dat", label: "Só Dativ", title: "O caso que mais confunde", filter: (it) => it.t.c === "dat" },
    ],
    pool,
    key: (it) => it.kind === "p" ? `p:${it.t.id}:${it.p}` : `n:${it.t.id}:${it.n.w}:${it.d}`,
    group: (it) => it.t.id,
    accent: (it) => caseColor[it.t.c],
    question: (it) => `
      <div class="q-tag">${it.kind === "p" ? "Pronome pessoal" : esc(DET[it.d].label)}</div>
      <p class="q-sentence">${sentence(it, ` <span class="blank">?</span><span class="hint-chip">${esc(hint(it))}</span>`)}</p>
      ${it.kind === "n" ? `<p class="q-pt">${esc(it.n.pt)}</p>` : ""}`,
    reveal: (it, res) => `
      <div class="q-tag">${it.kind === "p" ? "Pronome pessoal" : esc(DET[it.d].label)}</div>
      <p class="q-sentence">${sentence(it, ` <span class="ans">${esc(answerText(it))}</span>`)}</p>
      <span class="case-tag">${CASES[it.t.c]} · ${esc(it.t.why)}</span>`,
    mountInput(it, root, submit) {
      root.className = "type-box";
      root.innerHTML = `
        <form class="type-row" autocomplete="off">
          <input class="type-input" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="digite aqui…" aria-label="Resposta" />
          <button class="btn" type="submit">Verificar</button>
        </form>`;
      const input = root.querySelector("input");
      root.appendChild(DS.umlautKeys(root));
      root.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        const v = input.value.trim();
        if (!v) { input.focus(); return; }
        const ok = DS.sameAnswer(v, solve(it));
        input.disabled = true;
        input.classList.add(ok ? "ok" : "bad");
        root.querySelector("button[type=submit]").disabled = true;
        submit({ ok, label: v, btn: input });
      });
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    },
    answer: (it) => answerText(it),
    compact: (it) => `<span><b>${CASES[it.t.c]}</b> — ${esc(it.t.trig)}.</span>`,
    explain: (it) => DS.ruleHTML({
      tag: CASES[it.t.c],
      rel: it.t.why,
      color: caseColor[it.t.c],
      title: esc(it.t.trig),
      text: changeText(it),
      ex: [esc(fullSentence(it))],
    }) + (it.kind === "p" ? pronTable(it) : detTable(it)),
    review: (it) => ({
      head: esc(fullSentence(it)),
      pt: it.kind === "n" ? esc(it.n.pt) : "",
      sub: `${CASES[it.t.c]}: ${esc(it.t.trig)}`,
    }),
    rulesTitle: "Guia dos casos",
    rulesHTML: `
      <div class="rules-grid">
        <div>
          <h3>Quando usar cada caso</h3>
          <p><b>Nominativ</b> (Wer? Was?) — sujeito; também depois de sein, werden, heißen.</p>
          <p><b>Akkusativ</b> (Wen? Was?) — objeto direto. Verbos: haben, sehen, kaufen, brauchen, besuchen, es gibt. Preposições: <b>durch, ohne, gegen, für, um</b> (DOGFU).</p>
          <p><b>Dativ</b> (Wem?) — objeto indireto. Verbos: helfen, danken, gefallen, gehören, antworten, schmecken. Preposições: <b>aus, bei, mit, nach, seit, von, zu</b>.</p>
          <p><b>Dois objetos:</b> pessoa no Dativ, coisa no Akkusativ — Ich gebe <b>dem Mann das Buch</b>.</p>
        </div>
        <div>
          <h3>Artigos</h3>
          <table><tr><th></th><th>Nom.</th><th>Akk.</th><th>Dat.</th></tr>
            <tr><th>masc.</th><td>der / ein</td><td class="hl">den / einen</td><td class="hl">dem / einem</td></tr>
            <tr><th>fem.</th><td>die / eine</td><td>die / eine</td><td class="hl">der / einer</td></tr>
            <tr><th>neutro</th><td>das / ein</td><td>das / ein</td><td class="hl">dem / einem</td></tr>
            <tr><th>plural</th><td>die / –</td><td>die / –</td><td class="hl">den + -n</td></tr>
          </table>
          <p>kein e mein, dein, sein… seguem as terminações de ein (e têm plural: keine, meine → keinen, meinen no Dativ).</p>
        </div>
        <div>
          <h3>Pronomes pessoais</h3>
          <table><tr><th>Nom.</th><th>Akk.</th><th>Dat.</th></tr>
            <tr><td>ich</td><td>mich</td><td>mir</td></tr><tr><td>du</td><td>dich</td><td>dir</td></tr>
            <tr><td>er</td><td>ihn</td><td>ihm</td></tr><tr><td>sie (ela)</td><td>sie</td><td>ihr</td></tr>
            <tr><td>es</td><td>es</td><td>ihm</td></tr><tr><td>wir</td><td>uns</td><td>uns</td></tr>
            <tr><td>ihr</td><td>euch</td><td>euch</td></tr><tr><td>sie (eles)</td><td>sie</td><td>ihnen</td></tr>
            <tr><td>Sie</td><td>Sie</td><td>Ihnen</td></tr>
          </table>
        </div>
        <div>
          <h3>Dicas</h3>
          <p>No <b>Akkusativ</b> só o masculino muda (-en). No <b>Dativ</b> muda tudo: masc./neutro -m, fem. -r, plural -n.</p>
          <p>A última letra do artigo aparece no pronome: de<b>n</b> → ih<b>n</b>, de<b>m</b> → ih<b>m</b>.</p>
          <p>No Dativ plural o substantivo ganha -n: den Kinder<b>n</b> (se já termina em -n ou -s, fica igual).</p>
        </div>
      </div>`,
  });
})();
