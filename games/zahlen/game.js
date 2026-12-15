/*
 * Números — Zahlen.
 * Três modos:
 *   ouvir    — ouve o número e digita os algarismos
 *   ler      — vê o número por extenso e escolhe os algarismos (pegadinha 47 ↔ 74)
 *   escrever — vê os algarismos e escreve por extenso
 * Faixas: 0–20, 21–99, 100+, anos e preços em euro.
 */
(() => {
  "use strict";
  const DS = window.DS;
  const { esc, shuffle, speak } = DS;

  /* ---------- números por extenso ---------- */
  const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf",
    "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const TENS = ["", "zehn", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];

  // 1–99. Partes separadas para poder colorir e quebrar a linha nos lugares certos.
  function parts99(n) {
    if (n < 20) return [{ t: ONES[n], k: n < 13 ? "one" : "teen" }];
    const u = n % 10, t = Math.floor(n / 10);
    if (!u) return [{ t: TENS[t], k: "ten" }];
    return [{ t: u === 1 ? "ein" : ONES[u], k: "unit" }, { t: "und", k: "und" }, { t: TENS[t], k: "ten" }];
  }
  function parts999(n) {
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push({ t: (h === 1 ? "" : ONES[h]) + "hundert", k: "big" });
    if (r) out.push(...parts99(r));
    return out;
  }
  function partsInt(n) {
    if (n === 0) return [{ t: "null", k: "one" }];
    if (n < 1000) return parts999(n);
    const th = Math.floor(n / 1000), r = n % 1000;
    const head = th === 1 ? [] : parts999(th);
    const last = head[head.length - 1];
    if (last && last.t === "eins") last.t = "ein"; // 21.000 → einundzwanzigtausend
    const out = [...head, { t: "tausend", k: "big" }];
    if (r) out.push(...parts999(r));
    return out;
  }
  function partsYear(y) {
    if (y >= 1100 && y < 2000) {
      const c = Math.floor(y / 100), r = y % 100;
      return [...parts99(c), { t: "hundert", k: "big" }, ...(r ? parts99(r) : [])];
    }
    return partsInt(y);
  }
  const join = (ps) => ps.map((p) => p.t).join("");

  /* ---------- itens ---------- */
  const fmtInt = (n) => (n >= 1000 ? n.toLocaleString("de-DE") : String(n));
  const fmtPrice = (c) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")} €`;

  function priceWords(c) {
    const e = Math.floor(c / 100), ct = c % 100;
    const euro = e === 1 ? "ein" : join(partsInt(e));
    if (!e) return { say: `${join(parts99(ct))} Cent`, alts: [`${join(parts99(ct))} Cent`] };
    if (!ct) return { say: `${euro} Euro`, alts: [`${euro} Euro`] };
    const cw = join(parts99(ct));
    return {
      say: `${euro} Euro ${cw}`,
      alts: [`${euro} Euro ${cw}`, `${euro} Euro ${cw} Cent`, `${euro} Euro und ${cw} Cent`, `${euro} ${cw}`],
    };
  }

  // Tudo que um item precisa: algarismos, palavra, partes coloridas, respostas aceitas.
  function describe(it) {
    if (it.kind === "price") {
      const w = priceWords(it.n);
      return { digits: fmtPrice(it.n), words: w.say, parts: null, alts: w.alts };
    }
    const ps = it.kind === "year" ? partsYear(it.n) : partsInt(it.n);
    const words = join(ps);
    const alts = new Set([words]);
    if (it.kind !== "year") {
      // "hundert" e "tausend" no começo aceitam o "ein" opcional: einhundert, eintausend.
      const a = words.replace(/^hundert/, "einhundert").replace(/^tausend/, "eintausend");
      const b = words.replace(/tausendhundert/, "tausendeinhundert");
      [a, b, a.replace(/tausendhundert/, "tausendeinhundert")].forEach((x) => alts.add(x));
    }
    return { digits: it.kind === "year" ? String(it.n) : fmtInt(it.n), words, parts: ps, alts: [...alts] };
  }

  const R20 = Array.from({ length: 21 }, (_, i) => i);
  const R99 = Array.from({ length: 79 }, (_, i) => i + 21);
  const R100 = [
    ...Array.from({ length: 9 }, (_, i) => (i + 1) * 100),
    ...Array.from({ length: 9 }, (_, i) => (i + 1) * 1000),
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((h) => [1, 7, 11, 16, 21, 38, 47, 74, 99].map((r) => h * 100 + r)),
    1001, 1010, 1100, 1250, 1234, 1999, 2345, 2500, 3080, 3333, 4096, 4711, 5432, 5600, 6061, 6789,
    7070, 7531, 8016, 8888, 9012, 9999,
  ];
  const YEARS = [1492, 1517, 1789, 1800, 1848, 1871, 1900, 1914, 1918, 1939, 1945, 1949, 1955, 1961, 1964,
    1969, 1971, 1977, 1983, 1985, 1987, 1989, 1990, 1991, 1994, 1996, 1998, 1999, 2000, 2001, 2002, 2005,
    2008, 2010, 2012, 2014, 2016, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2030];
  const PRICES = [50, 99, 100, 120, 150, 199, 200, 220, 250, 280, 330, 349, 350, 395, 450, 499, 520, 650, 699,
    750, 875, 899, 950, 995, 1000, 1100, 1250, 1299, 1480, 1590, 1730, 1999, 2000, 2150, 2450, 2990, 3500,
    4999, 7450, 8990];
  const MODES = ["listen", "read", "write"];

  function pool() {
    const out = [];
    const add = (kind, nums) => nums.forEach((n) => MODES.forEach((mode) => out.push({ kind, n, mode })));
    add("int", R20); add("int", R99); add("int", R100); add("year", YEARS); add("price", PRICES);
    return out;
  }

  /* ---------- regras ---------- */
  const RULES = {
    base: { t: "0 a 12: palavras próprias", c: "der",
      x: "De 0 a 12 cada número tem nome próprio: null, eins, zwei … elf, zwölf. Sozinho ou no fim é <b>eins</b>; antes de outra palavra vira <b>ein</b> (einundzwanzig, ein Euro)." },
    teen: { t: "13–19: unidade + zehn", c: "der",
      x: "De 13 a 19 é a unidade + <b>zehn</b>: dreizehn, vierzehn, achtzehn. Atenção: <b>sechzehn</b> (perde o s) e <b>siebzehn</b> (perde o en)." },
    ten: { t: "Dezenas: -zig", c: "die",
      x: "As dezenas terminam em <b>-zig</b>: zwanzig, vierzig, fünfzig. Exceção: <b>dreißig</b> (com ß). E de novo <b>sechzig</b> e <b>siebzig</b> encurtados." },
    compound: { t: "21–99: a unidade vem antes", c: "die",
      x: "Fala-se a unidade primeiro: 47 = <b>sieben·und·vierzig</b> (“sete e quarenta”). 21 = <b>ein</b>undzwanzig (ein, não eins). Tudo numa palavra só." },
    hundred: { t: "Centenas: …hundert…", c: "das",
      x: "<b>hundert</b> = cem, e o resto vem colado: 347 = dreihundert·sieben·und·vierzig. 100 = hundert ou einhundert; 101 = hundert<b>eins</b>." },
    thousand: { t: "Milhares: …tausend…", c: "das",
      x: "<b>tausend</b> = mil, tudo numa palavra: 2.500 = zweitausendfünfhundert. Como no Brasil, o ponto separa milhares e a vírgula é decimal." },
    year: { t: "Anos até 1999: em centenas", c: "das",
      x: "Até 1999 o ano é dito em centenas: 1989 = <b>neunzehnhundert</b>neunundachtzig (“dezenove-centos e oitenta e nove”). Diz-se “1989” ou “im Jahr 1989”, nunca “in 1989”." },
    year2k: { t: "Anos desde 2000: número normal", c: "das",
      x: "A partir de 2000 o ano é lido como um número normal: 2025 = <b>zweitausend</b>fünfundzwanzig." },
    price: { t: "Preços: Euro + centavos", c: "die",
      x: "Diz-se os euros, a palavra <b>Euro</b> e os centavos: 3,50 € = drei Euro fünfzig (o “Cent” costuma ficar de fora). Abaixo de 1 €: neunundneunzig <b>Cent</b>. 1 € = <b>ein</b> Euro." },
  };
  function ruleKey(it) {
    if (it.kind === "price") return "price";
    if (it.kind === "year") return it.n < 2000 ? "year" : "year2k";
    const n = it.n;
    if (n >= 1000) return "thousand";
    if (n >= 100) return "hundred";
    if (n <= 12) return "base";
    if (n < 20) return "teen";
    return n % 10 ? "compound" : "ten";
  }
  const rule = (it) => RULES[ruleKey(it)];

  /* ---------- exibição ---------- */
  // Palavra com quebras nos pontos naturais e, se pedido, partes coloridas.
  function wordHTML(it, colored) {
    const d = describe(it);
    if (!d.parts) return esc(d.words);
    return d.parts.map((p) => colored ? `<span class="zp ${p.k}">${esc(p.t)}</span>` : esc(p.t)).join("<wbr>");
  }
  // 47 → <b class=ten>4</b><b class=unit>7</b> para mostrar a inversão.
  function digitsHTML(it) {
    const d = describe(it);
    if (it.kind !== "int" || it.n < 21 || it.n > 99 || !(it.n % 10)) return esc(d.digits);
    const s = String(it.n);
    return `<span class="zp ten">${s[0]}</span><span class="zp unit">${s[1]}</span>`;
  }

  /* ---------- distratores (modo ler) ---------- */
  function distractors(it) {
    const n = it.n, pri = [], rest = [];
    // 47 ↔ 74: troca os dois últimos dígitos (a pegadinha clássica)
    const swap2 = (x) => {
      const s = String(x);
      if (s.length < 2 || s.at(-1) === s.at(-2) || s.at(-1) === "0") return null;
      return Number(s.slice(0, -2) + s.at(-1) + s.at(-2));
    };
    // 16 ↔ 60, 13 ↔ 30: sechzehn × sechzig
    const TEEN_TY = { 13: 30, 14: 40, 15: 50, 16: 60, 17: 70, 18: 80, 19: 90, 30: 13, 40: 14, 50: 15, 60: 16, 70: 17, 80: 18, 90: 19 };
    if (it.kind === "price") {
      const e = Math.floor(n / 100), c = n % 100;
      if (TEEN_TY[c]) pri.push(e * 100 + TEEN_TY[c]);   // 3,50 ↔ 3,15
      const sc = swap2(c);
      if (c > 20 && sc !== null) pri.push(e * 100 + sc); // 4,99 ↔ 4,99 / 12,49 ↔ 12,94
      if (TEEN_TY[e]) pri.push(TEEN_TY[e] * 100 + c);   // 13 € ↔ 30 €
      if (e > 0 && e < 10) rest.push((e + 10) * 100 + c); // drei × dreizehn
      [n + 100, n - 100, e * 100 + ((c + 10) % 100), e * 100 + ((c + 90) % 100)].forEach((x) => rest.push(x));
    } else {
      const sw = swap2(n);
      if (sw !== null) pri.push(sw);
      if (TEEN_TY[n % 100] && n % 100 === n) pri.push(TEEN_TY[n]);
      [n + 1, n - 1, n + 10, n - 10, n + 2, n - 2].forEach((x) => rest.push(x));
      if (n >= 100) rest.push(n + 100, n - 100);
    }
    const valid = (x) => x !== null && x >= 0 && x !== n;
    const near = (x) => it.kind !== "int" || n > 20 || x <= 30; // 0–20: distratores na mesma faixa
    return [...new Set([...pri.filter(valid), ...shuffle(rest.filter((x) => valid(x) && near(x)))])].slice(0, 3);
  }
  function readOptions(it) {
    const label = (x) => describe({ ...it, n: x }).digits;
    const opts = [it.n, ...distractors(it)].map((x) => ({ html: esc(label(x)), label: label(x), ok: x === it.n }));
    return shuffle(opts);
  }

  /* ---------- entrada digitada ---------- */
  const norm = (s) => String(s).toLowerCase().replace(/ß/g, "ss").replace(/[\s\-·.]/g, "");
  function parseDigits(it, v) {
    const s = String(v).replace(/\s|€/g, "");
    if (it.kind === "price") {
      const m = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(s);
      if (!m) return null;
      const c = m[2] ? (m[2].length === 1 ? Number(m[2]) * 10 : Number(m[2])) : 0;
      return Number(m[1]) * 100 + c;
    }
    const t = s.replace(/\./g, "");
    return /^\d+$/.test(t) ? Number(t) : null;
  }

  function mountTyping(it, root, submit) {
    const write = it.mode === "write";
    root.className = "type-box";
    root.innerHTML = `
      <form class="type-row" autocomplete="off">
        <input class="type-input${write ? "" : " digits"}" type="text"
          ${write ? "" : `inputmode="${it.kind === "price" ? "decimal" : "numeric"}"`}
          enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false"
          placeholder="${write ? "por extenso…" : it.kind === "price" ? "ex.: 3,50" : "algarismos…"}" aria-label="Resposta" />
        <button class="btn" type="submit">Verificar</button>
      </form>`;
    const input = root.querySelector("input");
    if (write) root.appendChild(DS.umlautKeys(root));
    root.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) { input.focus(); return; }
      let ok;
      if (write) ok = describe(it).alts.some((a) => norm(a) === norm(v));
      else ok = parseDigits(it, v) === it.n;
      input.disabled = true;
      input.classList.add(ok ? "ok" : "bad");
      root.querySelector("button[type=submit]").disabled = true;
      submit({ ok, label: v, btn: input });
    });
    if (it.mode === "listen") {
      const say = () => speak(describe(it).words);
      document.getElementById("listen")?.addEventListener("click", () => { say(); input.focus({ preventScroll: true }); });
      say();
    }
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  }

  /* ---------- jogo ---------- */
  const TAG = { listen: "Ouça e digite o número", read: "Que número é este?", write: "Escreva por extenso" };
  const SPEAKER = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>`;

  DS.quiz({
    id: "zahlen",
    title: "Números",
    unit: "Números",
    masteryLabel: "Números dominados",
    brandHTML: `<i class="shape shape-der"></i><i class="shape shape-die"></i>`,
    eyebrow: "Jogo 09 · Zahlen",
    titleHTML: `<span class="art-der">sieben</span><span class="soft">und</span><span class="art-die">vierzig</span>`,
    lede: "Em alemão a <b>unidade vem antes</b>: 47 é “sete e quarenta”. Treine <b>ouvindo</b> e digitando, <b>lendo</b> por extenso ou <b>escrevendo</b> — de 0 a 20 até anos e preços.",
    legendHTML: `<div><b>-zehn</b><span>13–19</span></div><div><b>-zig</b><span>dezenas</span></div><div><b>und</b><span>unidade antes</span></div><div><b>dreißig</b><span>com ß</span></div>`,
    speak: (it) => describe(it).words,
    filters: [{
      key: "range", label: "Números",
      options: [
        { v: "all", label: "Tudo" },
        { v: "r20", label: "0–20", filter: (it) => it.kind === "int" && it.n <= 20 },
        { v: "r99", label: "21–99", filter: (it) => it.kind === "int" && it.n > 20 && it.n < 100 },
        { v: "r100", label: "100+", filter: (it) => it.kind === "int" && it.n >= 100 },
        { v: "year", label: "Anos", filter: (it) => it.kind === "year" },
        { v: "price", label: "Preços", filter: (it) => it.kind === "price" },
      ],
    }],
    modes: [
      { v: "mix", label: "Misto" },
      { v: "listen", label: "Ouvir", title: "Áudio → algarismos", filter: (it) => it.mode === "listen" },
      { v: "read", label: "Ler", title: "Por extenso → algarismos", filter: (it) => it.mode === "read" },
      { v: "write", label: "Escrever", title: "Algarismos → por extenso", filter: (it) => it.mode === "write" },
    ],
    pool,
    key: (it) => `${it.kind}:${it.mode}:${it.n}`,
    group: (it) => `${it.kind}:${it.n}`,
    accent: (it) => rule(it).c,
    columns: 2,
    question: (it) => {
      const tag = `<div class="q-tag">${TAG[it.mode]}</div>`;
      if (it.mode === "listen") return `${tag}<button class="btn listen-btn" type="button" id="listen">${SPEAKER} Ouvir o número</button>`;
      if (it.mode === "read") return `${tag}<p class="q-big zahl-word">${wordHTML(it, false)}</p>`;
      return `${tag}<p class="q-big zahl-digits">${esc(describe(it).digits)}</p>`;
    },
    reveal: (it) => `<div class="q-tag">${esc(rule(it).t)}</div>
      <p class="q-big zahl-digits">${digitsHTML(it)}</p>
      <p class="q-sentence zahl-word">${wordHTML(it, true)}</p>`,
    options: readOptions,
    inputFor: (it) => (it.mode === "read" ? null : (root, submit) => mountTyping(it, root, submit)),
    answer: (it) => `${describe(it).digits} = ${describe(it).words}`,
    compact: (it) => `<span><b>${esc(rule(it).t)}</b> · ${esc(describe(it).digits)} = ${esc(describe(it).words)}</span>`,
    explain: (it, res) => {
      const d = describe(it);
      const swapped = res && res.label && it.kind === "int" && ruleKey(it) === "compound" &&
        Number(String(res.label).replace(/\D/g, "")) === Number(String(it.n).split("").reverse().join(""));
      return DS.ruleHTML({
        tag: "Zahlen", rel: d.digits, color: rule(it).c,
        warn: swapped ? "Você inverteu os dígitos — em alemão a <b>unidade</b> é dita primeiro." : null,
        title: esc(rule(it).t), text: rule(it).x,
        ex: [`${esc(d.digits)} = ${esc(d.words)}`, ...(d.alts.length > 1 && it.kind !== "price" ? [`também aceito: ${esc(d.alts[1])}`] : [])],
      });
    },
    review: (it) => ({ head: esc(describe(it).digits), pt: esc(describe(it).words), sub: esc(rule(it).t) }),
    rulesTitle: "Guia dos números",
    rulesHTML: `
      <div class="rules-grid">
        <div>
          <h3>0 a 20</h3>
          <table><tr><th></th><th></th><th></th><th></th></tr>
            <tr><td>0 null</td><td>1 eins</td><td>2 zwei</td><td>3 drei</td></tr>
            <tr><td>4 vier</td><td>5 fünf</td><td>6 sechs</td><td>7 sieben</td></tr>
            <tr><td>8 acht</td><td>9 neun</td><td>10 zehn</td><td>11 elf</td></tr>
            <tr><td>12 zwölf</td><td>13 dreizehn</td><td>14 vierzehn</td><td>15 fünfzehn</td></tr>
            <tr class="hl"><td>16 sechzehn</td><td>17 siebzehn</td><td>18 achtzehn</td><td>19 neunzehn</td></tr>
          </table>
          <p>13–19 = unidade + zehn. <b>sechzehn</b> e <b>siebzehn</b> encurtam.</p>
        </div>
        <div>
          <h3>Dezenas</h3>
          <table><tr><th></th><th></th><th></th></tr>
            <tr><td>20 zwanzig</td><td class="hl">30 dreißig</td><td>40 vierzig</td></tr>
            <tr><td>50 fünfzig</td><td class="hl">60 sechzig</td><td class="hl">70 siebzig</td></tr>
            <tr><td>80 achtzig</td><td>90 neunzig</td><td>100 hundert</td></tr>
          </table>
          <p>Terminam em <b>-zig</b>, exceto <b>dreißig</b> (ß).</p>
        </div>
        <div>
          <h3>21 a 99: a unidade vem antes</h3>
          <p>47 = <b>sieben</b>und<b>vierzig</b> — “sete e quarenta”. Sempre numa palavra só.</p>
          <p>21 = <b>ein</b>undzwanzig · 31 = <b>ein</b>unddreißig (ein, não eins).</p>
          <p>Cuidado ao ouvir: o primeiro número que você escuta é o <b>último</b> que você escreve.</p>
        </div>
        <div>
          <h3>Centenas e milhares</h3>
          <p>347 = drei<b>hundert</b>siebenundvierzig · 2.500 = zwei<b>tausend</b>fünfhundert.</p>
          <p>100 = hundert ou einhundert · 1.000 = tausend ou eintausend · 101 = hundert<b>eins</b>.</p>
          <p>Ponto separa milhares, vírgula é decimal — igual ao Brasil.</p>
        </div>
        <div>
          <h3>Anos</h3>
          <p>Até 1999, em centenas: 1989 = <b>neunzehnhundert</b>neunundachtzig.</p>
          <p>Desde 2000, número normal: 2025 = <b>zweitausend</b>fünfundzwanzig.</p>
          <p>Diz-se “1989” ou “im Jahr 1989” — nunca “in 1989”.</p>
        </div>
        <div>
          <h3>Preços</h3>
          <p>3,50 € = drei <b>Euro</b> fünfzig · 12,99 € = zwölf Euro neunundneunzig.</p>
          <p>0,99 € = neunundneunzig <b>Cent</b> · 1,00 € = <b>ein</b> Euro.</p>
          <p>Ao telefone, muitos dizem <b>zwo</b> em vez de zwei, para não confundir com drei.</p>
        </div>
      </div>`,
  });

  // Exposto para testes.
  DS._zahlen = { describe, parseDigits, distractors, norm };
})();
