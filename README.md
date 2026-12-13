# Deutschspielen

Plataforma de jogos para aprender alemão. Site estático, sem build: abra `index.html` no navegador.

## Estrutura

```
index.html            # seleção de jogos (hub)
assets/base.css       # tokens de design compartilhados (cores der/die/das, fontes, botões)
assets/games.js       # registro de jogos exibidos no hub
games/artikel/        # Jogo 01 — Der · Die · Das
  data.js             # regras de gênero (RULES) e vocabulário (WORDS)
  game.js             # lógica do jogo
  style.css
```

## Adicionar um jogo

1. Crie `games/<id>/index.html` (reaproveite `../../assets/base.css`).
2. Adicione uma entrada em `assets/games.js` com `status: "ready"`.

## Adicionar palavras ao Der · Die · Das

Em `games/artikel/data.js`, adicione `{ w, a, pt, r, n? }` em `WORDS`.
Se o artigo da palavra for diferente do artigo da regra `r`, ela vira exceção automaticamente.
