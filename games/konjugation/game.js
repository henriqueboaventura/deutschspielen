/*
 * Conjugação no presente (resumo: seções 1, 2 e 24).
 * Formato: preencher a tabela do verbo (as 6 pessoas, ou só du e er/sie/es).
 */
(() => {
  "use strict";
  const { esc } = window.DS;

  const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
  const ENDINGS = ["-e", "-st", "-t", "-en", "-t", "-en"];

  const CATS = {
    reg: { t: "Regular", x: "O radical não muda; só a terminação: -e, -st, -t, -en, -t, -en.", color: "der" },
    td: { t: "Radical em -t / -d", x: "Quando o radical termina em -t ou -d, entra um -e- antes de -st e -t para dar para pronunciar: du arbeit<b>e</b>st, er arbeit<b>e</b>t, ihr arbeit<b>e</b>t.", color: "der" },
    sz: { t: "Radical em -s / -ß / -z", x: "Quando o radical termina em -s, -ß ou -z, o du ganha só -t (não -st): du heißt, du tanzt, du reist.", color: "der" },
    ei: { t: "Irregular e → i", x: "A vogal muda <b>só em du e er/sie/es</b>: e → i. ich, wir, ihr e sie ficam normais: ich esse, du <b>i</b>sst, er <b>i</b>sst, ihr esst.", color: "die" },
    eie: { t: "Irregular e → ie", x: "A vogal muda <b>só em du e er/sie/es</b>: e → ie. du s<b>ie</b>hst, er s<b>ie</b>ht, mas ihr seht.", color: "die" },
    aa: { t: "Irregular a → ä", x: "A vogal muda <b>só em du e er/sie/es</b>: a → ä. du f<b>ä</b>hrst, er f<b>ä</b>hrt, mas ihr fahrt.", color: "die" },
    auau: { t: "Irregular au → äu", x: "A vogal muda <b>só em du e er/sie/es</b>: au → äu. du l<b>äu</b>fst, er l<b>äu</b>ft.", color: "die" },
    irr: { t: "Totalmente irregular", x: "Este verbo tem formas próprias: vale decorar a tabela inteira.", color: "das" },
  };

  // f: ich, du, er, wir, ihr, sie. n: nota opcional.
  const VERBS = [
    // totalmente irregulares
    { v: "sein", pt: "ser, estar", c: "irr", f: ["bin", "bist", "ist", "sind", "seid", "sind"] },
    { v: "haben", pt: "ter", c: "irr", f: ["habe", "hast", "hat", "haben", "habt", "haben"], n: "du hast e er hat perdem o b." },
    { v: "werden", pt: "tornar-se; (futuro) ir", c: "irr", f: ["werde", "wirst", "wird", "werden", "werdet", "werden"], n: "du wirst perde o d; er wird não ganha -t." },
    // regulares
    { v: "kommen", pt: "vir", c: "reg", f: ["komme", "kommst", "kommt", "kommen", "kommt", "kommen"] },
    { v: "wohnen", pt: "morar", c: "reg", f: ["wohne", "wohnst", "wohnt", "wohnen", "wohnt", "wohnen"] },
    { v: "lernen", pt: "aprender, estudar", c: "reg", f: ["lerne", "lernst", "lernt", "lernen", "lernt", "lernen"] },
    { v: "spielen", pt: "jogar, brincar", c: "reg", f: ["spiele", "spielst", "spielt", "spielen", "spielt", "spielen"] },
    { v: "machen", pt: "fazer", c: "reg", f: ["mache", "machst", "macht", "machen", "macht", "machen"] },
    { v: "trinken", pt: "beber", c: "reg", f: ["trinke", "trinkst", "trinkt", "trinken", "trinkt", "trinken"] },
    { v: "kaufen", pt: "comprar", c: "reg", f: ["kaufe", "kaufst", "kauft", "kaufen", "kauft", "kaufen"] },
    { v: "hören", pt: "ouvir", c: "reg", f: ["höre", "hörst", "hört", "hören", "hört", "hören"] },
    { v: "gehen", pt: "ir (a pé)", c: "reg", f: ["gehe", "gehst", "geht", "gehen", "geht", "gehen"] },
    { v: "schreiben", pt: "escrever", c: "reg", f: ["schreibe", "schreibst", "schreibt", "schreiben", "schreibt", "schreiben"] },
    { v: "sagen", pt: "dizer", c: "reg", f: ["sage", "sagst", "sagt", "sagen", "sagt", "sagen"] },
    { v: "fragen", pt: "perguntar", c: "reg", f: ["frage", "fragst", "fragt", "fragen", "fragt", "fragen"] },
    { v: "kochen", pt: "cozinhar", c: "reg", f: ["koche", "kochst", "kocht", "kochen", "kocht", "kochen"] },
    { v: "brauchen", pt: "precisar", c: "reg", f: ["brauche", "brauchst", "braucht", "brauchen", "braucht", "brauchen"] },
    { v: "suchen", pt: "procurar", c: "reg", f: ["suche", "suchst", "sucht", "suchen", "sucht", "suchen"] },
    { v: "bleiben", pt: "ficar, permanecer", c: "reg", f: ["bleibe", "bleibst", "bleibt", "bleiben", "bleibt", "bleiben"] },
    { v: "liegen", pt: "estar deitado", c: "reg", f: ["liege", "liegst", "liegt", "liegen", "liegt", "liegen"] },
    { v: "stehen", pt: "estar em pé", c: "reg", f: ["stehe", "stehst", "steht", "stehen", "steht", "stehen"] },
    { v: "singen", pt: "cantar", c: "reg", f: ["singe", "singst", "singt", "singen", "singt", "singen"] },
    { v: "schwimmen", pt: "nadar", c: "reg", f: ["schwimme", "schwimmst", "schwimmt", "schwimmen", "schwimmt", "schwimmen"] },
    { v: "fliegen", pt: "voar", c: "reg", f: ["fliege", "fliegst", "fliegt", "fliegen", "fliegt", "fliegen"] },
    { v: "bringen", pt: "trazer, levar", c: "reg", f: ["bringe", "bringst", "bringt", "bringen", "bringt", "bringen"] },
    { v: "denken", pt: "pensar", c: "reg", f: ["denke", "denkst", "denkt", "denken", "denkt", "denken"] },
    { v: "verstehen", pt: "entender", c: "reg", f: ["verstehe", "verstehst", "versteht", "verstehen", "versteht", "verstehen"] },
    { v: "besuchen", pt: "visitar", c: "reg", f: ["besuche", "besuchst", "besucht", "besuchen", "besucht", "besuchen"] },
    { v: "studieren", pt: "estudar (na faculdade)", c: "reg", f: ["studiere", "studierst", "studiert", "studieren", "studiert", "studieren"] },
    { v: "zeigen", pt: "mostrar", c: "reg", f: ["zeige", "zeigst", "zeigt", "zeigen", "zeigt", "zeigen"] },
    { v: "glauben", pt: "acreditar", c: "reg", f: ["glaube", "glaubst", "glaubt", "glauben", "glaubt", "glauben"] },
    { v: "lieben", pt: "amar", c: "reg", f: ["liebe", "liebst", "liebt", "lieben", "liebt", "lieben"] },
    { v: "leben", pt: "viver", c: "reg", f: ["lebe", "lebst", "lebt", "leben", "lebt", "leben"] },
    { v: "bezahlen", pt: "pagar", c: "reg", f: ["bezahle", "bezahlst", "bezahlt", "bezahlen", "bezahlt", "bezahlen"] },
    { v: "telefonieren", pt: "telefonar", c: "reg", f: ["telefoniere", "telefonierst", "telefoniert", "telefonieren", "telefoniert", "telefonieren"] },
    { v: "schenken", pt: "presentear", c: "reg", f: ["schenke", "schenkst", "schenkt", "schenken", "schenkt", "schenken"] },
    { v: "schmecken", pt: "ter gosto (de)", c: "reg", f: ["schmecke", "schmeckst", "schmeckt", "schmecken", "schmeckt", "schmecken"] },
    { v: "gehören", pt: "pertencer", c: "reg", f: ["gehöre", "gehörst", "gehört", "gehören", "gehört", "gehören"] },
    { v: "danken", pt: "agradecer", c: "reg", f: ["danke", "dankst", "dankt", "danken", "dankt", "danken"] },
    // -t / -d
    { v: "arbeiten", pt: "trabalhar", c: "td", f: ["arbeite", "arbeitest", "arbeitet", "arbeiten", "arbeitet", "arbeiten"] },
    { v: "finden", pt: "achar, encontrar", c: "td", f: ["finde", "findest", "findet", "finden", "findet", "finden"] },
    { v: "warten", pt: "esperar", c: "td", f: ["warte", "wartest", "wartet", "warten", "wartet", "warten"] },
    { v: "antworten", pt: "responder", c: "td", f: ["antworte", "antwortest", "antwortet", "antworten", "antwortet", "antworten"] },
    { v: "kosten", pt: "custar", c: "td", f: ["koste", "kostest", "kostet", "kosten", "kostet", "kosten"] },
    { v: "baden", pt: "tomar banho (de banheira)", c: "td", f: ["bade", "badest", "badet", "baden", "badet", "baden"] },
    { v: "bitten", pt: "pedir", c: "td", f: ["bitte", "bittest", "bittet", "bitten", "bittet", "bitten"] },
    // -s / -ß / -z
    { v: "heißen", pt: "chamar-se", c: "sz", f: ["heiße", "heißt", "heißt", "heißen", "heißt", "heißen"] },
    { v: "tanzen", pt: "dançar", c: "sz", f: ["tanze", "tanzt", "tanzt", "tanzen", "tanzt", "tanzen"] },
    { v: "reisen", pt: "viajar", c: "sz", f: ["reise", "reist", "reist", "reisen", "reist", "reisen"] },
    { v: "sitzen", pt: "estar sentado", c: "sz", f: ["sitze", "sitzt", "sitzt", "sitzen", "sitzt", "sitzen"] },
    { v: "grüßen", pt: "cumprimentar", c: "sz", f: ["grüße", "grüßt", "grüßt", "grüßen", "grüßt", "grüßen"] },
    // e → i
    { v: "essen", pt: "comer", c: "ei", f: ["esse", "isst", "isst", "essen", "esst", "essen"], n: "Radical em -ss: du isst (só -t)." },
    { v: "geben", pt: "dar", c: "ei", f: ["gebe", "gibst", "gibt", "geben", "gebt", "geben"] },
    { v: "sprechen", pt: "falar", c: "ei", f: ["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"] },
    { v: "helfen", pt: "ajudar", c: "ei", f: ["helfe", "hilfst", "hilft", "helfen", "helft", "helfen"] },
    { v: "nehmen", pt: "pegar, tomar", c: "ei", f: ["nehme", "nimmst", "nimmt", "nehmen", "nehmt", "nehmen"], n: "Além do e → i, o h vira mm: du nimmst, er nimmt." },
    { v: "treffen", pt: "encontrar (alguém)", c: "ei", f: ["treffe", "triffst", "trifft", "treffen", "trefft", "treffen"] },
    { v: "vergessen", pt: "esquecer", c: "ei", f: ["vergesse", "vergisst", "vergisst", "vergessen", "vergesst", "vergessen"] },
    // e → ie
    { v: "sehen", pt: "ver", c: "eie", f: ["sehe", "siehst", "sieht", "sehen", "seht", "sehen"] },
    { v: "lesen", pt: "ler", c: "eie", f: ["lese", "liest", "liest", "lesen", "lest", "lesen"], n: "Radical em -s: du liest (só -t)." },
    { v: "fernsehen", pt: "ver TV", c: "eie", f: ["sehe fern", "siehst fern", "sieht fern", "sehen fern", "seht fern", "sehen fern"], n: "Separável: o prefixo fern vai para o final." },
    // a → ä
    { v: "fahren", pt: "ir (de veículo), dirigir", c: "aa", f: ["fahre", "fährst", "fährt", "fahren", "fahrt", "fahren"] },
    { v: "schlafen", pt: "dormir", c: "aa", f: ["schlafe", "schläfst", "schläft", "schlafen", "schlaft", "schlafen"] },
    { v: "tragen", pt: "carregar, vestir", c: "aa", f: ["trage", "trägst", "trägt", "tragen", "tragt", "tragen"] },
    { v: "waschen", pt: "lavar", c: "aa", f: ["wasche", "wäschst", "wäscht", "waschen", "wascht", "waschen"] },
    { v: "fallen", pt: "cair", c: "aa", f: ["falle", "fällst", "fällt", "fallen", "fallt", "fallen"] },
    { v: "gefallen", pt: "agradar", c: "aa", f: ["gefalle", "gefällst", "gefällt", "gefallen", "gefallt", "gefallen"] },
    { v: "halten", pt: "segurar, parar", c: "aa", f: ["halte", "hältst", "hält", "halten", "haltet", "halten"], n: "a → ä e radical em -t: er hält (sem -t extra), mas ihr haltet." },
    // au → äu
    { v: "laufen", pt: "correr", c: "auau", f: ["laufe", "läufst", "läuft", "laufen", "lauft", "laufen"] },
  ];

  const HARD = ["td", "sz", "ei", "eie", "aa", "auau", "irr"];

  function pool() {
    const items = [];
    for (const v of VERBS) {
      items.push({ kind: "full", v });
      if (HARD.includes(v.c)) items.push({ kind: "duer", v });
    }
    return items;
  }
  const asked = (it) => (it.kind === "full" ? [0, 1, 2, 3, 4, 5] : [1, 2]);

  function tableText(v) {
    return PERSONS.map((p, i) => `${p} ${v.f[i]}`).join(" · ");
  }

  function endingTable(it, marks) {
    return `<table class="mini"><tr><th>pessoa</th><th>final</th><th>${esc(it.v.v)}</th></tr>${PERSONS.map((p, i) => {
      const hl = marks && marks[i] === false ? "hl" : "";
      return `<tr><th>${p}</th><td>${ENDINGS[i]}</td><td class="${hl}">${esc(it.v.f[i])}</td></tr>`;
    }).join("")}</table>`;
  }

  DS.quiz({
    id: "konjugation",
    title: "Conjugação",
    unit: "Verbos",
    masteryLabel: "Tabelas dominadas",
    brandHTML: `<i class="shape shape-der"></i><i class="shape shape-der"></i>`,
    eyebrow: "Jogo 05 · Präsens",
    titleHTML: `<span>ich</span><span class="art-der">du</span><span>er</span>`,
    lede: "Aparece um verbo: <b>preencha a tabela</b>. Use Tab para ir de uma pessoa para a outra. No modo <b>du / er</b> só as pessoas em que os irregulares mudam.",
    legendHTML: `<div><b>-e -st -t</b><span>ich du er</span></div><div><b>-en -t -en</b><span>wir ihr sie</span></div><div><b>e→i · a→ä</b><span>só du e er</span></div>`,
    speak: (it) => PERSONS.map((p, i) => `${p.split("/")[0]} ${it.v.f[i]}`).join(", "),
    modes: [
      { v: "full", label: "Tabela inteira", title: "As 6 pessoas", filter: (it) => it.kind === "full" },
      { v: "duer", label: "du / er", title: "Só as pessoas que mudam", filter: (it) => it.kind === "duer" },
      { v: "irr", label: "Irregulares", title: "Tabela inteira, só verbos que mudam", filter: (it) => it.kind === "full" && HARD.includes(it.v.c) },
    ],
    pool,
    key: (it) => `${it.kind}:${it.v.v}`,
    group: (it) => it.v.v,
    accent: (it) => CATS[it.v.c].color,
    question: (it) => `
      <div class="q-tag">${it.kind === "full" ? "Conjugue no presente" : "Conjugue: du e er/sie/es"}</div>
      <p class="q-big">${esc(it.v.v)}</p>
      <p class="q-pt">${esc(it.v.pt)}</p>`,
    reveal: (it) => `
      <div class="q-tag">${esc(CATS[it.v.c].t)}</div>
      <p class="q-big">${esc(it.v.v)}</p>
      <p class="q-pt">${esc(it.v.pt)}</p>`,
    mountInput(it, root, submit) {
      const ask = asked(it);
      root.className = "";
      root.innerHTML = `
        <form class="conj-grid" autocomplete="off">
          ${PERSONS.map((p, i) => `<label for="c${i}">${p}</label><div class="cell">
            ${ask.includes(i)
              ? `<input id="c${i}" data-i="${i}" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" />`
              : `<input class="given" value="${esc(it.v.f[i])}" disabled tabindex="-1" />`}
          </div>`).join("")}
        </form>
        <div class="conj-actions"><span class="slot-keys"></span><button class="btn" type="button" id="conj-check">Verificar <kbd>Enter</kbd></button></div>`;
      const form = root.querySelector("form");
      const inputs = [...form.querySelectorAll("input[data-i]")];
      root.querySelector(".slot-keys").appendChild(DS.umlautKeys(root));
      const check = () => {
        const empty = inputs.find((x) => !x.value.trim());
        if (empty) { empty.focus(); return; }
        const marks = [];
        const wrong = [];
        inputs.forEach((x) => {
          const i = Number(x.dataset.i);
          const ok = DS.sameAnswer(x.value, it.v.f[i]);
          marks[i] = ok;
          x.disabled = true;
          x.classList.add(ok ? "ok" : "bad");
          if (!ok) {
            wrong.push(`${PERSONS[i]} ${x.value.trim()}`);
            x.insertAdjacentHTML("afterend", `<span class="fix">${esc(it.v.f[i])}</span>`);
          }
        });
        root.querySelector("#conj-check").disabled = true;
        it._marks = marks;
        submit({ ok: wrong.length === 0, label: wrong.join(", "), btn: root.querySelector("#conj-check") });
      };
      inputs.forEach((x, k) => x.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (k < inputs.length - 1 && !inputs[k + 1].value.trim()) inputs[k + 1].focus();
        else check();
      }));
      root.querySelector("#conj-check").addEventListener("click", check);
      setTimeout(() => inputs[0].focus({ preventScroll: true }), 50);
    },
    answer: (it) => asked(it).map((i) => `${PERSONS[i]} ${it.v.f[i]}`).join(" · "),
    compact: (it) => `<span><b>${esc(CATS[it.v.c].t)}</b>${it.v.n ? ` · ${esc(it.v.n)}` : ""}</span>`,
    explain: (it) => DS.ruleHTML({
      tag: "Präsens", rel: CATS[it.v.c].t, color: CATS[it.v.c].color,
      title: `${esc(it.v.v)} — ${esc(CATS[it.v.c].t)}`,
      text: CATS[it.v.c].x,
      note: it.v.n ? esc(it.v.n) : "",
    }) + endingTable(it, it._marks),
    review: (it) => ({ head: `<b>${esc(it.v.v)}</b>`, pt: esc(it.v.pt), sub: esc(tableText(it.v)) }),
    rulesTitle: "Guia de conjugação",
    rulesHTML: `
      <div class="rules-grid">
        <div>
          <h3>Terminações</h3>
          <table><tr><th>pessoa</th><th>final</th><th>sein</th><th>haben</th><th>kommen</th><th>arbeiten</th></tr>
            <tr><td>ich</td><td>-e</td><td>bin</td><td>habe</td><td>komme</td><td>arbeite</td></tr>
            <tr><td>du</td><td>-st</td><td>bist</td><td>hast</td><td>kommst</td><td>arbeitest</td></tr>
            <tr><td>er/sie/es</td><td>-t</td><td>ist</td><td>hat</td><td>kommt</td><td>arbeitet</td></tr>
            <tr><td>wir</td><td>-en</td><td>sind</td><td>haben</td><td>kommen</td><td>arbeiten</td></tr>
            <tr><td>ihr</td><td>-t</td><td>seid</td><td>habt</td><td>kommt</td><td>arbeitet</td></tr>
            <tr><td>sie/Sie</td><td>-en</td><td>sind</td><td>haben</td><td>kommen</td><td>arbeiten</td></tr></table>
          <p>Radical em <b>-s, -ß, -z</b>: o du ganha só -t (du heißt). Radical em <b>-t, -d</b>: entra um -e- (du arbeitest).</p>
        </div>
        <div>
          <h3>Irregulares: a vogal muda só em du e er/sie/es</h3>
          <table><tr><th>padrão</th><th>verbo</th><th>du</th><th>er/sie/es</th></tr>
            <tr><td>e → i</td><td>essen, geben, sprechen, helfen, nehmen</td><td>isst, gibst</td><td>isst, gibt</td></tr>
            <tr><td>e → ie</td><td>sehen, lesen</td><td>siehst</td><td>sieht</td></tr>
            <tr><td>a → ä</td><td>fahren, schlafen, tragen</td><td>fährst</td><td>fährt</td></tr>
            <tr><td>au → äu</td><td>laufen</td><td>läufst</td><td>läuft</td></tr></table>
          <p>ich e o plural ficam normais: ich esse, wir essen, ihr esst.</p>
          <p><b>werden:</b> werde, wirst, wird, werden, werdet, werden.</p>
        </div>
      </div>`,
  });
})();
