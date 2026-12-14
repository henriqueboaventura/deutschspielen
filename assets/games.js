/*
 * Registro de jogos da plataforma.
 * Para adicionar um jogo: crie games/<id>/index.html e adicione uma entrada aqui.
 *   status: "ready" (jogável) | "soon" (aparece como "em breve")
 *   bestKey: chave do localStorage com o recorde (opcional)
 */
window.DS_GAMES = [
  {
    id: "artikel",
    title: "Der · Die · Das",
    subtitle: "Adivinhe o artigo",
    description: "Veja o substantivo e a tradução, escolha o artigo certo e aprenda a regra por trás de cada um.",
    path: "games/artikel/index.html",
    status: "ready",
    level: "A1–B1",
    accent: "der",
    bestKey: "ds.artikel.best",
  },
  {
    id: "plural",
    title: "Plural",
    subtitle: "-e, -er, -n, -s ou Umlaut?",
    description: "Veja o singular, escolha o plural certo entre quatro opções e aprenda os padrões.",
    path: "games/plural/index.html",
    status: "ready",
    level: "A1–B1",
    accent: "das",
    bestKey: "ds.plural.best",
  },
  {
    id: "verben",
    title: "Verbos irregulares",
    subtitle: "Präteritum & Perfekt",
    description: "gehen → ging → ist gegangen. Treine as formas que mais caem.",
    status: "soon",
    level: "A2–B1",
    accent: "die",
  },
  {
    id: "praepositionen",
    title: "Preposições + caso",
    subtitle: "Akkusativ ou Dativ?",
    description: "mit, für, in, auf… descubra qual caso cada preposição pede.",
    status: "soon",
    level: "A2–B1",
    accent: "der",
  },
];
