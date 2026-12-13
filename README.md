# Deutschspielen

Plataforma de jogos para aprender alemão. Site estático, sem build: abra `index.html` no navegador.

## Estrutura

```
index.html            # seleção de jogos (hub)
assets/base.css       # tokens de design compartilhados (cores der/die/das, fontes, botões)
assets/games.js       # registro de jogos exibidos no hub
assets/game.css       # layout comum dos jogos (HUD, card, feedback, fim de rodada)
assets/kit.js         # window.DS: storage, pronúncia em alemão, efeitos
games/artikel/        # Jogo 01 — Der · Die · Das
  data.js             # regras de gênero (RULES) e vocabulário (WORDS)
  game.js
games/plural/         # Jogo 02 — Plural
  data.js             # regras de plural, vocabulário e PluralLogic (Umlaut, alternativas)
  game.js
  plural.css
```

## Adicionar um jogo

1. Crie `games/<id>/index.html` (reaproveite `base.css`, `game.css` e `kit.js` de `../../assets/`).
2. Adicione uma entrada em `assets/games.js` com `status: "ready"`.

## Adicionar palavras ao Der · Die · Das

Em `games/artikel/data.js`, adicione `{ w, a, pt, r, n? }` em `WORDS`.
Se o artigo da palavra for diferente do artigo da regra `r`, ela vira exceção automaticamente.

## Adicionar palavras ao Plural

Em `games/plural/data.js`, adicione `{ s, a, p, pt, r, n? }` em `PLURAL_WORDS`.
O tipo de plural é calculado sozinho; se não bater com os `types` da regra, vira exceção.
