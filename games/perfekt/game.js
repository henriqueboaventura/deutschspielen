/*
 * Perfekt: haben ou sein + Partizip II (resumo: seções 21 e 22).
 * Formato: dois passos — separar em haben/sein e depois escolher o Partizip.
 */
(() => {
  "use strict";
  const { esc, shuffle } = window.DS;

  const AUX = { haben: ["habe", "hast", "hat", "haben", "habt", "haben"], sein: ["bin", "bist", "ist", "sind", "seid", "sind"] };

  const WHY = {
    act: { t: "haben: a maioria dos verbos", x: "Ações, atividades e estados usam <b>haben</b>: machen, essen, kaufen, schlafen…" },
    obj: { t: "haben: verbo com objeto (Akkusativ)", x: "Com objeto direto o verbo usa <b>haben</b> — até fahren: Ich habe <b>das Auto</b> gefahren." },
    refl: { t: "haben: verbos reflexivos", x: "Verbos com sich usam <b>haben</b>: sich freuen → Ich habe mich gefreut." },
    move: { t: "sein: movimento de A → B", x: "Saiu do lugar? <b>sein</b>: gehen, fahren, kommen, fliegen, reisen, laufen, schwimmen, ankommen…" },
    state: { t: "sein: mudança de estado", x: "Mudou de estado? <b>sein</b>: aufstehen, einschlafen, aufwachen, werden, sterben, wachsen." },
    exc: { t: "sein: exceções para decorar", x: "<b>sein, bleiben e passieren</b> usam sein, mesmo sem movimento." },
  };
  const PP = {
    reg: { t: "Regular: ge-…-t", x: "machen → <b>ge</b>mach<b>t</b>, arbeiten → <b>ge</b>arbeit<b>et</b>." },
    irr: { t: "Irregular: ge-…-en (forma própria)", x: "A vogal pode mudar; vale decorar: sehen → gesehen, trinken → getrunken, gehen → gegangen." },
    sep: { t: "Separável: prefixo + ge + verbo", x: "O ge- entra entre o prefixo e o verbo: ein<b>ge</b>kauft, auf<b>ge</b>standen, an<b>ge</b>rufen." },
    noge: { t: "Sem ge-: -ieren e inseparáveis", x: "Verbos em -ieren (studiert) e com be-, ver-, er-, ent-, emp-, zer-, miss- (besucht, verstanden) não ganham ge-." },
  };

  // s: [sujeito, pessoa 0-5, resto da frase, tradução]. aux, pp, t (tipo), w (motivo), x (erradas)
  const V = [
    // ---- haben ----
    { v: "machen", pt: "fazer", aux: "haben", pp: "gemacht", t: "reg", w: "act", x: ["gemachen", "macht"], s: [["Ich", 0, "meine Hausaufgaben", "Eu fiz minha lição de casa."], ["Was", 1, "am Wochenende", "O que você fez no fim de semana?", "Was ___ du am Wochenende ___?"]] },
    { v: "kaufen", pt: "comprar", aux: "haben", pp: "gekauft", t: "reg", w: "act", x: ["gekaufen", "kauft"], s: [["Wir", 3, "ein neues Auto", "Compramos um carro novo."]] },
    { v: "arbeiten", pt: "trabalhar", aux: "haben", pp: "gearbeitet", t: "reg", w: "act", x: ["gearbeitt", "gearbeiten"], s: [["Ich", 0, "heute viel", "Trabalhei muito hoje."]] },
    { v: "lernen", pt: "aprender", aux: "haben", pp: "gelernt", t: "reg", w: "act", x: ["gelernen", "lernt"], s: [["Sie", 5, "zusammen Deutsch", "Eles estudaram alemão juntos."]] },
    { v: "spielen", pt: "jogar", aux: "haben", pp: "gespielt", t: "reg", w: "act", x: ["gespielen", "spielt"], s: [["Die Kinder", 5, "im Park", "As crianças brincaram no parque."]] },
    { v: "kochen", pt: "cozinhar", aux: "haben", pp: "gekocht", t: "reg", w: "act", x: ["gekochen", "kocht"], s: [["Mein Vater", 2, "Spaghetti", "Meu pai cozinhou espaguete."]] },
    { v: "hören", pt: "ouvir", aux: "haben", pp: "gehört", t: "reg", w: "act", x: ["gehören", "hört"], s: [["Ich", 0, "das Lied schon oft", "Já ouvi essa música muitas vezes."]] },
    { v: "sagen", pt: "dizer", aux: "haben", pp: "gesagt", t: "reg", w: "act", x: ["gesagen", "sagt"], s: [["Er", 2, "nichts", "Ele não disse nada."]] },
    { v: "fragen", pt: "perguntar", aux: "haben", pp: "gefragt", t: "reg", w: "act", x: ["gefragen", "gefrugt"], s: [["Du", 1, "den Lehrer", "Você perguntou ao professor."]] },
    { v: "wohnen", pt: "morar", aux: "haben", pp: "gewohnt", t: "reg", w: "act", x: ["gewohnen", "wohnt"], s: [["Wir", 3, "zwei Jahre in Berlin", "Moramos dois anos em Berlim."]] },
    { v: "tanzen", pt: "dançar", aux: "haben", pp: "getanzt", t: "reg", w: "act", x: ["getanzen", "tanzt"], s: [["Ihr", 4, "die ganze Nacht", "Vocês dançaram a noite toda."]] },
    { v: "warten", pt: "esperar", aux: "haben", pp: "gewartet", t: "reg", w: "act", x: ["gewartt", "gewarten"], s: [["Ich", 0, "eine Stunde auf den Bus", "Esperei uma hora pelo ônibus."]] },
    { v: "sehen", pt: "ver", aux: "haben", pp: "gesehen", t: "irr", w: "obj", x: ["geseht", "gesahen"], s: [["Ich", 0, "den Film", "Eu vi o filme."]] },
    { v: "essen", pt: "comer", aux: "haben", pp: "gegessen", t: "irr", w: "act", x: ["geesst", "geessen"], s: [["Wir", 3, "Pizza", "Comemos pizza."]] },
    { v: "trinken", pt: "beber", aux: "haben", pp: "getrunken", t: "irr", w: "act", x: ["getrinkt", "getrinken"], s: [["Er", 2, "zu viel Kaffee", "Ele bebeu café demais."]] },
    { v: "lesen", pt: "ler", aux: "haben", pp: "gelesen", t: "irr", w: "obj", x: ["gelest", "gelasen"], s: [["Sie", 2, "ein Buch", "Ela leu um livro.", null, "Sie (ela)"]] },
    { v: "schlafen", pt: "dormir", aux: "haben", pp: "geschlafen", t: "irr", w: "act", x: ["geschlaft", "geschliefen"], s: [["Ich", 0, "gut", "Dormi bem."]] },
    { v: "schreiben", pt: "escrever", aux: "haben", pp: "geschrieben", t: "irr", w: "act", x: ["geschreibt", "geschreiben"], s: [["Anna", 2, "eine E-Mail", "Anna escreveu um e-mail."]] },
    { v: "sprechen", pt: "falar", aux: "haben", pp: "gesprochen", t: "irr", w: "act", x: ["gesprecht", "gesprechen"], s: [["Wir", 3, "mit dem Chef", "Falamos com o chefe."]] },
    { v: "nehmen", pt: "pegar", aux: "haben", pp: "genommen", t: "irr", w: "obj", x: ["genehmt", "genehmen"], s: [["Du", 1, "mein Handy", "Você pegou meu celular."]] },
    { v: "finden", pt: "encontrar", aux: "haben", pp: "gefunden", t: "irr", w: "obj", x: ["gefindet", "gefinden"], s: [["Ich", 0, "den Schlüssel", "Encontrei a chave."]] },
    { v: "helfen", pt: "ajudar", aux: "haben", pp: "geholfen", t: "irr", w: "act", x: ["gehelft", "gehelfen"], s: [["Er", 2, "mir", "Ele me ajudou."]] },
    { v: "geben", pt: "dar", aux: "haben", pp: "gegeben", t: "irr", w: "obj", x: ["gegebt", "gegiben"], s: [["Ich", 0, "dem Mann das Buch", "Dei o livro ao homem."]] },
    { v: "treffen", pt: "encontrar alguém", aux: "haben", pp: "getroffen", t: "irr", w: "obj", x: ["getrefft", "getreffen"], s: [["Wir", 3, "Anna im Café", "Encontramos a Anna no café."]] },
    { v: "bringen", pt: "trazer", aux: "haben", pp: "gebracht", t: "irr", w: "obj", x: ["gebringt", "gebrungen"], s: [["Ihr", 4, "Kuchen", "Vocês trouxeram bolo."]] },
    { v: "denken", pt: "pensar", aux: "haben", pp: "gedacht", t: "irr", w: "act", x: ["gedenkt", "gedunken"], s: [["Ich", 0, "an dich", "Pensei em você."]] },
    { v: "singen", pt: "cantar", aux: "haben", pp: "gesungen", t: "irr", w: "act", x: ["gesingt", "gesingen"], s: [["Die Kinder", 5, "ein Lied", "As crianças cantaram uma música."]] },
    { v: "einkaufen", pt: "fazer compras", aux: "haben", pp: "eingekauft", t: "sep", w: "act", x: ["geeinkauft", "eingekaufen"], s: [["Wir", 3, "im Supermarkt", "Fizemos compras no supermercado."]] },
    { v: "anrufen", pt: "telefonar", aux: "haben", pp: "angerufen", t: "sep", w: "obj", x: ["geanrufen", "angeruft"], s: [["Ich", 0, "dich gestern", "Liguei para você ontem."]] },
    { v: "fernsehen", pt: "ver TV", aux: "haben", pp: "ferngesehen", t: "sep", w: "act", x: ["gefernsehen", "ferngeseht"], s: [["Er", 2, "den ganzen Abend", "Ele viu TV a noite inteira."]] },
    { v: "aufräumen", pt: "arrumar", aux: "haben", pp: "aufgeräumt", t: "sep", w: "obj", x: ["geaufräumt", "aufräumt"], s: [["Du", 1, "dein Zimmer", "Você arrumou seu quarto."]] },
    { v: "studieren", pt: "estudar (faculdade)", aux: "haben", pp: "studiert", t: "noge", w: "act", x: ["gestudiert", "studierten"], s: [["Sie", 2, "in München", "Ela estudou em Munique.", null, "Sie (ela)"]] },
    { v: "telefonieren", pt: "telefonar", aux: "haben", pp: "telefoniert", t: "noge", w: "act", x: ["getelefoniert", "telefonierte"], s: [["Wir", 3, "lange", "Falamos muito tempo ao telefone."]] },
    { v: "verstehen", pt: "entender", aux: "haben", pp: "verstanden", t: "noge", w: "obj", x: ["geverstanden", "verstandet"], s: [["Ich", 0, "die Frage nicht", "Não entendi a pergunta."]] },
    { v: "besuchen", pt: "visitar", aux: "haben", pp: "besucht", t: "noge", w: "obj", x: ["gebesucht", "besuchtet"], s: [["Wir", 3, "unsere Oma", "Visitamos nossa avó."]] },
    { v: "bekommen", pt: "receber", aux: "haben", pp: "bekommen", t: "noge", w: "obj", x: ["gebekommen", "bekommt"], s: [["Er", 2, "Post", "Ele recebeu correspondência."]] },
    { v: "bezahlen", pt: "pagar", aux: "haben", pp: "bezahlt", t: "noge", w: "obj", x: ["gebezahlt", "bezahlet"], s: [["Ich", 0, "die Rechnung", "Paguei a conta."]] },
    { v: "vergessen", pt: "esquecer", aux: "haben", pp: "vergessen", t: "noge", w: "obj", x: ["gevergessen", "vergesst"], s: [["Du", 1, "den Termin", "Você esqueceu o compromisso."]] },
    { v: "erklären", pt: "explicar", aux: "haben", pp: "erklärt", t: "noge", w: "obj", x: ["geerklärt", "erklärten"], s: [["Die Lehrerin", 2, "die Regel", "A professora explicou a regra."]] },
    { v: "sich freuen", pt: "alegrar-se", aux: "haben", pp: "gefreut", t: "reg", w: "refl", x: ["gefreuen", "freut"], s: [["Ich", 0, "mich sehr", "Fiquei muito contente."]] },
    { v: "fahren", pt: "dirigir (algo)", aux: "haben", pp: "gefahren", t: "irr", w: "obj", x: ["gefahrt", "gefuhren"], s: [["Ich", 0, "das Auto von meinem Vater", "Dirigi o carro do meu pai."]], n: "Sem objeto, fahren usa sein (Ich bin nach Berlin gefahren). Com objeto, haben." },
    // ---- sein ----
    { v: "gehen", pt: "ir", aux: "sein", pp: "gegangen", t: "irr", w: "move", x: ["gegeht", "gegehen"], s: [["Ich", 0, "gestern ins Kino", "Ontem fui ao cinema."], ["Wir", 3, "nach Hause", "Fomos para casa."]] },
    { v: "fahren", pt: "ir (de veículo)", aux: "sein", pp: "gefahren", t: "irr", w: "move", x: ["gefahrt", "gefuhren"], s: [["Wir", 3, "nach Berlin", "Fomos para Berlim."]], k: "fahren-sein" },
    { v: "kommen", pt: "vir, chegar", aux: "sein", pp: "gekommen", t: "irr", w: "move", x: ["gekommt", "gekamen"], s: [["Er", 2, "zu spät", "Ele chegou atrasado."]] },
    { v: "fliegen", pt: "voar", aux: "sein", pp: "geflogen", t: "irr", w: "move", x: ["gefliegt", "gefliegen"], s: [["Ihr", 4, "nach Brasilien", "Vocês voaram para o Brasil."]] },
    { v: "reisen", pt: "viajar", aux: "sein", pp: "gereist", t: "reg", w: "move", x: ["gereisen", "gereisst"], s: [["Sie", 5, "durch Europa", "Eles viajaram pela Europa."]] },
    { v: "laufen", pt: "correr", aux: "sein", pp: "gelaufen", t: "irr", w: "move", x: ["gelauft", "geliefen"], s: [["Ich", 0, "zehn Kilometer", "Corri dez quilômetros."]] },
    { v: "schwimmen", pt: "nadar", aux: "sein", pp: "geschwommen", t: "irr", w: "move", x: ["geschwimmt", "geschwimmen"], s: [["Wir", 3, "im See", "Nadamos no lago."]] },
    { v: "wandern", pt: "fazer trilha", aux: "sein", pp: "gewandert", t: "reg", w: "move", x: ["gewanderen", "gewandern"], s: [["Wir", 3, "in den Bergen", "Fizemos trilha nas montanhas."]] },
    { v: "steigen", pt: "subir", aux: "sein", pp: "gestiegen", t: "irr", w: "move", x: ["gesteigt", "gesteigen"], s: [["Er", 2, "auf den Berg", "Ele subiu a montanha."]] },
    { v: "fallen", pt: "cair", aux: "sein", pp: "gefallen", t: "irr", w: "move", x: ["gefallt", "gefielen"], s: [["Das Glas", 2, "auf den Boden", "O copo caiu no chão."]] },
    { v: "ankommen", pt: "chegar", aux: "sein", pp: "angekommen", t: "sep", w: "move", x: ["geankommen", "angekommt"], s: [["Der Zug", 2, "pünktlich", "O trem chegou pontualmente."]] },
    { v: "zurückkommen", pt: "voltar", aux: "sein", pp: "zurückgekommen", t: "sep", w: "move", x: ["gezurückkommen", "zurückgekommt"], s: [["Wann", 1, "", "Quando você voltou?", "Wann ___ du ___?"]] },
    { v: "umziehen", pt: "mudar de casa", aux: "sein", pp: "umgezogen", t: "sep", w: "move", x: ["geumziehen", "umgeziehen"], s: [["Wir", 3, "letztes Jahr", "Nos mudamos no ano passado."]] },
    { v: "aufstehen", pt: "levantar-se", aux: "sein", pp: "aufgestanden", t: "sep", w: "state", x: ["geaufstanden", "aufgesteht"], s: [["Ich", 0, "um 6 Uhr", "Levantei às 6 horas."]] },
    { v: "einschlafen", pt: "adormecer", aux: "sein", pp: "eingeschlafen", t: "sep", w: "state", x: ["geeinschlafen", "eingeschlaft"], s: [["Das Baby", 2, "sofort", "O bebê dormiu na hora."]] },
    { v: "aufwachen", pt: "acordar", aux: "sein", pp: "aufgewacht", t: "sep", w: "state", x: ["geaufwacht", "aufgewachen"], s: [["Du", 1, "sehr früh", "Você acordou muito cedo."]] },
    { v: "werden", pt: "tornar-se", aux: "sein", pp: "geworden", t: "irr", w: "state", x: ["gewordet", "gewerden"], s: [["Sie", 2, "Ärztin", "Ela virou médica.", null, "Sie (ela)"]] },
    { v: "sterben", pt: "morrer", aux: "sein", pp: "gestorben", t: "irr", w: "state", x: ["gestirbt", "gesterben"], s: [["Die Pflanze", 2, "leider", "Infelizmente a planta morreu."]] },
    { v: "wachsen", pt: "crescer", aux: "sein", pp: "gewachsen", t: "irr", w: "state", x: ["gewachst", "gewuchsen"], s: [["Das Kind", 2, "schnell", "A criança cresceu rápido."]] },
    { v: "bleiben", pt: "ficar", aux: "sein", pp: "geblieben", t: "irr", w: "exc", x: ["gebleibt", "gebleiben"], s: [["Ich", 0, "zu Hause", "Fiquei em casa."]] },
    { v: "sein", pt: "ser, estar", aux: "sein", pp: "gewesen", t: "irr", w: "exc", x: ["geseint", "gewest"], s: [["Wir", 3, "im Urlaub", "Estivemos de férias."]] },
    { v: "passieren", pt: "acontecer", aux: "sein", pp: "passiert", t: "noge", w: "exc", x: ["gepassiert", "passieren"], s: [["Was", 2, "", "O que aconteceu?", "Was ___ ___?"]] },
  ];

  function pool() {
    const out = [];
    V.forEach((v) => v.s.forEach((s, i) => out.push({ v, s, i })));
    return out;
  }
  const auxForm = (it) => AUX[it.v.aux][it.s[1]];
  // Monta a frase: "Sujeito AUX resto PP." (ou o modelo próprio, para perguntas).
  function build(it, aux, pp) {
    const [subj, , rest, , tpl] = it.s;
    if (tpl) {
      let k = 0;
      return tpl.replace(/___/g, () => (k++ === 0 ? aux : pp));
    }
    return `${subj} ${aux} ${rest ? rest + " " : ""}${pp}.`;
  }
  const full = (it) => build(it, auxForm(it), it.v.pp);

  // Estado do item atual para as teclas de atalho.
  let cur = null;
  document.addEventListener("keydown", (e) => {
    if (!cur || cur.done || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    const k = e.key.toLowerCase();
    if (cur.step === 1 && (k === "h" || k === "arrowleft" || k === "1")) { e.preventDefault(); cur.pickAux("haben"); }
    else if (cur.step === 1 && (k === "s" || k === "arrowright" || k === "2")) { e.preventDefault(); cur.pickAux("sein"); }
    else if (cur.step === 2 && /^[1-3]$/.test(k)) { e.preventDefault(); cur.pickPP(Number(k) - 1); }
  });

  DS.quiz({
    id: "perfekt",
    title: "Perfekt",
    unit: "Frases",
    masteryLabel: "Frases dominadas",
    brandHTML: `<i class="shape shape-der"></i><i class="shape shape-das"></i>`,
    eyebrow: "Jogo 06 · Passado falado",
    titleHTML: `<span class="art-der">haben</span><span class="arrow">ou</span><span class="art-die">sein</span>`,
    lede: "Dois passos: primeiro <b>separe</b> o verbo em <b>haben</b> ou <b>sein</b>. Depois escolha o <b>Partizip II</b> certo. Só conta ponto se os dois estiverem certos.",
    legendHTML: `<div><b>haben</b><span>maioria · com objeto</span></div><div><b>sein</b><span>movimento · mudança</span></div><div><b>ge-…-t / ge-…-en</b><span>Partizip II</span></div>`,
    speak: (it) => full(it),
    modes: [
      { v: "mix", label: "Misto" },
      { v: "sein", label: "Só sein × haben", title: "Verbos de movimento e exceções", filter: (it) => it.v.aux === "sein" || it.v.w === "obj" },
      { v: "pp", label: "Partizip difícil", title: "Separáveis, sem ge- e irregulares", filter: (it) => it.v.t !== "reg" },
    ],
    pool,
    key: (it) => `${it.v.v}:${it.v.aux}:${it.i}`,
    group: (it) => it.v.v,
    accent: (it) => null,
    question: (it) => {
      const blank = `<span class="blank">?</span>`;
      return `<div class="q-tag">Perfekt de <b>${esc(it.v.v)}</b> · ${esc(it.v.pt)}</div>
        <p class="q-sentence">${esc(build(it, "\u0000", "\u0001")).replace("\u0000", blank).replace("\u0001", blank)}</p>
        <p class="q-pt">${esc(it.s[3])}</p>`;
    },
    reveal: (it) => `<div class="q-tag">Perfekt de <b>${esc(it.v.v)}</b> · ${esc(it.v.pt)}</div>
        <p class="q-sentence">${esc(build(it, "\u0000", "\u0001")).replace("\u0000", `<span class="ans">${esc(auxForm(it))}</span>`).replace("\u0001", `<span class="ans">${esc(it.v.pp)}</span>`)}</p>
        <p class="q-pt">${esc(it.s[3])}</p>`,
    mountInput(it, root, submit) {
      const pps = shuffle([it.v.pp, ...it.v.x]);
      root.className = "steps";
      root.innerHTML = `
        <div class="step1">
          <div class="step-label"><span class="n">1</span> Auxiliar</div>
          <div class="bins">
            <button class="bin" data-a="haben">haben<small>${AUX.haben[it.s[1]]}</small><kbd>H</kbd></button>
            <button class="bin" data-a="sein">sein<small>${AUX.sein[it.s[1]]}</small><kbd>S</kbd></button>
          </div>
        </div>
        <div class="step2" aria-disabled="true">
          <div class="step-label"><span class="n">2</span> Partizip II</div>
          <div class="choices quiz-choices cols-3">
            ${pps.map((p, i) => `<button class="choice" data-i="${i}"><span class="lbl">${esc(p)}</span><kbd>${i + 1}</kbd></button>`).join("")}
          </div>
        </div>`;
      const state = { step: 1, aux: null, done: false };
      cur = state;
      const bins = [...root.querySelectorAll(".bin")];
      const step2 = root.querySelector(".step2");
      const ppBtns = [...root.querySelectorAll(".step2 .choice")];
      state.pickAux = (a) => {
        if (state.step !== 1) return;
        state.aux = a;
        state.step = 2;
        bins.forEach((b) => { b.disabled = true; b.classList.toggle("picked", b.dataset.a === a); });
        step2.setAttribute("aria-disabled", "false");
      };
      state.pickPP = (i) => {
        if (state.step !== 2 || state.done) return;
        state.done = true;
        const pp = pps[i];
        const auxOk = state.aux === it.v.aux, ppOk = pp === it.v.pp;
        bins.forEach((b) => {
          b.classList.remove("picked");
          if (b.dataset.a === it.v.aux) b.classList.add("is-right");
          else if (b.dataset.a === state.aux) b.classList.add("is-wrong");
        });
        ppBtns.forEach((b, j) => {
          b.disabled = true;
          if (pps[j] === it.v.pp) b.classList.add("is-right");
          else if (j === i) b.classList.add("is-wrong");
          else b.classList.add("is-dim");
        });
        it._res = { auxOk, ppOk };
        const label = build(it, AUX[state.aux][it.s[1]], pp);
        submit({ ok: auxOk && ppOk, label: auxOk && ppOk ? "" : label, btn: ppBtns.find((_, j) => pps[j] === it.v.pp) });
      };
      bins.forEach((b) => b.addEventListener("click", () => state.pickAux(b.dataset.a)));
      ppBtns.forEach((b) => b.addEventListener("click", () => state.pickPP(Number(b.dataset.i))));
    },
    answer: (it) => full(it),
    compact: (it) => `<span><b>${esc(WHY[it.v.w].t)}</b> · ${esc(PP[it.v.t].t)}</span>`,
    explain: (it) => {
      const r = it._res || { auxOk: true, ppOk: true };
      const parts = [];
      parts.push(DS.ruleHTML({
        tag: "Auxiliar", rel: r.auxOk ? "você acertou" : "você errou aqui",
        color: it.v.aux === "sein" ? "die" : "der",
        title: esc(WHY[it.v.w].t), text: WHY[it.v.w].x,
        note: it.v.n ? esc(it.v.n) : "",
      }));
      parts.push(DS.ruleHTML({
        tag: "Partizip II", rel: r.ppOk ? "você acertou" : "você errou aqui",
        color: "das",
        title: `${esc(it.v.v)} → ${esc(it.v.pp)}`, text: `<b>${esc(PP[it.v.t].t)}.</b> ${PP[it.v.t].x}`,
      }));
      return parts.join("");
    },
    review: (it) => ({ head: esc(full(it)), pt: esc(it.s[3]), sub: `${esc(WHY[it.v.w].t)} · ${esc(PP[it.v.t].t)}` }),
    rulesTitle: "Guia do Perfekt",
    rulesHTML: `
      <p><b>Estrutura:</b> sujeito + <b>haben/sein</b> (conjugado, posição 2) + … + <b>Partizip II</b> (no final). Ich habe das Buch gelesen.</p>
      <div class="rules-grid">
        <div>
          <h3>HABEN — a maioria dos verbos</h3>
          <p>Ações, atividades, estados: machen, essen, kaufen, schlafen.</p>
          <p>Com objeto (Akk.): Ich habe den Film gesehen. Até fahren: Ich habe <b>das Auto</b> gefahren.</p>
          <p>Reflexivos: Ich habe mich gefreut.</p>
        </div>
        <div>
          <h3>SEIN — movimento e mudança</h3>
          <p><b>Movimento A → B:</b> gehen, fahren, kommen, fliegen, reisen, laufen, schwimmen, steigen, ankommen.</p>
          <p><b>Mudança de estado:</b> aufstehen, einschlafen, aufwachen, werden, sterben, wachsen.</p>
          <p><b>Exceções:</b> sein, bleiben, passieren.</p>
        </div>
        <div>
          <h3>Partizip II</h3>
          <table><tr><th>tipo</th><th>exemplo</th></tr>
            <tr><td>regular ge-…-t</td><td>machen → gemacht, arbeiten → gearbeitet</td></tr>
            <tr><td>irregular ge-…-en</td><td>sehen → gesehen, trinken → getrunken</td></tr>
            <tr><td>separável</td><td>einkaufen → eingekauft, aufstehen → aufgestanden</td></tr>
            <tr><td>sem ge-</td><td>studieren → studiert, verstehen → verstanden</td></tr></table>
        </div>
        <div>
          <h3>Dica</h3>
          <p>Saiu do lugar ou mudou de estado? → <b>sein</b>. Senão → <b>haben</b>.</p>
        </div>
      </div>`,
  });
})();
