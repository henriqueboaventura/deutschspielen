/*
 * Regras de plural e vocabulário do jogo Plural.
 *
 * PLURAL_RULES[id]:
 *   title, text, rel, ex   como no jogo de artigos
 *   types                  tipos de plural que a regra prevê (ver PLURAL_TYPES)
 *   suffix                 terminação(ões) destacadas no singular
 *
 * PLURAL_WORDS: { s: singular, a: artigo, p: plural, pt: tradução, r: regra, n?: nota }
 *   O tipo do plural é calculado automaticamente (PluralLogic.typeOf). Se ele
 *   não estiver em types da regra, a palavra é tratada como EXCEÇÃO.
 */
window.PLURAL_TYPES = {
  "0":  { label: "–",       name: "sem mudança" },
  u:    { label: "¨",       name: "só Umlaut" },
  e:    { label: "-e",      name: "acrescenta -e" },
  ue:   { label: "¨-e",     name: "Umlaut + -e" },
  er:   { label: "-er",     name: "acrescenta -er" },
  uer:  { label: "¨-er",    name: "Umlaut + -er" },
  n:    { label: "-(e)n",   name: "acrescenta -n / -en" },
  s:    { label: "-s",      name: "acrescenta -s" },
  x:    { label: "troca",   name: "troca a terminação" },
};

window.PLURAL_RULES = {
  e_n: { title: "Termina em -e → +n", suffix: "e", types: ["n"], rel: "quase sempre",
    text: "Substantivos terminados em -e (de qualquer gênero) formam o plural com -n. Exceções: neutros com Ge-…-e, como das Gebäude → die Gebäude.",
    ex: ["die Lampe → Lampen", "das Auge → Augen"] },
  f_suffix: { title: "Sufixos femininos → +en",
    suffix: ["ung", "heit", "keit", "schaft", "tion", "ion", "tät", "ei", "ur", "ik"], types: ["n"], rel: "sempre",
    text: "Femininos com -ung, -heit, -keit, -schaft, -ion, -tät, -ei, -ur e -ik sempre fazem o plural com -en.",
    ex: ["die Zeitung → Zeitungen", "die Universität → Universitäten"] },
  f_in: { title: "-in → -innen", suffix: "in", types: ["n"], rel: "sempre",
    text: "O feminino em -in dobra o n e ganha -en: die Lehrerin → die Lehrerinnen.",
    ex: ["die Ärztin → Ärztinnen", "die Freundin → Freundinnen"] },
  f_en: { title: "Femininos → -(e)n", types: ["n"], rel: "geralmente (~90%)",
    text: "A grande maioria dos femininos faz o plural com -en (ou só -n depois de -e, -el, -er). Exceções famosas: die Mutter → Mütter, die Tochter → Töchter.",
    ex: ["die Frau → Frauen", "die Gabel → Gabeln", "die Schwester → Schwestern"] },
  f_uml_e: { title: "Femininos curtos → ¨-e", types: ["ue"], rel: "grupo fechado (~30 palavras)",
    text: "Um grupo pequeno de femininos de uma sílaba leva Umlaut + -e. Vale decorar a lista: Hand, Stadt, Nacht, Maus, Wand, Wurst, Bank, Kuh, Nuss…",
    ex: ["die Hand → Hände", "die Stadt → Städte", "die Maus → Mäuse"] },
  m_e: { title: "Masculinos → -e (muitas vezes com ¨)", types: ["e", "ue"], rel: "geralmente",
    text: "Masculinos, principalmente os de uma sílaba, fazem o plural com -e. Se a vogal for a, o, u ou au, muitas vezes ganham Umlaut. Exceções: der Mann → Männer, der Wald → Wälder.",
    ex: ["der Tag → Tage", "der Stuhl → Stühle", "der Baum → Bäume"] },
  mn_elr: { title: "Masc./neutros em -el, -er, -en → sem terminação", suffix: ["el", "er", "en"], types: ["0", "u"], rel: "quase sempre",
    text: "Masculinos e neutros terminados em -el, -er ou -en não ganham terminação no plural. Alguns masculinos ganham só o Umlaut (der Apfel → die Äpfel).",
    ex: ["der Lehrer → Lehrer", "das Fenster → Fenster", "der Vater → Väter"] },
  n_chen: { title: "-chen / -lein → sem mudança", suffix: ["chen", "lein"], types: ["0"], rel: "sempre",
    text: "Diminutivos em -chen e -lein são iguais no singular e no plural.",
    ex: ["das Mädchen → Mädchen", "das Brötchen → Brötchen"] },
  n_mono: { title: "Neutros curtos → -e ou ¨-er", types: ["e", "er", "uer"], rel: "geralmente",
    text: "Neutros de uma sílaba fazem o plural com -er (com Umlaut quando possível) ou com -e. Não há como prever qual dos dois: é preciso decorar. Exceções com -en: das Bett → Betten, das Ohr → Ohren.",
    ex: ["das Buch → Bücher", "das Kind → Kinder", "das Jahr → Jahre"] },
  weak_m: { title: "Masculinos fracos → -(e)n", suffix: ["ent", "ant", "ist", "e"], types: ["n"], rel: "sempre",
    text: "Masculinos da n-Deklination (pessoas e animais em -e, -ent, -ant, -ist, além de Mensch, Herr, Bär, Nachbar) fazem o plural com -(e)n.",
    ex: ["der Student → Studenten", "der Junge → Jungen", "der Mensch → Menschen"] },
  s_foreign: { title: "Vogal final e estrangeirismos → -s", types: ["s"], rel: "quase sempre",
    text: "Palavras terminadas em vogal (menos -e), siglas, abreviações e palavras emprestadas do inglês ou francês fazem o plural com -s.",
    ex: ["das Auto → Autos", "die Oma → Omas", "das Hotel → Hotels"] },
  latin: { title: "-um / -a → -en (troca a terminação)", suffix: ["um", "a"], types: ["x"], rel: "quase sempre",
    text: "Palavras de origem latina ou grega em -um ou -a trocam essa terminação por -en.",
    ex: ["das Museum → Museen", "das Thema → Themen", "die Firma → Firmen"] },
  m_or: { title: "-or → -en", suffix: "or", types: ["n"], rel: "quase sempre",
    text: "Masculinos de origem latina em -or fazem o plural com -en (e a sílaba forte muda: Mo-tor → Mo-to-ren).",
    ex: ["der Motor → Motoren", "der Doktor → Doktoren"] },
  m_ling: { title: "-ling, -ig, -ich → -e", suffix: ["ling", "ig", "ich"], types: ["e"], rel: "sempre",
    text: "Masculinos terminados em -ling, -ig e -ich fazem o plural com -e, sem Umlaut.",
    ex: ["der Schmetterling → Schmetterlinge", "der König → Könige"] },
  nis: { title: "-nis → -nisse", suffix: "nis", types: ["e"], rel: "sempre",
    text: "Palavras em -nis dobram o s e ganham -e: das Ergebnis → die Ergebnisse.",
    ex: ["das Zeugnis → Zeugnisse", "die Erlaubnis → Erlaubnisse"] },
  ment: { title: "-ment → -e", suffix: "ment", types: ["e"], rel: "quase sempre",
    text: "Palavras em -ment fazem o plural com -e. Exceção: anglicismos como das Apartment → Apartments.",
    ex: ["das Dokument → Dokumente", "der Moment → Momente"] },
  none: { title: "Plural irregular", types: [], rel: "memorize",
    text: "Este plural não segue um padrão útil. Aprenda sempre o substantivo com artigo E plural: der Bus, die Busse.",
    ex: [] },
};

