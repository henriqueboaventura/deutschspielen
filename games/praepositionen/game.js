/*
 * Preposições — Wo? / Wohin? / Woher? (resumo: seções 16, 17, 18, 23).
 * Formato: cena ilustrada (bola e caixa) + frases do dia a dia.
 */
(() => {
  "use strict";
  const { esc, shuffle } = window.DS;

  /* ---------- cena: bola e caixa ---------- */
  const PREPS = {
    in: { pt: "dentro de" }, an: { pt: "junto, encostado" }, auf: { pt: "em cima, tocando" },
    über: { pt: "acima, sem tocar" }, unter: { pt: "embaixo de" }, vor: { pt: "na frente de" },
    hinter: { pt: "atrás de" }, neben: { pt: "ao lado de" }, zwischen: { pt: "entre" },
  };
  // Objetos da cena: mesmo desenho, gêneros diferentes.
  const BOXES = [
    { w: "Karton", g: "m", pl: "Kartons", plDat: "Kartons", pt: "a caixa de papelão" },
    { w: "Kiste", g: "f", pl: "Kisten", plDat: "Kisten", pt: "o caixote" },
    { w: "Paket", g: "n", pl: "Pakete", plDat: "Paketen", pt: "o pacote" },
  ];
  const ART = { m: ["dem", "den"], f: ["der", "die"], n: ["dem", "das"] };
  const CONTR = { "in dem": "im", "in das": "ins", "an dem": "am", "an das": "ans" };
  // Forma "prep + artigo + substantivo" para Wo (Dativ) ou Wohin (Akkusativ).
  function phrase(p, b, mode) {
    if (p === "zwischen") return mode === "wo" ? `zwischen den ${b.plDat}` : `zwischen die ${b.pl}`;
    const art = ART[b.g][mode === "wo" ? 0 : 1];
    const pa = CONTR[`${p} ${art}`];
    return pa ? `${pa} ${b.w}` : `${p} ${art} ${b.w}`;
  }

  function box(x, y, w = 100, h = 90, d = 30, open = false) {
    const t = y - d * 0.8;
    return `
      <polygon class="box-side" points="${x + w},${y} ${x + w + d},${t} ${x + w + d},${t + h} ${x + w},${y + h}"/>
      <polygon class="box-top" points="${x},${y} ${x + d},${t} ${x + w + d},${t} ${x + w},${y}"/>
      <rect class="${open ? "box-open" : "box-front"}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  }
  const ball = (cx, cy, r = 18, cls = "ball") => `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}"/>`;

  // Posição final da bola para cada preposição, e como desenhar.
  function sceneParts(p) {
    switch (p) {
      case "in": return { before: "", box: box(130, 100, 100, 90, 30, true), pos: [178, 155], under: true };
      case "auf": return { box: box(130, 100), pos: [192, 70] };
      case "über": return { box: box(130, 100) + `<ellipse class="shadow" cx="192" cy="88" rx="16" ry="5"/>`, pos: [192, 26] };
      case "unter": return { box: box(130, 40) + `<ellipse class="shadow" cx="190" cy="196" rx="70" ry="6"/>`, pos: [180, 170] };
      case "vor": return { box: box(130, 100), pos: [170, 176], r: 22 };
      case "hinter": return { box: box(130, 100), pos: [236, 66], under: true };
      case "an": return { box: box(130, 100), pos: [112, 172] };
      case "neben": return { box: box(130, 100), pos: [62, 172] };
      case "zwischen": return { box: box(30, 100, 85, 90, 26) + box(235, 100, 85, 90, 26), pos: [173, 172] };
    }
  }

  function sceneSVG(p, mode, revealed) {
    const s = sceneParts(p);
    const [x, y] = s.pos;
    const r = s.r || 18;
    let b;
    if (mode === "wo") b = ball(x, y, r);
    else {
      // Wohin: bola sai do canto e vai para o alvo (tracejado).
      const sx = 330, sy = 40;
      b = `${ball(x, y, r, "ball ghost")}
        <path class="arrow" d="M${sx - 20},${sy + 8} Q${(sx + x) / 2},${Math.min(sy, y) - 30} ${x + (x < sx ? 24 : -24)},${y - 14}"/>
        ${ball(sx, sy, 16)}`;
      if (revealed) b = ball(x, y, r);
    }
    const ballFirst = s.under && mode === "wo";
    return `<svg class="scene" viewBox="0 0 360 210" role="img" aria-label="cena">
      <defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink)"/></marker></defs>
      <line class="ground" x1="10" y1="196" x2="350" y2="196"/>
      ${ballFirst ? b + s.box : s.box + b}
    </svg>`;
  }

  /* ---------- frases ---------- */
  // r: regra; q: Wo/Wohin/Woher/Wann; a: resposta; d: alternativas erradas
  const S = [
    { s: "Ich wohne _.", a: "in Berlin", d: ["nach Berlin", "aus Berlin", "im Berlin"], r: "city", q: "Wo?", pt: "Eu moro em Berlim." },
    { s: "Ich fahre morgen _.", a: "nach Berlin", d: ["in Berlin", "zu Berlin", "ins Berlin"], r: "city", q: "Wohin?", pt: "Amanhã vou para Berlim." },
    { s: "Ich komme _.", a: "aus Berlin", d: ["von Berlin", "nach Berlin", "in Berlin"], r: "city", q: "Woher?", pt: "Eu venho de Berlim." },
    { s: "Wir wohnen _.", a: "in der Schweiz", d: ["in die Schweiz", "nach Schweiz", "aus der Schweiz"], r: "country", q: "Wo?", pt: "Moramos na Suíça." },
    { s: "Wir fahren _.", a: "in die Schweiz", d: ["nach der Schweiz", "in der Schweiz", "nach Schweiz"], r: "country", q: "Wohin?", pt: "Vamos para a Suíça." },
    { s: "Sie kommt _.", a: "aus der Schweiz", d: ["von der Schweiz", "aus die Schweiz", "in der Schweiz"], r: "country", q: "Woher?", pt: "Ela vem da Suíça." },
    { s: "Ich bin gerade _.", a: "im Kino", d: ["ins Kino", "in Kino", "am Kino"], r: "building", q: "Wo?", pt: "Estou no cinema agora." },
    { s: "Heute Abend gehe ich _.", a: "ins Kino", d: ["im Kino", "in dem Kino", "nach Kino"], r: "building", q: "Wohin?", pt: "Hoje à noite vou ao cinema." },
    { s: "Ich komme gerade _.", a: "aus dem Kino", d: ["aus das Kino", "im Kino", "aus Kino"], r: "building", q: "Woher?", pt: "Estou voltando do cinema." },
    { s: "Ich bin _.", a: "beim Arzt", d: ["zum Arzt", "bei Arzt", "im Arzt"], r: "person", q: "Wo?", pt: "Estou no médico." },
    { s: "Ich gehe morgen _.", a: "zum Arzt", d: ["beim Arzt", "nach Arzt", "ins Arzt"], r: "person", q: "Wohin?", pt: "Amanhã vou ao médico." },
    { s: "Ich komme _.", a: "vom Arzt", d: ["zum Arzt", "beim Arzt", "aus dem Arzt"], r: "person", q: "Woher?", pt: "Estou voltando do médico." },
    { s: "Am Samstag bin ich _.", a: "bei Anna", d: ["zu Anna", "an Anna", "nach Anna"], r: "person", q: "Wo?", pt: "No sábado estou na casa da Anna." },
    { s: "Am Samstag gehe ich _.", a: "zu Anna", d: ["bei Anna", "nach Anna", "an Anna"], r: "person", q: "Wohin?", pt: "No sábado vou à casa da Anna." },
    { s: "Heute bleibe ich _.", a: "zu Hause", d: ["nach Hause", "in Hause", "bei Hause"], r: "home", q: "Wo?", pt: "Hoje fico em casa." },
    { s: "Nach dem Kurs gehe ich _.", a: "nach Hause", d: ["zu Hause", "ins Hause", "zum Hause"], r: "home", q: "Wohin?", pt: "Depois do curso vou para casa." },
    { s: "Wir sind _.", a: "auf dem Markt", d: ["auf den Markt", "auf der Markt", "zum Markt"], r: "surface", q: "Wo?", pt: "Estamos na feira." },
    { s: "Wir gehen _.", a: "auf den Markt", d: ["auf dem Markt", "auf der Markt", "ins Markt"], r: "surface", q: "Wohin?", pt: "Vamos à feira." },
    { s: "Gestern war ich _.", a: "auf der Party", d: ["auf die Party", "in der Party", "bei die Party"], r: "surface", q: "Wo?", pt: "Ontem eu estava na festa." },
    { s: "Am Freitag gehe ich _.", a: "auf die Party", d: ["auf der Party", "auf das Party", "nach Party"], r: "surface", q: "Wohin?", pt: "Na sexta vou à festa." },
    { s: "Im Sommer sind wir _.", a: "am Meer", d: ["ans Meer", "an Meer", "an die Meer"], r: "water", q: "Wo?", pt: "No verão estamos na praia." },
    { s: "Im Sommer fahren wir _.", a: "ans Meer", d: ["am Meer", "an dem Meer", "nach Meer"], r: "water", q: "Wohin?", pt: "No verão vamos para a praia." },
    { s: "Ich gehe jetzt _.", a: "zur Arbeit", d: ["zum Arbeit", "in Arbeit", "nach Arbeit"], r: "zuzur", q: "Wohin?", pt: "Agora vou para o trabalho." },
    { s: "Die Kinder gehen _.", a: "zur Schule", d: ["zum Schule", "nach Schule", "in Schule"], r: "zuzur", q: "Wohin?", pt: "As crianças vão para a escola." },
    { s: "Ich fahre _.", a: "zum Bahnhof", d: ["zur Bahnhof", "nach Bahnhof", "ins Bahnhof"], r: "zuzur", q: "Wohin?", pt: "Vou para a estação." },
    { s: "Ich komme _.", a: "um 8 Uhr", d: ["am 8 Uhr", "im 8 Uhr", "zu 8 Uhr"], r: "um", q: "Wann?", pt: "Chego às 8 horas." },
    { s: "Der Kurs ist _.", a: "am Montag", d: ["im Montag", "um Montag", "an Montag"], r: "am", q: "Wann?", pt: "O curso é na segunda-feira." },
    { s: "_ habe ich Zeit.", a: "Am Wochenende", d: ["Im Wochenende", "Um Wochenende", "An Wochenende"], r: "am", q: "Wann?", pt: "No fim de semana tenho tempo." },
    { s: "Ich trinke _ Kaffee.", a: "am Morgen", d: ["im Morgen", "um Morgen", "in Morgen"], r: "am", q: "Wann?", pt: "Tomo café de manhã." },
    { s: "Ich habe _ Urlaub.", a: "im Mai", d: ["am Mai", "in Mai", "um Mai"], r: "im", q: "Wann?", pt: "Tenho férias em maio." },
    { s: "_ ist es warm.", a: "Im Sommer", d: ["Am Sommer", "In Sommer", "Um Sommer"], r: "im", q: "Wann?", pt: "No verão faz calor." },
    { s: "_ schlafe ich.", a: "In der Nacht", d: ["Am Nacht", "Im Nacht", "An der Nacht"], r: "nacht", q: "Wann?", pt: "À noite eu durmo." },
    { s: "_ gehe ich nach Hause.", a: "Nach dem Kurs", d: ["Nach den Kurs", "Nach der Kurs", "Zum Kurs"], r: "nachdat", q: "Wann?", pt: "Depois do curso vou para casa." },
    { s: "_ gehe ich einkaufen.", a: "Nach der Arbeit", d: ["Nach die Arbeit", "Nach dem Arbeit", "Zur Arbeit"], r: "nachdat", q: "Wann?", pt: "Depois do trabalho vou fazer compras." },
    { s: "Ich fahre _ zur Arbeit.", a: "mit dem Bus", d: ["mit den Bus", "mit der Bus", "mit Bus"], r: "dat", q: "Wie?", pt: "Vou de ônibus para o trabalho." },
    { s: "Ich wohne _ hier.", a: "seit einem Jahr", d: ["seit ein Jahr", "seit einen Jahr", "für einem Jahr"], r: "dat", q: "Seit wann?", pt: "Moro aqui há um ano." },
    { s: "Wir gehen _.", a: "durch den Park", d: ["durch dem Park", "durch der Park", "durch Park"], r: "akk", q: "Wohin?", pt: "Andamos pelo parque." },
    { s: "Das Geschenk ist _.", a: "für meinen Vater", d: ["für meinem Vater", "für mein Vater", "mit meinen Vater"], r: "akk", q: "Für wen?", pt: "O presente é para o meu pai." },
    { s: "Das Buch liegt _.", a: "auf dem Tisch", d: ["auf den Tisch", "auf der Tisch", "auf das Tisch"], r: "wo", q: "Wo?", pt: "O livro está em cima da mesa." },
    { s: "Ich lege das Buch _.", a: "auf den Tisch", d: ["auf dem Tisch", "auf der Tisch", "auf das Tisch"], r: "wohin", q: "Wohin?", pt: "Coloco o livro em cima da mesa." },
    { s: "Das Bild hängt _.", a: "an der Wand", d: ["an die Wand", "auf der Wand", "am Wand"], r: "wo", q: "Wo?", pt: "O quadro está pendurado na parede." },
    { s: "Ich hänge das Bild _.", a: "an die Wand", d: ["an der Wand", "an den Wand", "auf die Wand"], r: "wohin", q: "Wohin?", pt: "Penduro o quadro na parede." },
    { s: "Die Lampe steht _.", a: "neben dem Sofa", d: ["neben das Sofa", "neben den Sofa", "neben der Sofa"], r: "wo", q: "Wo?", pt: "A luminária está ao lado do sofá." },
    { s: "Ich stelle die Lampe _.", a: "neben das Sofa", d: ["neben dem Sofa", "neben den Sofa", "neben der Sofa"], r: "wohin", q: "Wohin?", pt: "Coloco a luminária ao lado do sofá." },
    { s: "Die Katze sitzt _.", a: "unter dem Stuhl", d: ["unter den Stuhl", "unter der Stuhl", "unter Stuhl"], r: "wo", q: "Wo?", pt: "O gato está sentado embaixo da cadeira." },
    { s: "Der Hund läuft _.", a: "unter den Stuhl", d: ["unter dem Stuhl", "unter der Stuhl", "unter das Stuhl"], r: "wohin", q: "Wohin?", pt: "O cachorro corre para debaixo da cadeira." },
    { s: "Das Auto steht _.", a: "vor dem Haus", d: ["vor das Haus", "vor den Haus", "vor der Haus"], r: "wo", q: "Wo?", pt: "O carro está na frente da casa." },
    { s: "Ich fahre das Auto _.", a: "vor das Haus", d: ["vor dem Haus", "vor den Haus", "vor der Haus"], r: "wohin", q: "Wohin?", pt: "Levo o carro para a frente da casa." },
  ];

  const RULES = {
    city: { t: "Cidade ou país sem artigo", x: "Wo? <b>in</b> Berlin · Wohin? <b>nach</b> Berlin · Woher? <b>aus</b> Berlin." },
    country: { t: "País com artigo (die Schweiz, die Türkei…)", x: "Wo? <b>in der</b> Schweiz (Dativ) · Wohin? <b>in die</b> Schweiz (Akkusativ) · Woher? <b>aus der</b> Schweiz." },
    building: { t: "Prédio, lugar fechado", x: "Wo? <b>im</b> Kino (in dem) · Wohin? <b>ins</b> Kino (in das) · Woher? <b>aus dem</b> Kino." },
    person: { t: "Pessoa ou profissional", x: "Wo? <b>bei</b> Anna, <b>beim</b> Arzt · Wohin? <b>zu</b> Anna, <b>zum</b> Arzt · Woher? <b>von</b> Anna, <b>vom</b> Arzt." },
    home: { t: "Casa", x: "Wo? <b>zu Hause</b> · Wohin? <b>nach Hause</b> · Woher? <b>von zu Hause</b>." },
    surface: { t: "Superfície ou evento (Markt, Party)", x: "Wo? <b>auf dem</b> Markt, <b>auf der</b> Party (Dativ) · Wohin? <b>auf den</b> Markt, <b>auf die</b> Party (Akkusativ)." },
    water: { t: "Água, borda (Meer, See)", x: "Wo? <b>am</b> Meer (an dem) · Wohin? <b>ans</b> Meer (an das) · Woher? <b>vom</b> Meer." },
    zuzur: { t: "zum / zur", x: "zu é sempre Dativ. <b>zum</b> = zu dem (masculino e neutro: zum Bahnhof) · <b>zur</b> = zu der (feminino: zur Arbeit, zur Schule)." },
    um: { t: "um = hora exata", x: "Ich komme <b>um</b> 8 Uhr. · Der Kurs ist <b>um</b> 9 Uhr." },
    am: { t: "am = dias e momentos do dia", x: "<b>am</b> Montag, <b>am</b> Wochenende, <b>am</b> Morgen, <b>am</b> Abend (an + dem). Exceção: <b>in der</b> Nacht." },
    im: { t: "im = meses e estações", x: "<b>im</b> Mai, <b>im</b> Sommer, <b>im</b> Winter (in + dem)." },
    nacht: { t: "in der Nacht", x: "Os momentos do dia usam am (am Morgen, am Abend), mas a noite é feminina e fica <b>in der Nacht</b>." },
    nachdat: { t: "nach + Dativ = depois de", x: "<b>nach dem</b> Kurs (der Kurs) · <b>nach der</b> Arbeit (die Arbeit). nach é sempre Dativ." },
    dat: { t: "Sempre Dativ: aus, bei, mit, nach, seit, von, zu", x: "Mesmo com movimento: Ich fahre <b>mit dem</b> Bus. Ich wohne <b>seit einem</b> Jahr hier." },
    akk: { t: "Sempre Akkusativ: durch, ohne, gegen, für, um (DOGFU)", x: "Wir gehen <b>durch den</b> Park. Das ist <b>für meinen</b> Vater." },
    wo: { t: "Wo? → Dativ (parado)", x: "Com liegen, stehen, sitzen, hängen (estar pendurado), sein, wohnen: Das Buch liegt <b>auf dem</b> Tisch." },
    wohin: { t: "Wohin? → Akkusativ (movimento)", x: "Com legen, stellen, setzen, hängen (pendurar), gehen, fahren: Ich lege das Buch <b>auf den</b> Tisch." },
  };

  /* ---------- frases geradas: casa e móveis ---------- */
  // Wo? (verbo de posição) x Wohin? (verbo de movimento) com objetos e lugares.
  const THINGS = [
    { s: "Das Buch", a: "das Buch", pt: "o livro", v: ["liegt", "lege"], ok: ["auf", "unter", "neben"] },
    { s: "Die Brille", a: "die Brille", pt: "os óculos", pl: true, v: ["liegt", "lege"], ok: ["auf", "neben", "unter"] },
    { s: "Der Schlüssel", a: "den Schlüssel", pt: "a chave", v: ["liegt", "lege"], ok: ["auf", "unter", "neben"] },
    { s: "Das Handy", a: "das Handy", pt: "o celular", v: ["liegt", "lege"], ok: ["auf", "neben"] },
    { s: "Die Lampe", a: "die Lampe", pt: "a luminária", v: ["steht", "stelle"], ok: ["neben", "auf", "hinter"] },
    { s: "Die Flasche", a: "die Flasche", pt: "a garrafa", v: ["steht", "stelle"], ok: ["auf", "neben"] },
    { s: "Der Koffer", a: "den Koffer", pt: "a mala", v: ["steht", "stelle"], ok: ["neben", "vor", "hinter"] },
    { s: "Die Pflanze", a: "die Pflanze", pt: "a planta", v: ["steht", "stelle"], ok: ["neben", "vor", "auf"] },
    { s: "Das Bild", a: "das Bild", pt: "o quadro", v: ["hängt", "hänge"], ok: ["an", "über", "neben"] },
    { s: "Der Spiegel", a: "den Spiegel", pt: "o espelho", v: ["hängt", "hänge"], ok: ["an", "neben"] },
    { s: "Die Uhr", a: "die Uhr", pt: "o relógio", v: ["hängt", "hänge"], ok: ["an", "über"] },
  ];
  const PLACES = [
    { w: "Tisch", g: "m", pt: "a mesa", for: ["auf", "unter", "neben"] },
    { w: "Schreibtisch", g: "m", pt: "a escrivaninha", for: ["auf", "unter", "neben"] },
    { w: "Stuhl", g: "m", pt: "a cadeira", for: ["auf", "unter", "neben"] },
    { w: "Schrank", g: "m", pt: "o armário", for: ["auf", "neben", "vor", "hinter"] },
    { w: "Boden", g: "m", pt: "o chão", for: ["auf"] },
    { w: "Bett", g: "n", pt: "a cama", for: ["auf", "unter", "neben", "über"] },
    { w: "Sofa", g: "n", pt: "o sofá", for: ["auf", "unter", "neben", "hinter", "über"] },
    { w: "Regal", g: "n", pt: "a estante", for: ["auf", "neben", "vor"] },
    { w: "Fenster", g: "n", pt: "a janela", for: ["an", "vor", "neben"] },
    { w: "Kommode", g: "f", pt: "a cômoda", for: ["auf", "neben", "über"] },
    { w: "Tür", g: "f", pt: "a porta", for: ["an", "neben", "hinter", "vor"] },
    { w: "Wand", g: "f", pt: "a parede", for: ["an"] },
  ];
  const PREP_PT = { auf: "em cima de", unter: "embaixo de", neben: "ao lado de", vor: "na frente de", hinter: "atrás de", an: "em", über: "acima de" };
  // "em cima de" + "a mesa" → "em cima da mesa"; "em" + "a parede" → "na parede".
  function ptPlace(p, place) {
    const [art, ...rest] = place.pt.split(" ");
    const pre = PREP_PT[p];
    const joined = pre === "em" ? "n" + art : pre.replace(/ de$/, "") + " d" + art;
    return `${joined} ${rest.join(" ")}`;
  }
  function placePhrase(p, place, mode) {
    const art = ART[place.g][mode === "wo" ? 0 : 1];
    const pa = CONTR[`${p} ${art}`];
    return pa ? `${pa} ${place.w}` : `${p} ${art} ${place.w}`;
  }
  function genHome() {
    const out = [];
    for (const t of THINGS) for (const pl of PLACES) for (const p of t.ok) {
      if (!pl.for.includes(p)) continue;
      const wo = placePhrase(p, pl, "wo"), wohin = placePhrase(p, pl, "wohin");
      if (wo === wohin) continue; // sem diferença visível
      out.push({ kind: "s", gen: true, s: `${t.s} ${t.v[0]} _.`, a: wo, r: "wo", q: "Wo?", p, pl, mode: "wo", pt: `${cap(t.pt)} ${t.pl ? "estão" : "está"} ${ptPlace(p, pl)}.` });
      out.push({ kind: "s", gen: true, s: `Ich ${t.v[1]} ${t.a} _.`, a: wohin, r: "wohin", q: "Wohin?", p, pl, mode: "wohin", pt: `${t.v[1] === "hänge" ? "Penduro" : "Coloco"} ${t.pt} ${ptPlace(p, pl)}.` });
    }
    return out;
  }
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  // Erradas plausíveis: o outro caso, outro artigo e outra preposição.
  function genDistractors(it) {
    const other = it.mode === "wo" ? "wohin" : "wo";
    const wrongArt = ["dem", "den", "der", "die", "das"].map((a) => `${it.p} ${a} ${it.pl.w}`);
    const otherPrep = Object.keys(PREP_PT).filter((x) => x !== it.p).map((x) => placePhrase(x, it.pl, it.mode));
    const list = [placePhrase(it.p, it.pl, other), ...shuffle(wrongArt), ...shuffle(otherPrep)];
    const uniq = [...new Set(list)].filter((x) => x !== it.a && !(x.startsWith(it.p + " ") && CONTR[x.split(" ").slice(0, 2).join(" ")]));
    return [uniq[0], ...shuffle(uniq.slice(1)).slice(0, 2)];
  }

  /* ---------- pool ---------- */
  function pool() {
    const items = [];
    BOXES.forEach((b, bi) => {
      for (const p of Object.keys(PREPS)) {
        items.push({ kind: "scene", p, b: bi, mode: "wo" });
        items.push({ kind: "scene", p, b: bi, mode: "wohin" });
      }
    });
    S.forEach((s) => items.push({ kind: "s", ...s }));
    items.push(...genHome());
    // Remove repetidos (frases escritas à mão que o gerador também cria).
    const seen = new Set();
    return items.filter((it) => {
      const k = it.kind === "scene" ? `scene:${it.p}:${it.b}:${it.mode}` : `s:${it.s}:${it.a}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  const boxOf = (it) => BOXES[it.b];
  const answerOf = (it) => (it.kind === "scene" ? phrase(it.p, boxOf(it), it.mode) : it.a);

  function sceneOptions(it) {
    const b = boxOf(it);
    const right = answerOf(it);
    const other = it.mode === "wo" ? "wohin" : "wo";
    const otherBox = BOXES.find((x) => x.g !== b.g);
    const wrongGender = phrase(it.p, { ...otherBox, w: b.w, pl: b.pl, plDat: b.plDat }, it.mode);
    const sameCase = shuffle(Object.keys(PREPS).filter((k) => k !== it.p)).map((k) => phrase(k, b, it.mode));
    const cands = [...new Set([phrase(it.p, b, other), wrongGender, ...sameCase])].filter((x) => x !== right);
    const opts = [right, cands[0], ...shuffle(cands.slice(1)).slice(0, 2)];
    return shuffle(opts).map((v) => ({ html: esc(v), label: v, ok: v === right }));
  }

  const sceneQuestion = (it) => it.mode === "wo" ? "Wo ist der Ball?" : "Wohin legst du den Ball?";
  const sceneAnswerSentence = (it) => it.mode === "wo" ? `Der Ball liegt ${answerOf(it)}.` : `Ich lege den Ball ${answerOf(it)}.`;

  function fill(it, html) {
    const [a, b] = it.s.split("_");
    return esc(a) + html + esc(b);
  }
  const TIME_RULES = ["um", "am", "im", "nacht", "nachdat"];
  const G_ART = { m: "der", f: "die", n: "das" };

  DS.quiz({
    id: "praepositionen",
    title: "Preposições",
    unit: "Perguntas",
    masteryLabel: "Itens dominados",
    brandHTML: `<i class="shape shape-der"></i><i class="shape shape-das"></i>`,
    eyebrow: "Jogo 04 · Wo? Wohin? Woher? Wann?",
    titleHTML: `<span>wo</span><span class="arrow">?</span><span class="art-die">wohin</span><span class="arrow">?</span>`,
    lede: "Olhe a <b>cena</b>: a bola está parada (Wo? → Dativ) ou indo para algum lugar (Wohin? → Akkusativ)? Também há frases da casa e do dia a dia com im, ins, am, zum, zur, nach, aus…",
    legendHTML: `<div><b>Wo?</b><span>parado · Dativ</span></div><div><b>Wohin?</b><span>movimento · Akkusativ</span></div><div><b>Woher?</b><span>origem</span></div>`,
    speak: (it) => it.kind === "scene" ? sceneAnswerSentence(it) : it.s.replace("_", it.a),
    modes: [
      { v: "mix", label: "Misto" },
      { v: "scene", label: "Cena", title: "Bola e caixa", filter: (it) => it.kind === "scene" },
      { v: "home", label: "Casa", title: "liegen/legen, stehen/stellen, hängen", filter: (it) => it.gen || it.r === "wo" || it.r === "wohin" },
      { v: "place", label: "Lugares", title: "Wo/Wohin/Woher", filter: (it) => it.kind === "s" && !it.gen && !TIME_RULES.includes(it.r) },
      { v: "time", label: "Tempo", title: "um, am, im, nach", filter: (it) => it.kind === "s" && TIME_RULES.includes(it.r) },
    ],
    pool,
    key: (it) => it.kind === "scene" ? `scene:${it.p}:${it.b}:${it.mode}` : `s:${it.s}:${it.a}`,
    group: (it) => it.kind === "scene" ? `scene:${it.p}` : it.gen ? `g:${it.s}` : `s:${it.s}:${it.a}`,
    accent: (it) => it.kind === "scene" ? (it.mode === "wo" ? "der" : "die") : null,
    columns: 2,
    question: (it) => it.kind === "scene"
      ? `<div class="wo-tag"><span>${it.mode === "wo" ? "Wo?" : "Wohin?"}</span><em>${it.mode === "wo" ? "parado" : "movimento"} · ${G_ART[boxOf(it).g]} ${esc(boxOf(it).w)} = ${esc(boxOf(it).pt)}</em></div>
         ${sceneSVG(it.p, it.mode, false)}
         <p class="q-sentence">${esc(sceneQuestion(it))}</p>`
      : `<div class="wo-tag"><span>${esc(it.q)}</span>${it.gen ? `<em>${G_ART[it.pl.g]} ${esc(it.pl.w)} = ${esc(it.pl.pt)}</em>` : ""}</div>
         <p class="q-sentence">${fill(it, ` <span class="blank">?</span> `)}</p>
         <p class="q-pt">${esc(it.pt)}</p>`,
    reveal: (it) => it.kind === "scene"
      ? `<div class="wo-tag"><span>${it.mode === "wo" ? "Wo? → Dativ" : "Wohin? → Akkusativ"}</span><em>${esc(it.p)} = ${esc(PREPS[it.p].pt)}</em></div>
         ${sceneSVG(it.p, it.mode, true)}
         <p class="q-sentence">${esc(sceneAnswerSentence(it)).replace(esc(answerOf(it)), `<span class="ans">${esc(answerOf(it))}</span>`)}</p>`
      : `<div class="wo-tag"><span>${esc(it.q)}</span></div>
         <p class="q-sentence">${fill(it, ` <span class="ans">${esc(it.a)}</span> `)}</p>
         <p class="q-pt">${esc(it.pt)}</p>`,
    options: (it) => {
      if (it.kind === "scene") return sceneOptions(it);
      const d = it.gen ? genDistractors(it) : it.d;
      return shuffle([it.a, ...d]).map((v) => ({ html: esc(v), label: v, ok: v === it.a }));
    },
    answer: (it) => answerOf(it),
    compact: (it) => it.kind === "scene"
      ? `<span><b>${esc(it.p)}</b> (${esc(PREPS[it.p].pt)}) · ${it.mode === "wo" ? "Wo? → Dativ" : "Wohin? → Akkusativ"} · ${G_ART[boxOf(it).g]} ${esc(boxOf(it).w)}</span>`
      : `<span><b>${esc(RULES[it.r].t)}</b></span>`,
    explain: (it) => {
      if (it.kind === "scene") {
        const b = boxOf(it);
        const contr = (it.p === "in" || it.p === "an") && b.g !== "f";
        return DS.ruleHTML({
          tag: "Wechselpräposition", rel: it.mode === "wo" ? "Dativ" : "Akkusativ",
          color: it.mode === "wo" ? "der" : "die",
          title: it.mode === "wo" ? "Wo? → Dativ (parado, Descanso)" : "Wohin? → Akkusativ (movimento, Andando)",
          text: `<b>${esc(it.p)}</b> = ${esc(PREPS[it.p].pt)}. As 9 preposições de duas vias pedem Dativ quando algo está parado e Akkusativ quando vai para um lugar. <b>${G_ART[b.g]} ${esc(b.w)}</b> → Dativ: ${ART[b.g][0]} · Akkusativ: ${ART[b.g][1]}.`,
          ex: [`Der Ball liegt ${esc(phrase(it.p, b, "wo"))}.`, `Ich lege den Ball ${esc(phrase(it.p, b, "wohin"))}.`],
          note: contr ? `Contração: ${it.p} + dem → <b>${it.p === "in" ? "im" : "am"}</b>; ${it.p} + das → <b>${it.p === "in" ? "ins" : "ans"}</b>.` : it.p === "zwischen" ? `Com dois objetos usa-se o plural: zwischen den ${esc(b.plDat)} (Dativ) / zwischen die ${esc(b.pl)} (Akkusativ).` : "",
        });
      }
      const R = RULES[it.r];
      const extra = it.gen ? ` <b>${G_ART[it.pl.g]} ${esc(it.pl.w)}</b> → Dativ: ${ART[it.pl.g][0]} · Akkusativ: ${ART[it.pl.g][1]}.` : "";
      return DS.ruleHTML({ tag: it.q, title: esc(R.t), text: R.x + extra, ex: [esc(it.s.replace("_", it.a))], color: "das" });
    },
    review: (it) => ({
      head: esc(it.kind === "scene" ? sceneAnswerSentence(it) : it.s.replace("_", it.a)),
      pt: it.kind === "scene" ? esc(PREPS[it.p].pt) : esc(it.pt),
      sub: it.kind === "scene" ? (it.mode === "wo" ? "Wo? → Dativ" : "Wohin? → Akkusativ") : esc(RULES[it.r].t),
    }),
    rulesTitle: "Guia de preposições",
    rulesHTML: `
      <div class="rules-grid">
        <div>
          <h3>Wo? → Dativ · Wohin? → Akkusativ</h3>
          <p>in, an, auf, über, unter, vor, hinter, neben, zwischen. <b>Truque:</b> Dativ = Descanso · Akkusativ = Andando.</p>
          <table><tr><th>Wo? (parado)</th><th>Wohin? (colocar, ir)</th></tr>
            <tr><td>liegen</td><td>legen</td></tr><tr><td>stehen</td><td>stellen</td></tr>
            <tr><td>sitzen</td><td>sich setzen</td></tr><tr><td>hängen (estar)</td><td>hängen (pendurar)</td></tr>
            <tr><td>sein, wohnen</td><td>gehen, fahren</td></tr></table>
          <p><b>auf</b> = superfície horizontal (auf dem Tisch) · <b>an</b> = vertical ou borda (an der Wand, am Fenster).</p>
        </div>
        <div>
          <h3>Lugares</h3>
          <table><tr><th>Lugar</th><th>Wo?</th><th>Wohin?</th><th>Woher?</th></tr>
            <tr><td>cidade</td><td>in Berlin</td><td>nach Berlin</td><td>aus Berlin</td></tr>
            <tr><td>país c/ artigo</td><td>in der Schweiz</td><td>in die Schweiz</td><td>aus der Schweiz</td></tr>
            <tr><td>prédio</td><td>im Kino</td><td>ins Kino</td><td>aus dem Kino</td></tr>
            <tr><td>pessoa</td><td>beim Arzt</td><td>zum Arzt</td><td>vom Arzt</td></tr>
            <tr><td>casa</td><td>zu Hause</td><td>nach Hause</td><td>von zu Hause</td></tr>
            <tr><td>evento</td><td>auf der Party</td><td>auf die Party</td><td>von der Party</td></tr>
            <tr><td>água</td><td>am Meer</td><td>ans Meer</td><td>vom Meer</td></tr></table>
        </div>
        <div>
          <h3>Tempo</h3>
          <p><b>um</b> = hora exata (um 8 Uhr) · <b>am</b> = dias e momentos do dia (am Montag, am Morgen) · <b>im</b> = meses e estações (im Mai, im Sommer) · <b>in der Nacht</b> · <b>nach</b> + Dativ = depois de (nach dem Kurs).</p>
        </div>
        <div>
          <h3>Sempre o mesmo caso</h3>
          <p><b>Dativ:</b> aus, bei, mit, nach, seit, von, zu — mesmo com movimento.</p>
          <p><b>Akkusativ:</b> durch, ohne, gegen, für, um (DOGFU).</p>
          <p><b>Contrações:</b> im, ins, am, ans, beim, vom, zum, zur.</p>
        </div>
      </div>`,
  });
})();
