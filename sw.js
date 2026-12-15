/*
 * Service worker do Deutschspielen: deixa os jogos funcionando offline.
 *
 * - Arquivos do site: abre na hora pelo cache e busca a versão nova em segundo
 *   plano (a atualização aparece na próxima vez que o app abrir).
 * - Fontes do Google: guardadas no cache na primeira visita.
 *
 * Ao adicionar um jogo, inclua os arquivos dele em PRECACHE e aumente VERSION.
 */
const VERSION = "v9";
const CACHE = `deutschspielen-${VERSION}`;
const FONT_CACHE = "deutschspielen-fonts";
const FONTS_CSS =
  "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=JetBrains+Mono:wght@500;700&display=swap";

const PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/base.css",
  "assets/game.css",
  "assets/games.js",
  "assets/kit.js",
  "assets/quiz.js",
  "assets/quiz.css",
  "assets/pwa.js",
  "assets/icons/icon.svg",
  "assets/icons/favicon-32.png",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "games/artikel/index.html",
  "games/artikel/data.js",
  "games/artikel/game.js",
  "games/plural/index.html",
  "games/plural/data.js",
  "games/plural/game.js",
  "games/plural/plural.css",
  "games/faelle/index.html",
  "games/faelle/game.js",
  "games/praepositionen/index.html",
  "games/praepositionen/game.js",
  "games/konjugation/index.html",
  "games/konjugation/game.js",
  "games/perfekt/index.html",
  "games/perfekt/game.js",
  "games/satzbau/index.html",
  "games/satzbau/game.js",
  "games/uhrzeit/index.html",
  "games/uhrzeit/game.js",
  "games/zahlen/index.html",
  "games/zahlen/game.js",
  "games/zahlen/zahlen.css",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(PRECACHE.map((p) => new Request(p, { cache: "reload" })));
      await cacheFonts().catch(() => {});
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [CACHE, FONT_CACHE];
      for (const key of await caches.keys()) {
        if (!keep.includes(key)) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === "https://fonts.gstatic.com" || url.origin === "https://fonts.googleapis.com") {
    event.respondWith(fontFirst(req));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(event, req));
  }
});

async function staleWhileRevalidate(event, req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const res = await network;
  if (res) return res;
  if (req.mode === "navigate") {
    const home = await cache.match("index.html");
    if (home) return home;
  }
  return Response.error();
}

async function fontFirst(req) {
  const cache = await caches.open(FONT_CACHE);
  const cached = await cache.match(req, { ignoreVary: true });
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === "opaque") cache.put(req, res.clone());
    return res;
  } catch {
    return Response.error();
  }
}

// Guarda o CSS das fontes e os arquivos de fonte que ele aponta, para que o
// visual fique igual mesmo sem internet.
async function cacheFonts() {
  const cache = await caches.open(FONT_CACHE);
  const res = await fetch(FONTS_CSS, { mode: "cors" });
  if (!res.ok) return;
  const css = await res.clone().text();
  await cache.put(FONTS_CSS, res);
  const urls = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map((m) => m[1]);
  await Promise.all(
    urls.map(async (u) => {
      if (await cache.match(u)) return;
      const f = await fetch(u, { mode: "cors" });
      if (f.ok) await cache.put(u, f);
    })
  );
}