window.PLURAL_WORDS = [
  /* -e → +n */
  { s: "Lampe", a: "die", p: "Lampen", pt: "luminária", r: "e_n" },
  { s: "Straße", a: "die", p: "Straßen", pt: "rua", r: "e_n" },
  { s: "Tasche", a: "die", p: "Taschen", pt: "bolsa", r: "e_n" },
  { s: "Blume", a: "die", p: "Blumen", pt: "flor", r: "e_n" },
  { s: "Sprache", a: "die", p: "Sprachen", pt: "língua, idioma", r: "e_n" },
  { s: "Katze", a: "die", p: "Katzen", pt: "gato", r: "e_n" },
  { s: "Woche", a: "die", p: "Wochen", pt: "semana", r: "e_n" },
  { s: "Schule", a: "die", p: "Schulen", pt: "escola", r: "e_n" },
  { s: "Küche", a: "die", p: "Küchen", pt: "cozinha", r: "e_n" },
  { s: "Kirche", a: "die", p: "Kirchen", pt: "igreja", r: "e_n" },
  { s: "Reise", a: "die", p: "Reisen", pt: "viagem", r: "e_n" },
  { s: "Farbe", a: "die", p: "Farben", pt: "cor", r: "e_n" },
  { s: "Tasse", a: "die", p: "Tassen", pt: "xícara", r: "e_n" },
  { s: "Frage", a: "die", p: "Fragen", pt: "pergunta", r: "e_n" },
  { s: "Auge", a: "das", p: "Augen", pt: "olho", r: "e_n", n: "Neutro, mas a regra do -e → -n vale para todos os gêneros." },
  { s: "Ende", a: "das", p: "Enden", pt: "fim, ponta", r: "e_n" },
  { s: "Interesse", a: "das", p: "Interessen", pt: "interesse", r: "e_n" },
  { s: "Name", a: "der", p: "Namen", pt: "nome", r: "e_n" },
  { s: "Gedanke", a: "der", p: "Gedanken", pt: "pensamento", r: "e_n" },
  { s: "Gebäude", a: "das", p: "Gebäude", pt: "prédio", r: "e_n", n: "Neutros com Ge-…-e não mudam no plural." },
  { s: "Gebirge", a: "das", p: "Gebirge", pt: "cordilheira", r: "e_n", n: "Neutros com Ge-…-e não mudam no plural." },

  /* sufixos femininos */
  { s: "Zeitung", a: "die", p: "Zeitungen", pt: "jornal", r: "f_suffix" },
  { s: "Wohnung", a: "die", p: "Wohnungen", pt: "apartamento", r: "f_suffix" },
  { s: "Rechnung", a: "die", p: "Rechnungen", pt: "conta (fatura)", r: "f_suffix" },
  { s: "Übung", a: "die", p: "Übungen", pt: "exercício", r: "f_suffix" },
  { s: "Möglichkeit", a: "die", p: "Möglichkeiten", pt: "possibilidade", r: "f_suffix" },
  { s: "Krankheit", a: "die", p: "Krankheiten", pt: "doença", r: "f_suffix" },
  { s: "Freundschaft", a: "die", p: "Freundschaften", pt: "amizade", r: "f_suffix" },
  { s: "Mannschaft", a: "die", p: "Mannschaften", pt: "equipe, time", r: "f_suffix" },
  { s: "Information", a: "die", p: "Informationen", pt: "informação", r: "f_suffix" },
  { s: "Station", a: "die", p: "Stationen", pt: "estação", r: "f_suffix" },
  { s: "Universität", a: "die", p: "Universitäten", pt: "universidade", r: "f_suffix" },
  { s: "Bäckerei", a: "die", p: "Bäckereien", pt: "padaria", r: "f_suffix" },
  { s: "Temperatur", a: "die", p: "Temperaturen", pt: "temperatura", r: "f_suffix" },
  { s: "Fabrik", a: "die", p: "Fabriken", pt: "fábrica", r: "f_suffix" },

  /* -in */
  { s: "Lehrerin", a: "die", p: "Lehrerinnen", pt: "professora", r: "f_in" },
  { s: "Ärztin", a: "die", p: "Ärztinnen", pt: "médica", r: "f_in" },
  { s: "Freundin", a: "die", p: "Freundinnen", pt: "amiga", r: "f_in" },
  { s: "Köchin", a: "die", p: "Köchinnen", pt: "cozinheira", r: "f_in" },
  { s: "Kollegin", a: "die", p: "Kolleginnen", pt: "colega (mulher)", r: "f_in" },

  /* femininos → -(e)n */
  { s: "Frau", a: "die", p: "Frauen", pt: "mulher", r: "f_en" },
  { s: "Tür", a: "die", p: "Türen", pt: "porta", r: "f_en" },
  { s: "Uhr", a: "die", p: "Uhren", pt: "relógio", r: "f_en" },
  { s: "Zahl", a: "die", p: "Zahlen", pt: "número", r: "f_en" },
  { s: "Zeit", a: "die", p: "Zeiten", pt: "tempo, época", r: "f_en" },
  { s: "Welt", a: "die", p: "Welten", pt: "mundo", r: "f_en" },
  { s: "Arbeit", a: "die", p: "Arbeiten", pt: "trabalho", r: "f_en" },
  { s: "Schwester", a: "die", p: "Schwestern", pt: "irmã", r: "f_en" },
  { s: "Gabel", a: "die", p: "Gabeln", pt: "garfo", r: "f_en" },
  { s: "Kartoffel", a: "die", p: "Kartoffeln", pt: "batata", r: "f_en" },
  { s: "Regel", a: "die", p: "Regeln", pt: "regra", r: "f_en" },
  { s: "Mutter", a: "die", p: "Mütter", pt: "mãe", r: "f_en", n: "Só duas palavras femininas fazem o plural apenas com Umlaut: Mütter e Töchter." },
  { s: "Tochter", a: "die", p: "Töchter", pt: "filha", r: "f_en", n: "Só duas palavras femininas fazem o plural apenas com Umlaut: Mütter e Töchter." },

  /* femininos curtos → ¨e */
  { s: "Hand", a: "die", p: "Hände", pt: "mão", r: "f_uml_e" },
  { s: "Stadt", a: "die", p: "Städte", pt: "cidade", r: "f_uml_e" },
  { s: "Nacht", a: "die", p: "Nächte", pt: "noite", r: "f_uml_e" },
  { s: "Maus", a: "die", p: "Mäuse", pt: "rato", r: "f_uml_e" },
  { s: "Wand", a: "die", p: "Wände", pt: "parede", r: "f_uml_e" },
  { s: "Wurst", a: "die", p: "Würste", pt: "salsicha", r: "f_uml_e" },
  { s: "Bank", a: "die", p: "Bänke", pt: "banco (de sentar)", r: "f_uml_e", n: "Cuidado: banco de dinheiro é die Bank → die Banken!" },
  { s: "Kuh", a: "die", p: "Kühe", pt: "vaca", r: "f_uml_e" },
  { s: "Nuss", a: "die", p: "Nüsse", pt: "noz", r: "f_uml_e" },
  { s: "Kunst", a: "die", p: "Künste", pt: "arte", r: "f_uml_e" },

  /* masculinos → -e / ¨e */
  { s: "Tag", a: "der", p: "Tage", pt: "dia", r: "m_e" },
  { s: "Hund", a: "der", p: "Hunde", pt: "cachorro", r: "m_e" },
  { s: "Tisch", a: "der", p: "Tische", pt: "mesa", r: "m_e" },
  { s: "Brief", a: "der", p: "Briefe", pt: "carta", r: "m_e" },
  { s: "Freund", a: "der", p: "Freunde", pt: "amigo", r: "m_e" },
  { s: "Schuh", a: "der", p: "Schuhe", pt: "sapato", r: "m_e" },
  { s: "Berg", a: "der", p: "Berge", pt: "montanha", r: "m_e" },
  { s: "Film", a: "der", p: "Filme", pt: "filme", r: "m_e" },
  { s: "Monat", a: "der", p: "Monate", pt: "mês", r: "m_e" },
  { s: "Abend", a: "der", p: "Abende", pt: "noite (início)", r: "m_e" },
  { s: "Stuhl", a: "der", p: "Stühle", pt: "cadeira", r: "m_e" },
  { s: "Baum", a: "der", p: "Bäume", pt: "árvore", r: "m_e" },
  { s: "Zug", a: "der", p: "Züge", pt: "trem", r: "m_e" },
  { s: "Fuß", a: "der", p: "Füße", pt: "pé", r: "m_e" },
  { s: "Kopf", a: "der", p: "Köpfe", pt: "cabeça", r: "m_e" },
  { s: "Platz", a: "der", p: "Plätze", pt: "lugar, praça", r: "m_e" },
  { s: "Sohn", a: "der", p: "Söhne", pt: "filho", r: "m_e" },
  { s: "Arzt", a: "der", p: "Ärzte", pt: "médico", r: "m_e" },
  { s: "Bahnhof", a: "der", p: "Bahnhöfe", pt: "estação de trem", r: "m_e" },
  { s: "Traum", a: "der", p: "Träume", pt: "sonho", r: "m_e" },
  { s: "Ball", a: "der", p: "Bälle", pt: "bola", r: "m_e" },
  { s: "Mann", a: "der", p: "Männer", pt: "homem", r: "m_e", n: "Exceção clássica: der Mann → die Männer." },
  { s: "Wald", a: "der", p: "Wälder", pt: "floresta", r: "m_e", n: "Exceção: der Wald → die Wälder." },
  { s: "Mund", a: "der", p: "Münder", pt: "boca", r: "m_e", n: "Exceção: der Mund → die Münder." },

  /* -el / -er / -en */
  { s: "Lehrer", a: "der", p: "Lehrer", pt: "professor", r: "mn_elr" },
  { s: "Computer", a: "der", p: "Computer", pt: "computador", r: "mn_elr" },
  { s: "Koffer", a: "der", p: "Koffer", pt: "mala", r: "mn_elr" },
  { s: "Löffel", a: "der", p: "Löffel", pt: "colher", r: "mn_elr" },
  { s: "Schlüssel", a: "der", p: "Schlüssel", pt: "chave", r: "mn_elr" },
  { s: "Onkel", a: "der", p: "Onkel", pt: "tio", r: "mn_elr" },
  { s: "Kuchen", a: "der", p: "Kuchen", pt: "bolo", r: "mn_elr" },
  { s: "Wagen", a: "der", p: "Wagen", pt: "carro, vagão", r: "mn_elr" },
  { s: "Fenster", a: "das", p: "Fenster", pt: "janela", r: "mn_elr" },
  { s: "Zimmer", a: "das", p: "Zimmer", pt: "quarto", r: "mn_elr" },
  { s: "Messer", a: "das", p: "Messer", pt: "faca", r: "mn_elr" },
  { s: "Theater", a: "das", p: "Theater", pt: "teatro", r: "mn_elr" },
  { s: "Apfel", a: "der", p: "Äpfel", pt: "maçã", r: "mn_elr" },
  { s: "Vater", a: "der", p: "Väter", pt: "pai", r: "mn_elr" },
  { s: "Bruder", a: "der", p: "Brüder", pt: "irmão", r: "mn_elr" },
  { s: "Garten", a: "der", p: "Gärten", pt: "jardim", r: "mn_elr" },
  { s: "Vogel", a: "der", p: "Vögel", pt: "pássaro", r: "mn_elr" },
  { s: "Mantel", a: "der", p: "Mäntel", pt: "casaco", r: "mn_elr" },
  { s: "Boden", a: "der", p: "Böden", pt: "chão", r: "mn_elr" },
  { s: "Laden", a: "der", p: "Läden", pt: "loja", r: "mn_elr" },
  { s: "Ofen", a: "der", p: "Öfen", pt: "forno", r: "mn_elr" },
  { s: "Bauer", a: "der", p: "Bauern", pt: "agricultor", r: "mn_elr", n: "der Bauer é masculino fraco (n-Deklination), por isso: die Bauern." },
  { s: "Muskel", a: "der", p: "Muskeln", pt: "músculo", r: "mn_elr", n: "Exceção: der Muskel → die Muskeln." },

  /* -chen / -lein */
  { s: "Mädchen", a: "das", p: "Mädchen", pt: "menina", r: "n_chen" },
  { s: "Brötchen", a: "das", p: "Brötchen", pt: "pãozinho", r: "n_chen" },
  { s: "Märchen", a: "das", p: "Märchen", pt: "conto de fadas", r: "n_chen" },
  { s: "Kätzchen", a: "das", p: "Kätzchen", pt: "gatinho", r: "n_chen" },
  { s: "Hähnchen", a: "das", p: "Hähnchen", pt: "frango", r: "n_chen" },
  { s: "Fräulein", a: "das", p: "Fräulein", pt: "senhorita", r: "n_chen" },

  /* neutros curtos */
  { s: "Haus", a: "das", p: "Häuser", pt: "casa", r: "n_mono" },
  { s: "Buch", a: "das", p: "Bücher", pt: "livro", r: "n_mono" },
  { s: "Kind", a: "das", p: "Kinder", pt: "criança", r: "n_mono" },
  { s: "Bild", a: "das", p: "Bilder", pt: "imagem, quadro", r: "n_mono" },
  { s: "Land", a: "das", p: "Länder", pt: "país", r: "n_mono" },
  { s: "Glas", a: "das", p: "Gläser", pt: "copo", r: "n_mono" },
  { s: "Dorf", a: "das", p: "Dörfer", pt: "vilarejo", r: "n_mono" },
  { s: "Ei", a: "das", p: "Eier", pt: "ovo", r: "n_mono" },
  { s: "Lied", a: "das", p: "Lieder", pt: "canção", r: "n_mono" },
  { s: "Rad", a: "das", p: "Räder", pt: "roda, bicicleta", r: "n_mono" },
  { s: "Blatt", a: "das", p: "Blätter", pt: "folha", r: "n_mono" },
  { s: "Dach", a: "das", p: "Dächer", pt: "telhado", r: "n_mono" },
  { s: "Jahr", a: "das", p: "Jahre", pt: "ano", r: "n_mono" },
  { s: "Brot", a: "das", p: "Brote", pt: "pão", r: "n_mono" },
  { s: "Tier", a: "das", p: "Tiere", pt: "animal", r: "n_mono" },
  { s: "Spiel", a: "das", p: "Spiele", pt: "jogo", r: "n_mono" },
  { s: "Heft", a: "das", p: "Hefte", pt: "caderno", r: "n_mono" },
  { s: "Bein", a: "das", p: "Beine", pt: "perna", r: "n_mono" },
  { s: "Schiff", a: "das", p: "Schiffe", pt: "navio", r: "n_mono" },
  { s: "Pferd", a: "das", p: "Pferde", pt: "cavalo", r: "n_mono" },
  { s: "Bett", a: "das", p: "Betten", pt: "cama", r: "n_mono", n: "Exceção: das Bett → die Betten." },
  { s: "Ohr", a: "das", p: "Ohren", pt: "orelha", r: "n_mono", n: "Exceção: das Ohr → die Ohren (como das Auge → die Augen)." },
  { s: "Hemd", a: "das", p: "Hemden", pt: "camisa", r: "n_mono", n: "Exceção: das Hemd → die Hemden." },

  /* masculinos fracos */
  { s: "Student", a: "der", p: "Studenten", pt: "estudante", r: "weak_m" },
  { s: "Präsident", a: "der", p: "Präsidenten", pt: "presidente", r: "weak_m" },
  { s: "Polizist", a: "der", p: "Polizisten", pt: "policial", r: "weak_m" },
  { s: "Tourist", a: "der", p: "Touristen", pt: "turista", r: "weak_m" },
  { s: "Elefant", a: "der", p: "Elefanten", pt: "elefante", r: "weak_m" },
  { s: "Mensch", a: "der", p: "Menschen", pt: "ser humano, pessoa", r: "weak_m" },
  { s: "Herr", a: "der", p: "Herren", pt: "senhor", r: "weak_m" },
  { s: "Nachbar", a: "der", p: "Nachbarn", pt: "vizinho", r: "weak_m" },
  { s: "Junge", a: "der", p: "Jungen", pt: "menino", r: "weak_m" },
  { s: "Kollege", a: "der", p: "Kollegen", pt: "colega", r: "weak_m" },
  { s: "Kunde", a: "der", p: "Kunden", pt: "cliente", r: "weak_m" },
  { s: "Löwe", a: "der", p: "Löwen", pt: "leão", r: "weak_m" },
  { s: "Affe", a: "der", p: "Affen", pt: "macaco", r: "weak_m" },

  /* -s */
  { s: "Auto", a: "das", p: "Autos", pt: "carro", r: "s_foreign" },
  { s: "Kino", a: "das", p: "Kinos", pt: "cinema", r: "s_foreign" },
  { s: "Foto", a: "das", p: "Fotos", pt: "foto", r: "s_foreign" },
  { s: "Radio", a: "das", p: "Radios", pt: "rádio", r: "s_foreign" },
  { s: "Büro", a: "das", p: "Büros", pt: "escritório", r: "s_foreign" },
  { s: "Oma", a: "die", p: "Omas", pt: "avó", r: "s_foreign" },
  { s: "Opa", a: "der", p: "Opas", pt: "avô", r: "s_foreign" },
  { s: "Baby", a: "das", p: "Babys", pt: "bebê", r: "s_foreign" },
  { s: "Handy", a: "das", p: "Handys", pt: "celular", r: "s_foreign" },
  { s: "Hotel", a: "das", p: "Hotels", pt: "hotel", r: "s_foreign", n: "Termina em -el, mas é palavra estrangeira: -s." },
  { s: "Restaurant", a: "das", p: "Restaurants", pt: "restaurante", r: "s_foreign" },
  { s: "Team", a: "das", p: "Teams", pt: "equipe", r: "s_foreign" },
  { s: "Café", a: "das", p: "Cafés", pt: "café (o lugar)", r: "s_foreign" },
  { s: "Sofa", a: "das", p: "Sofas", pt: "sofá", r: "s_foreign" },
  { s: "Party", a: "die", p: "Partys", pt: "festa", r: "s_foreign" },
  { s: "Ticket", a: "das", p: "Tickets", pt: "ingresso, bilhete", r: "s_foreign" },
  { s: "Job", a: "der", p: "Jobs", pt: "emprego, bico", r: "s_foreign" },
  { s: "Chef", a: "der", p: "Chefs", pt: "chefe", r: "s_foreign" },

  /* -um / -a */
  { s: "Museum", a: "das", p: "Museen", pt: "museu", r: "latin" },
  { s: "Zentrum", a: "das", p: "Zentren", pt: "centro", r: "latin" },
  { s: "Datum", a: "das", p: "Daten", pt: "data; (pl.) dados", r: "latin" },
  { s: "Studium", a: "das", p: "Studien", pt: "curso superior; (pl.) estudos", r: "latin" },
  { s: "Gymnasium", a: "das", p: "Gymnasien", pt: "escola secundária", r: "latin" },
  { s: "Album", a: "das", p: "Alben", pt: "álbum", r: "latin" },
  { s: "Thema", a: "das", p: "Themen", pt: "tema", r: "latin" },
  { s: "Firma", a: "die", p: "Firmen", pt: "empresa", r: "latin" },
  { s: "Drama", a: "das", p: "Dramen", pt: "drama", r: "latin" },

  /* -or */
  { s: "Motor", a: "der", p: "Motoren", pt: "motor", r: "m_or" },
  { s: "Doktor", a: "der", p: "Doktoren", pt: "doutor", r: "m_or" },
  { s: "Professor", a: "der", p: "Professoren", pt: "professor (universitário)", r: "m_or" },
  { s: "Autor", a: "der", p: "Autoren", pt: "autor", r: "m_or" },
  { s: "Traktor", a: "der", p: "Traktoren", pt: "trator", r: "m_or" },

  /* -ling / -ig / -ich */
  { s: "Schmetterling", a: "der", p: "Schmetterlinge", pt: "borboleta", r: "m_ling" },
  { s: "Lehrling", a: "der", p: "Lehrlinge", pt: "aprendiz", r: "m_ling" },
  { s: "Liebling", a: "der", p: "Lieblinge", pt: "favorito, querido", r: "m_ling" },
  { s: "König", a: "der", p: "Könige", pt: "rei", r: "m_ling" },
  { s: "Käfig", a: "der", p: "Käfige", pt: "gaiola", r: "m_ling" },
  { s: "Teppich", a: "der", p: "Teppiche", pt: "tapete", r: "m_ling" },

  /* -nis */
  { s: "Ergebnis", a: "das", p: "Ergebnisse", pt: "resultado", r: "nis" },
  { s: "Zeugnis", a: "das", p: "Zeugnisse", pt: "boletim, certificado", r: "nis" },
  { s: "Geheimnis", a: "das", p: "Geheimnisse", pt: "segredo", r: "nis" },
  { s: "Erlebnis", a: "das", p: "Erlebnisse", pt: "vivência", r: "nis" },
  { s: "Erlaubnis", a: "die", p: "Erlaubnisse", pt: "permissão", r: "nis" },
  { s: "Kenntnis", a: "die", p: "Kenntnisse", pt: "conhecimento", r: "nis" },

  /* -ment */
  { s: "Dokument", a: "das", p: "Dokumente", pt: "documento", r: "ment" },
  { s: "Instrument", a: "das", p: "Instrumente", pt: "instrumento", r: "ment" },
  { s: "Medikament", a: "das", p: "Medikamente", pt: "remédio", r: "ment" },
  { s: "Experiment", a: "das", p: "Experimente", pt: "experimento", r: "ment" },
  { s: "Moment", a: "der", p: "Momente", pt: "momento", r: "ment" },
  { s: "Apartment", a: "das", p: "Apartments", pt: "apartamento", r: "ment", n: "Anglicismo: segue o inglês e leva -s." },

  /* irregulares */
  { s: "Bus", a: "der", p: "Busse", pt: "ônibus", r: "none", n: "O s dobra: der Bus → die Busse." },
  { s: "Saal", a: "der", p: "Säle", pt: "salão", r: "none", n: "O aa vira um só ä: der Saal → die Säle." },
  { s: "Kaktus", a: "der", p: "Kakteen", pt: "cacto", r: "none" },

  /* ---------- vocabulário ampliado ---------- */
  { s: "Jacke", a: "die", p: "Jacken", pt: "jaqueta", r: "e_n" },
  { s: "Hose", a: "die", p: "Hosen", pt: "calça", r: "e_n" },
  { s: "Bluse", a: "die", p: "Blusen", pt: "blusa", r: "e_n" },
  { s: "Treppe", a: "die", p: "Treppen", pt: "escada", r: "e_n" },
  { s: "Karte", a: "die", p: "Karten", pt: "cartão, mapa", r: "e_n" },
  { s: "Wolke", a: "die", p: "Wolken", pt: "nuvem", r: "e_n" },
  { s: "Brücke", a: "die", p: "Brücken", pt: "ponte", r: "e_n" },
  { s: "Ecke", a: "die", p: "Ecken", pt: "esquina", r: "e_n" },
  { s: "Banane", a: "die", p: "Bananen", pt: "banana", r: "e_n" },
  { s: "Tomate", a: "die", p: "Tomaten", pt: "tomate", r: "e_n" },
  { s: "Zitrone", a: "die", p: "Zitronen", pt: "limão", r: "e_n" },
  { s: "Minute", a: "die", p: "Minuten", pt: "minuto", r: "e_n" },
  { s: "Stunde", a: "die", p: "Stunden", pt: "hora", r: "e_n" },
  { s: "Seite", a: "die", p: "Seiten", pt: "página", r: "e_n" },
  { s: "Flasche", a: "die", p: "Flaschen", pt: "garrafa", r: "e_n" },
  { s: "Adresse", a: "die", p: "Adressen", pt: "endereço", r: "e_n" },
  { s: "Idee", a: "die", p: "Ideen", pt: "ideia", r: "e_n" },
  { s: "Klasse", a: "die", p: "Klassen", pt: "turma", r: "e_n" },
  { s: "Socke", a: "die", p: "Socken", pt: "meia", r: "e_n" },
  { s: "Nase", a: "die", p: "Nasen", pt: "nariz", r: "e_n" },
  { s: "Pause", a: "die", p: "Pausen", pt: "pausa", r: "e_n" },
  { s: "Garage", a: "die", p: "Garagen", pt: "garagem", r: "e_n" },
  { s: "Gemüse", a: "das", p: "Gemüse", pt: "legume, verdura", r: "e_n", n: "Exceção: neutro com Ge-…-e, plural sem mudança." },
  { s: "Getreide", a: "das", p: "Getreide", pt: "cereal", r: "e_n", n: "Exceção: neutro com Ge-…-e." },
  { s: "Käse", a: "der", p: "Käse", pt: "queijo", r: "e_n", n: "Exceção: der Käse → die Käse (sem -n)." },
  { s: "Einladung", a: "die", p: "Einladungen", pt: "convite", r: "f_suffix" },
  { s: "Prüfung", a: "die", p: "Prüfungen", pt: "prova, exame", r: "f_suffix" },
  { s: "Lösung", a: "die", p: "Lösungen", pt: "solução", r: "f_suffix" },
  { s: "Bestellung", a: "die", p: "Bestellungen", pt: "pedido", r: "f_suffix" },
  { s: "Entscheidung", a: "die", p: "Entscheidungen", pt: "decisão", r: "f_suffix" },
  { s: "Richtung", a: "die", p: "Richtungen", pt: "direção", r: "f_suffix" },
  { s: "Gelegenheit", a: "die", p: "Gelegenheiten", pt: "oportunidade", r: "f_suffix" },
  { s: "Schwierigkeit", a: "die", p: "Schwierigkeiten", pt: "dificuldade", r: "f_suffix" },
  { s: "Sehenswürdigkeit", a: "die", p: "Sehenswürdigkeiten", pt: "ponto turístico", r: "f_suffix" },
  { s: "Eigenschaft", a: "die", p: "Eigenschaften", pt: "característica", r: "f_suffix" },
  { s: "Botschaft", a: "die", p: "Botschaften", pt: "embaixada", r: "f_suffix" },
  { s: "Lektion", a: "die", p: "Lektionen", pt: "lição", r: "f_suffix" },
  { s: "Region", a: "die", p: "Regionen", pt: "região", r: "f_suffix" },
  { s: "Situation", a: "die", p: "Situationen", pt: "situação", r: "f_suffix" },
  { s: "Aktivität", a: "die", p: "Aktivitäten", pt: "atividade", r: "f_suffix" },
  { s: "Spezialität", a: "die", p: "Spezialitäten", pt: "especialidade", r: "f_suffix" },
  { s: "Metzgerei", a: "die", p: "Metzgereien", pt: "açougue", r: "f_suffix" },
  { s: "Datei", a: "die", p: "Dateien", pt: "arquivo", r: "f_suffix" },
  { s: "Frisur", a: "die", p: "Frisuren", pt: "penteado", r: "f_suffix" },
  { s: "Klinik", a: "die", p: "Kliniken", pt: "clínica", r: "f_suffix" },
  { s: "Grafik", a: "die", p: "Grafiken", pt: "gráfico", r: "f_suffix" },
  { s: "Nachbarin", a: "die", p: "Nachbarinnen", pt: "vizinha", r: "f_in" },
  { s: "Verkäuferin", a: "die", p: "Verkäuferinnen", pt: "vendedora", r: "f_in" },
  { s: "Kellnerin", a: "die", p: "Kellnerinnen", pt: "garçonete", r: "f_in" },
  { s: "Schülerin", a: "die", p: "Schülerinnen", pt: "aluna", r: "f_in" },
  { s: "Sängerin", a: "die", p: "Sängerinnen", pt: "cantora", r: "f_in" },
  { s: "Königin", a: "die", p: "Königinnen", pt: "rainha", r: "f_in" },
  { s: "Chefin", a: "die", p: "Chefinnen", pt: "chefe (mulher)", r: "f_in" },
  { s: "Studentin", a: "die", p: "Studentinnen", pt: "estudante (mulher)", r: "f_in" },
  { s: "Antwort", a: "die", p: "Antworten", pt: "resposta", r: "f_en" },
  { s: "Fahrt", a: "die", p: "Fahrten", pt: "viagem, trajeto", r: "f_en" },
  { s: "Tafel", a: "die", p: "Tafeln", pt: "quadro (lousa)", r: "f_en" },
  { s: "Insel", a: "die", p: "Inseln", pt: "ilha", r: "f_en" },
  { s: "Nadel", a: "die", p: "Nadeln", pt: "agulha", r: "f_en" },
  { s: "Feder", a: "die", p: "Federn", pt: "pena", r: "f_en" },
  { s: "Mauer", a: "die", p: "Mauern", pt: "muro", r: "f_en" },
  { s: "Zwiebel", a: "die", p: "Zwiebeln", pt: "cebola", r: "f_en" },
  { s: "Schachtel", a: "die", p: "Schachteln", pt: "caixinha", r: "f_en" },
  { s: "Burg", a: "die", p: "Burgen", pt: "castelo", r: "f_en" },
  { s: "Schicht", a: "die", p: "Schichten", pt: "turno, camada", r: "f_en" },
  { s: "Pflicht", a: "die", p: "Pflichten", pt: "dever", r: "f_en" },
  { s: "Tat", a: "die", p: "Taten", pt: "ato, feito", r: "f_en" },
  { s: "Geburt", a: "die", p: "Geburten", pt: "nascimento", r: "f_en" },
  { s: "Bahn", a: "die", p: "Bahnen", pt: "trem, via", r: "f_en" },
  { s: "Form", a: "die", p: "Formen", pt: "forma", r: "f_en" },
  { s: "Bucht", a: "die", p: "Buchten", pt: "baía", r: "f_en" },
  { s: "Steuer", a: "die", p: "Steuern", pt: "imposto", r: "f_en" },
  { s: "Gans", a: "die", p: "Gänse", pt: "ganso", r: "f_uml_e" },
  { s: "Faust", a: "die", p: "Fäuste", pt: "punho", r: "f_uml_e" },
  { s: "Haut", a: "die", p: "Häute", pt: "pele", r: "f_uml_e" },
  { s: "Braut", a: "die", p: "Bräute", pt: "noiva", r: "f_uml_e" },
  { s: "Kraft", a: "die", p: "Kräfte", pt: "força", r: "f_uml_e" },
  { s: "Luft", a: "die", p: "Lüfte", pt: "ar", r: "f_uml_e" },
  { s: "Frucht", a: "die", p: "Früchte", pt: "fruta", r: "f_uml_e" },
  { s: "Angst", a: "die", p: "Ängste", pt: "medo", r: "f_uml_e" },
  { s: "Brust", a: "die", p: "Brüste", pt: "peito", r: "f_uml_e" },
  { s: "Schrank", a: "der", p: "Schränke", pt: "armário", r: "m_e" },
  { s: "Stein", a: "der", p: "Steine", pt: "pedra", r: "m_e" },
  { s: "Fisch", a: "der", p: "Fische", pt: "peixe", r: "m_e" },
  { s: "Arm", a: "der", p: "Arme", pt: "braço", r: "m_e" },
  { s: "Hals", a: "der", p: "Hälse", pt: "pescoço", r: "m_e" },
  { s: "Zahn", a: "der", p: "Zähne", pt: "dente", r: "m_e" },
  { s: "Bauch", a: "der", p: "Bäuche", pt: "barriga", r: "m_e" },
  { s: "Markt", a: "der", p: "Märkte", pt: "mercado", r: "m_e" },
  { s: "Satz", a: "der", p: "Sätze", pt: "frase", r: "m_e" },
  { s: "Saft", a: "der", p: "Säfte", pt: "suco", r: "m_e" },
  { s: "Hut", a: "der", p: "Hüte", pt: "chapéu", r: "m_e" },
  { s: "Rock", a: "der", p: "Röcke", pt: "saia", r: "m_e" },
  { s: "Fluss", a: "der", p: "Flüsse", pt: "rio", r: "m_e" },
  { s: "Schritt", a: "der", p: "Schritte", pt: "passo", r: "m_e" },
  { s: "Termin", a: "der", p: "Termine", pt: "compromisso", r: "m_e" },
  { s: "Weg", a: "der", p: "Wege", pt: "caminho", r: "m_e" },
  { s: "Preis", a: "der", p: "Preise", pt: "preço", r: "m_e" },
  { s: "Kurs", a: "der", p: "Kurse", pt: "curso", r: "m_e" },
  { s: "Hof", a: "der", p: "Höfe", pt: "pátio", r: "m_e" },
  { s: "Topf", a: "der", p: "Töpfe", pt: "panela", r: "m_e" },
  { s: "Witz", a: "der", p: "Witze", pt: "piada", r: "m_e" },
  { s: "Gast", a: "der", p: "Gäste", pt: "convidado", r: "m_e" },
  { s: "Sturm", a: "der", p: "Stürme", pt: "tempestade", r: "m_e" },
  { s: "Wunsch", a: "der", p: "Wünsche", pt: "desejo", r: "m_e" },
  { s: "Geist", a: "der", p: "Geister", pt: "espírito, fantasma", r: "m_e", n: "Exceção: der Geist → die Geister (-er)." },
  { s: "Gott", a: "der", p: "Götter", pt: "deus", r: "m_e", n: "Exceção: der Gott → die Götter." },
  { s: "Strauch", a: "der", p: "Sträucher", pt: "arbusto", r: "m_e", n: "Exceção: der Strauch → die Sträucher." },
  { s: "Mond", a: "der", p: "Monde", pt: "lua", r: "m_e" },
  { s: "Park", a: "der", p: "Parks", pt: "parque", r: "m_e", n: "Exceção: estrangeirismo, plural com -s." },
  { s: "Kellner", a: "der", p: "Kellner", pt: "garçom", r: "mn_elr" },
  { s: "Schüler", a: "der", p: "Schüler", pt: "aluno", r: "mn_elr" },
  { s: "Fernseher", a: "der", p: "Fernseher", pt: "televisor", r: "mn_elr" },
  { s: "Kugelschreiber", a: "der", p: "Kugelschreiber", pt: "caneta", r: "mn_elr" },
  { s: "Finger", a: "der", p: "Finger", pt: "dedo", r: "mn_elr" },
  { s: "Spiegel", a: "der", p: "Spiegel", pt: "espelho", r: "mn_elr" },
  { s: "Teller", a: "der", p: "Teller", pt: "prato", r: "mn_elr" },
  { s: "Enkel", a: "der", p: "Enkel", pt: "neto", r: "mn_elr" },
  { s: "Esel", a: "der", p: "Esel", pt: "burro", r: "mn_elr" },
  { s: "Rücken", a: "der", p: "Rücken", pt: "costas", r: "mn_elr" },
  { s: "Knochen", a: "der", p: "Knochen", pt: "osso", r: "mn_elr" },
  { s: "Kissen", a: "das", p: "Kissen", pt: "travesseiro", r: "mn_elr" },
  { s: "Zeichen", a: "das", p: "Zeichen", pt: "sinal", r: "mn_elr" },
  { s: "Wetter", a: "das", p: "Wetter", pt: "tempo (clima)", r: "mn_elr" },
  { s: "Ufer", a: "das", p: "Ufer", pt: "margem (rio)", r: "mn_elr" },
  { s: "Segel", a: "das", p: "Segel", pt: "vela (barco)", r: "mn_elr" },
  { s: "Mittel", a: "das", p: "Mittel", pt: "meio, remédio", r: "mn_elr" },
  { s: "Kloster", a: "das", p: "Klöster", pt: "mosteiro", r: "mn_elr" },
  { s: "Hammer", a: "der", p: "Hämmer", pt: "martelo", r: "mn_elr" },
  { s: "Nagel", a: "der", p: "Nägel", pt: "prego", r: "mn_elr" },
  { s: "Faden", a: "der", p: "Fäden", pt: "fio, linha", r: "mn_elr" },
  { s: "Schaden", a: "der", p: "Schäden", pt: "dano", r: "mn_elr" },
  { s: "Mangel", a: "der", p: "Mängel", pt: "falta, defeito", r: "mn_elr" },
  { s: "Graben", a: "der", p: "Gräben", pt: "vala", r: "mn_elr" },
  { s: "Würstchen", a: "das", p: "Würstchen", pt: "salsicha", r: "n_chen" },
  { s: "Plätzchen", a: "das", p: "Plätzchen", pt: "biscoito", r: "n_chen" },
  { s: "Kaninchen", a: "das", p: "Kaninchen", pt: "coelho", r: "n_chen" },
  { s: "Eichhörnchen", a: "das", p: "Eichhörnchen", pt: "esquilo", r: "n_chen" },
  { s: "Hündchen", a: "das", p: "Hündchen", pt: "cachorrinho", r: "n_chen" },
  { s: "Tischlein", a: "das", p: "Tischlein", pt: "mesinha", r: "n_chen" },
  { s: "Feld", a: "das", p: "Felder", pt: "campo", r: "n_mono" },
  { s: "Kleid", a: "das", p: "Kleider", pt: "vestido", r: "n_mono" },
  { s: "Lamm", a: "das", p: "Lämmer", pt: "cordeiro", r: "n_mono" },
  { s: "Huhn", a: "das", p: "Hühner", pt: "galinha", r: "n_mono" },
  { s: "Holz", a: "das", p: "Hölzer", pt: "madeira", r: "n_mono" },
  { s: "Wort", a: "das", p: "Wörter", pt: "palavra", r: "n_mono" },
  { s: "Schloss", a: "das", p: "Schlösser", pt: "castelo, fechadura", r: "n_mono" },
  { s: "Loch", a: "das", p: "Löcher", pt: "buraco", r: "n_mono" },
  { s: "Volk", a: "das", p: "Völker", pt: "povo", r: "n_mono" },
  { s: "Gras", a: "das", p: "Gräser", pt: "grama", r: "n_mono" },
  { s: "Amt", a: "das", p: "Ämter", pt: "repartição", r: "n_mono" },
  { s: "Boot", a: "das", p: "Boote", pt: "barco", r: "n_mono" },
  { s: "Haar", a: "das", p: "Haare", pt: "cabelo", r: "n_mono" },
  { s: "Ziel", a: "das", p: "Ziele", pt: "objetivo", r: "n_mono" },
  { s: "Schwein", a: "das", p: "Schweine", pt: "porco", r: "n_mono" },
  { s: "Meer", a: "das", p: "Meere", pt: "mar", r: "n_mono" },
  { s: "Netz", a: "das", p: "Netze", pt: "rede", r: "n_mono" },
  { s: "Assistent", a: "der", p: "Assistenten", pt: "assistente", r: "weak_m" },
  { s: "Patient", a: "der", p: "Patienten", pt: "paciente", r: "weak_m" },
  { s: "Praktikant", a: "der", p: "Praktikanten", pt: "estagiário", r: "weak_m" },
  { s: "Journalist", a: "der", p: "Journalisten", pt: "jornalista", r: "weak_m" },
  { s: "Pianist", a: "der", p: "Pianisten", pt: "pianista", r: "weak_m" },
  { s: "Franzose", a: "der", p: "Franzosen", pt: "francês", r: "weak_m" },
  { s: "Experte", a: "der", p: "Experten", pt: "especialista", r: "weak_m" },
  { s: "Zeuge", a: "der", p: "Zeugen", pt: "testemunha", r: "weak_m" },
  { s: "Neffe", a: "der", p: "Neffen", pt: "sobrinho", r: "weak_m" },
  { s: "Hase", a: "der", p: "Hasen", pt: "lebre", r: "weak_m" },
  { s: "Bär", a: "der", p: "Bären", pt: "urso", r: "weak_m" },
  { s: "Held", a: "der", p: "Helden", pt: "herói", r: "weak_m" },
  { s: "Prinz", a: "der", p: "Prinzen", pt: "príncipe", r: "weak_m" },
  { s: "Kamera", a: "die", p: "Kameras", pt: "câmera", r: "s_foreign" },
  { s: "Pizza", a: "die", p: "Pizzas", pt: "pizza", r: "s_foreign", n: "Também existe Pizzen." },
  { s: "Taxi", a: "das", p: "Taxis", pt: "táxi", r: "s_foreign" },
  { s: "Video", a: "das", p: "Videos", pt: "vídeo", r: "s_foreign" },
  { s: "Kilo", a: "das", p: "Kilos", pt: "quilo", r: "s_foreign" },
  { s: "Hobby", a: "das", p: "Hobbys", pt: "hobby", r: "s_foreign" },
  { s: "Laptop", a: "der", p: "Laptops", pt: "notebook", r: "s_foreign" },
  { s: "Club", a: "der", p: "Clubs", pt: "clube", r: "s_foreign" },
  { s: "Bonbon", a: "das", p: "Bonbons", pt: "bala", r: "s_foreign" },
  { s: "Mail", a: "die", p: "Mails", pt: "e-mail", r: "s_foreign" },
  { s: "Shirt", a: "das", p: "Shirts", pt: "camiseta", r: "s_foreign" },
  { s: "Song", a: "der", p: "Songs", pt: "música", r: "s_foreign" },
  { s: "Tipp", a: "der", p: "Tipps", pt: "dica", r: "s_foreign" },
  { s: "Kiosk", a: "der", p: "Kioske", pt: "banca de jornal", r: "s_foreign", n: "Exceção: der Kiosk → die Kioske." },
  { s: "Aquarium", a: "das", p: "Aquarien", pt: "aquário", r: "latin" },
  { s: "Stadium", a: "das", p: "Stadien", pt: "estádio (fase)", r: "latin" },
  { s: "Stipendium", a: "das", p: "Stipendien", pt: "bolsa de estudos", r: "latin" },
  { s: "Ministerium", a: "das", p: "Ministerien", pt: "ministério", r: "latin" },
  { s: "Visum", a: "das", p: "Visa", pt: "visto", r: "latin", n: "Exceção: das Visum → die Visa (também Visen)." },
  { s: "Villa", a: "die", p: "Villen", pt: "mansão", r: "latin" },
  { s: "Schema", a: "das", p: "Schemata", pt: "esquema", r: "latin", n: "Exceção: das Schema → die Schemata (também Schemas)." },
  { s: "Monitor", a: "der", p: "Monitore", pt: "monitor", r: "m_or" },
  { s: "Direktor", a: "der", p: "Direktoren", pt: "diretor", r: "m_or" },
  { s: "Moderator", a: "der", p: "Moderatoren", pt: "apresentador", r: "m_or" },
  { s: "Faktor", a: "der", p: "Faktoren", pt: "fator", r: "m_or" },
  { s: "Ventilator", a: "der", p: "Ventilatoren", pt: "ventilador", r: "m_or" },
  { s: "Zwilling", a: "der", p: "Zwillinge", pt: "gêmeo", r: "m_ling" },
  { s: "Flüchtling", a: "der", p: "Flüchtlinge", pt: "refugiado", r: "m_ling" },
  { s: "Frühling", a: "der", p: "Frühlinge", pt: "primavera", r: "m_ling" },
  { s: "Hindernis", a: "das", p: "Hindernisse", pt: "obstáculo", r: "nis" },
  { s: "Ereignis", a: "das", p: "Ereignisse", pt: "acontecimento", r: "nis" },
  { s: "Bedürfnis", a: "das", p: "Bedürfnisse", pt: "necessidade", r: "nis" },
  { s: "Gefängnis", a: "das", p: "Gefängnisse", pt: "prisão", r: "nis" },
  { s: "Verhältnis", a: "das", p: "Verhältnisse", pt: "relação", r: "nis" },
  { s: "Element", a: "das", p: "Elemente", pt: "elemento", r: "ment" },
  { s: "Argument", a: "das", p: "Argumente", pt: "argumento", r: "ment" },
  { s: "Kompliment", a: "das", p: "Komplimente", pt: "elogio", r: "ment" },
  { s: "Parlament", a: "das", p: "Parlamente", pt: "parlamento", r: "ment" },
  { s: "Problem", a: "das", p: "Probleme", pt: "problema", r: "none" },
  { s: "Regal", a: "das", p: "Regale", pt: "estante", r: "none" },
  { s: "Geschäft", a: "das", p: "Geschäfte", pt: "loja", r: "none" },
  { s: "Gesicht", a: "das", p: "Gesichter", pt: "rosto", r: "none" },
  { s: "Gespräch", a: "das", p: "Gespräche", pt: "conversa", r: "none" },
  { s: "Geschenk", a: "das", p: "Geschenke", pt: "presente", r: "none" },
  { s: "Getränk", a: "das", p: "Getränke", pt: "bebida", r: "none" },
  { s: "Gefühl", a: "das", p: "Gefühle", pt: "sentimento", r: "none" },
  { s: "Gesetz", a: "das", p: "Gesetze", pt: "lei", r: "none" },
  { s: "Gerät", a: "das", p: "Geräte", pt: "aparelho", r: "none" },
  { s: "Ausweis", a: "der", p: "Ausweise", pt: "documento de identidade", r: "m_e" },
  { s: "Urlaub", a: "der", p: "Urlaube", pt: "férias", r: "m_e" },
  { s: "Salat", a: "der", p: "Salate", pt: "salada", r: "m_e" },
  { s: "Pullover", a: "der", p: "Pullover", pt: "suéter", r: "mn_elr" },
  { s: "Rucksack", a: "der", p: "Rucksäcke", pt: "mochila", r: "m_e" },
  { s: "Kühlschrank", a: "der", p: "Kühlschränke", pt: "geladeira", r: "m_e" },
  { s: "Flughafen", a: "der", p: "Flughäfen", pt: "aeroporto", r: "mn_elr" },
  { s: "Krankenhaus", a: "das", p: "Krankenhäuser", pt: "hospital", r: "n_mono" },
  { s: "Fahrrad", a: "das", p: "Fahrräder", pt: "bicicleta", r: "n_mono" },
  { s: "Wörterbuch", a: "das", p: "Wörterbücher", pt: "dicionário", r: "n_mono" },
  { s: "Schwimmbad", a: "das", p: "Schwimmbäder", pt: "piscina", r: "n_mono" },
  { s: "Bad", a: "das", p: "Bäder", pt: "banheiro", r: "n_mono" },
  { s: "Rathaus", a: "das", p: "Rathäuser", pt: "prefeitura", r: "n_mono" },
];

