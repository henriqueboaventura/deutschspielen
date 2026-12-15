# Deutschspielen

Plataforma de jogos para aprender alemão. Site estático, sem build: abra `index.html` no navegador.

## Estrutura

```
index.html            # seleção de jogos (hub)
assets/base.css       # tokens de design compartilhados (cores der/die/das, fontes, botões)
assets/games.js       # registro de jogos exibidos no hub
assets/game.css       # layout comum dos jogos (HUD, card, feedback, fim de rodada)
assets/kit.js         # window.DS: storage, pronúncia em alemão, efeitos
assets/quiz.js        # motor de quiz (DS.quiz): telas, pontuação, feedback com regra, fim de rodada
assets/quiz.css       # formatos: digitar, tabela, dois passos, blocos, relógio, cena
games/artikel/        # Jogo 01 — Der · Die · Das
  data.js             # regras de gênero (RULES) e vocabulário (WORDS)
  game.js
games/plural/         # Jogo 02 — Plural
  data.js             # regras de plural, vocabulário e PluralLogic (Umlaut, alternativas)
  game.js
  plural.css
games/faelle/         # Jogo 03 — Casos (digitar)
games/praepositionen/ # Jogo 04 — Preposições (cena + frases)
games/konjugation/    # Jogo 05 — Conjugação (tabela)
games/perfekt/        # Jogo 06 — Perfekt (dois passos)
games/satzbau/        # Jogo 07 — Ordem da frase (blocos)
games/uhrzeit/        # Jogo 08 — Horas (relógio interativo)
games/zahlen/         # Jogo 09 — Números (ouvir, ler, escrever; anos e preços)
```

Os jogos 03–09 usam o motor `assets/quiz.js`: cada `game.js` só descreve os itens
(`pool`), a pergunta, a forma de responder (`options`, `mountInput` ou `inputFor`)
e a regra mostrada no erro (`explain`). A página é só `<div id="app">` + scripts.
Seletores extras na tela inicial (como a faixa de números do jogo 09) vêm de `filters`.
Veja o comentário no topo do `quiz.js`.

## App no celular (PWA)

O site funciona como app: no iPhone, abra no Safari, toque em Compartilhar → **Adicionar à Tela de Início**.
Depois da primeira visita ele funciona offline.

```
manifest.webmanifest  # nome, cores e ícones do app
sw.js                 # service worker: cache offline (lista PRECACHE + VERSION)
assets/pwa.js         # registra o service worker e mostra a dica de instalação no iPhone
assets/icons/         # ícones (apple-touch-icon, 192, 512, maskable, favicon) e telas de abertura do iPhone
```

Atualizações chegam na segunda abertura do app: a primeira abre pelo cache e baixa a versão nova em segundo plano.
Os ícones são gerados a partir de `assets/icons/icon.svg`.

## Adicionar um jogo

1. Crie `games/<id>/index.html` (reaproveite `base.css`, `game.css` e `kit.js` de `../../assets/`).
   Copie também o bloco de `<meta>`/`<link>` do PWA do `<head>` de um jogo existente e o `<script src="../../assets/pwa.js">` antes de `</body>`.
2. Adicione uma entrada em `assets/games.js` com `status: "ready"`.
3. Inclua os arquivos do jogo em `PRECACHE` no `sw.js` e aumente `VERSION`.

## Adicionar palavras ao Der · Die · Das

Em `games/artikel/data.js`, adicione `{ w, a, pt, r, n? }` em `WORDS`.
Se o artigo da palavra for diferente do artigo da regra `r`, ela vira exceção automaticamente.

## Adicionar palavras ao Plural

Em `games/plural/data.js`, adicione `{ s, a, p, pt, r, n? }` em `PLURAL_WORDS`.
O tipo de plural é calculado sozinho; se não bater com os `types` da regra, vira exceção.