/*
 * Lógica pura do plural (sem DOM): tipo de plural, Umlaut e geração de
 * alternativas erradas plausíveis.
 */
window.PluralLogic = (() => {
  const UML = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };
  const STEM_ENDINGS = ["chen", "lein", "er", "el", "en", "e"];

  // Aplica Umlaut na vogal do radical (ignora terminações -er/-el/-en/-e).
  function umlaut(word) {
    let end = word.length;
    for (const suf of STEM_ENDINGS) {
      if (word.endsWith(suf) && word.length - suf.length >= 2) { end = word.length - suf.length; break; }
    }
    for (let i = end - 1; i >= 0; i--) {
      const c = word[i], prev = word[i - 1] || "";
      if (!(c in UML)) continue;
      if (i === word.length - 1) continue;                           // vogal final (Oma, Auto)
      const lc = c.toLowerCase(), lp = prev.toLowerCase();
      if (lc === "u" && (lp === "e" || lp === "q")) continue;      // eu, qu
      if (lc === "u" && lp === "a") return word.slice(0, i - 1) + UML[prev] + "u" + word.slice(i + 1); // au → äu
      if (lc === "a" && lp === "a") return word.slice(0, i - 1) + UML[prev] + word.slice(i + 1);       // aa → ä
      return word.slice(0, i) + UML[c] + word.slice(i + 1);
    }
    return word;
  }

  function typeOf(w) {
    const s = w.s, p = w.p, U = umlaut(s);
    if (p === s) return "0";
    if (U !== s && p === U) return "u";
    if (p === s + "e" || p === s + "se") return "e";
    if (U !== s && p === U + "e") return "ue";
    if (p === s + "er") return "er";
    if (U !== s && p === U + "er") return "uer";
    if (p === s + "n" || p === s + "en" || p === s + "nen") return "n";
    if (p === s + "s") return "s";
    return "x";
  }

  // Todas as formas de plural "possíveis" para o singular.
  function candidates(s) {
    const latin = /(um|a)$/.test(s) && s.length >= 5;
    const U = latin ? s : umlaut(s); // Umlaut em palavra latina não convence
    const out = new Set();
    const endsE = /e$/.test(s);
    const endsElr = /(el|er|en)$/.test(s);
    out.add(s);
    if (U !== s) out.add(U);
    if (!endsE) { out.add(s + "e"); if (U !== s) out.add(U + "e"); }
    out.add(endsE || endsElr ? s + "n" : s + "en");
    if (!endsE && !endsElr) { out.add(s + "er"); if (U !== s) out.add(U + "er"); }
    if (endsE) out.add(s + "r");
    out.add(s + "s");
    if (/in$/.test(s)) out.add(s + "nen");
    if (/nis$/.test(s)) out.add(s + "se");
    if (/s$/.test(s) && !/nis$/.test(s)) out.add(s + "se");
    if (latin) out.add(s.replace(/(um|a)$/, "en"));
    return [...out];
  }

  // Formas geradas que são palavras reais com outro sentido.
  const BLOCK = new Set(["Busen"]);

  // n alternativas erradas + a correta, embaralhadas.
  function options(w, n = 4, rand = Math.random) {
    const wrong = candidates(w.s).filter((f) => f !== w.p && !BLOCK.has(f));
    for (let i = wrong.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
    }
    const opts = [w.p, ...wrong.slice(0, n - 1)];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return opts;
  }

  // Marca as letras do plural que diferem do singular.
  function diffParts(s, p) {
    const parts = [];
    for (let i = 0; i < p.length; i++) {
      const changed = i >= s.length || p[i] !== s[i];
      const last = parts[parts.length - 1];
      if (last && last.changed === changed) last.text += p[i];
      else parts.push({ text: p[i], changed });
    }
    return parts;
  }

  return { umlaut, typeOf, candidates, options, diffParts };
})();
