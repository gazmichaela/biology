/**
 * ServiceWorker - Offline přístup a správa cache webu
 *
 * Při instalaci si předem ukládá do cache základní soubory (stránky, scripty, CSS a jejich zdroje) a za běhu obsluhuje požadavky podle typu zdroje.
 * Zajišťuje omezení velikosti a mazání starých cache, předem ukládání obrázků a offline verzi webu.
 *
 * @fileoverview Service worker pro offline přístup a cachování webu
 * @author Michaela Gažová
 * @version 4.0.5
 * @since 2025-09-08
 * @updated 2026-11-21
 * @license MIT
 */



const CONFIG = {
  // Změna verze vytvoří nové cache, při aktivaci se staré smažou
  version: "4.0.5",
  cachePrefix: "systemova-biologie",
  maxEntries: {
    pages: 100,
    assets: 200,
    images: 1000,
    runtime: 50,
    pdfs: 50,
  },
  pageTimeout: 3000,
  assetTimeout: 6000,
  imageConcurrency: 4,
};

const CACHE_NAMES = {
  core: `${CONFIG.cachePrefix}-core-v${CONFIG.version}`,
  pages: `${CONFIG.cachePrefix}-pages-v${CONFIG.version}`,
  assets: `${CONFIG.cachePrefix}-assets-v${CONFIG.version}`,
  images: `${CONFIG.cachePrefix}-images-v${CONFIG.version}`,
  runtime: `${CONFIG.cachePrefix}-runtime-v${CONFIG.version}`,
  // PDF cache nemají verzi, aby se velké soubory při aktualizaci service workeru nestahovaly znovu
  pdfs: `${CONFIG.cachePrefix}-pdfs`,
};

const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./css/navigation-desktop.css",
  "./css/navigation-mobile.css",
  "./css/sticky-header.css",
  "./css/responsiveness.css",
  "./css/focus-outline.css",
  "./css/img.css",
  "./css/flashcard.css",
  "./css/pdf.css",
  "./css/quiz.css",
  "./js/dropdowns.js",
  "./js/active-menu.js",
  "./js/cookies.js",
  "./js/dark-mode.js",
  "./js/sticky-header.js",
  "./js/responsiveness.js",
  "./js/focus-outline.js",
  "./js/source.js",
  "./js/img-zoom.js",
  "./js/pdf.js",
  "./js/quiz.js",
  "./js/flashcard.js",
  "./js/tooltips.js",
  "./favicon/web-logo-192x192.png",
  "./favicon/web-logo-180x180-apple-touch.png",
  "./favicon/web-logo-120x120-apple-touch.png",
  "./favicon/web-logo-32x32.png",
  "./favicon/web-logo-64x64-48x48-32x32-16x16.ico",
  "./favicon/web-logo-512x512.png",
];

const PAGES_TO_CACHE = [
  "./introduction.html",
  "./basic-principles.html",
  "./system-approach.html",
  "./system-thinking.html",
  "./system-theory.html",
  "./life-properties.html",
  "./life-origin.html",
  "./human.html",
  "./cell.html",
  "./tissues.html",
  "./organ-system.html",
  "./genetics.html",
  "./environment.html",
  "./ecology-introduction.html",
  "./ecosystems.html",
  "./environmental-protection.html",
  "./climate-change.html",
  "./personal-data.html",
  "./sidemap.html",
];

const IMAGE_REGEX = /\.(jpg|jpeg|png|gif|webp|avif|svg|ico)$/i;
const ASSET_REGEX = /\.(css|js|woff2?|ttf|eot)$/i;
const PDF_REGEX = /\.pdf$/i;

// Brání spuštění dvou stahování obrázků najednou
let imagesPrecaching = false;

function logError(...args) {
  console.error(`[SW v${CONFIG.version}]`, ...args);
}

// Fetch sám timeout nemá, proto ho omezujeme vlastním časovačem
function fetchWithTimeout(request, timeout) {
  return Promise.race([
    fetch(request),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Network timeout")), timeout),
    ),
  ]);
}

async function cacheAll(cacheName, urls) {
  const cache = await caches.open(cacheName);
  // Chybějící soubor nesmí zrušit instalaci celého service workera
  const results = await Promise.allSettled(
    // Obejdeme HTTP cache prohlížeče, aby se do naší cache nedostala stará verze
    urls.map((url) => cache.add(new Request(url, { cache: "reload" }))),
  );
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      logError("Precache selhal:", urls[i], result.reason);
    }
  });
}

// Fonty a obrázky, které jsou odkazovány v CSS, z něj vytáhneme
async function precacheCssResources() {
  const coreCache = await caches.open(CACHE_NAMES.core);
  const urlRegex = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  const assets = new Set();
  const images = new Set();

  for (const file of CORE_FILES.filter((file) => file.endsWith(".css"))) {
    const cssUrl = new URL(file, self.registration.scope).href;
    const response = await coreCache.match(cssUrl);
    if (!response) continue;

    const css = await response.clone().text();
    let match;
    urlRegex.lastIndex = 0;

    while ((match = urlRegex.exec(css))) {
      const value = match[1].trim();
      if (value.startsWith("data:") || value.startsWith("#")) continue;
      try {
        const url = new URL(value, cssUrl);
        if (url.origin !== self.location.origin) continue;
        url.hash = "";
        if (IMAGE_REGEX.test(url.pathname)) images.add(url.href);
        else if (ASSET_REGEX.test(url.pathname)) assets.add(url.href);
      } catch (error) {
        // neplatná URL se přeskočí
      }
    }
  }

  await cacheAll(CACHE_NAMES.assets, [...assets]);
  await cacheAll(CACHE_NAMES.images, [...images]);
}

// Pokud soubor není v preferované cache, hledáme ho i v ostatních, aby offline web fungoval co nejlépe
async function matchCurrent(request, preferredName, options = {}) {
  const preferred = await caches.open(preferredName);
  const hit = await preferred.match(request, options);
  if (hit) return hit;

  for (const name of Object.values(CACHE_NAMES)) {
    if (name === preferredName) continue;
    const cache = await caches.open(name);
    const found = await cache.match(request, options);
    if (found) return found;
  }
  return undefined;
}

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    const toDelete = keys.slice(0, keys.length - maxEntries);
    await Promise.all(toDelete.map((req) => cache.delete(req)));
  } catch (error) {
    logError("trimCache error:", error);
  }
}

function saveToCache(event, cacheName, request, response, maxEntries) {
  const task = (async () => {
    try {
      if (!response || response.status !== 200) return;
      const cache = await caches.open(cacheName);
      await cache.put(request, response);
      await trimCache(cacheName, maxEntries);
    } catch (error) {
      logError("Uložení do cache selhalo:", request.url, error);
    }
  })();

  try {
    event.waitUntil(task);
  } catch (error) {
    // event skončil, uložení doběhne i tak
  }
}

async function cacheFirstImage(event, request, cacheName, maxEntries) {
  const cached = await matchCurrent(request, cacheName);
  if (cached) return cached;

  const response = await fetch(request.clone());
  if (response && response.ok) {
    saveToCache(event, cacheName, request, response.clone(), maxEntries);
  }
  return response;
}

async function staleWhileRevalidate(event, request, cacheName, maxEntries) {
  const cached = await matchCurrent(request, cacheName);

  const networkUpdate = fetchWithTimeout(request.clone(), CONFIG.assetTimeout)
    .then((response) => {
      if (response && response.ok) {
        saveToCache(event, cacheName, request, response.clone(), maxEntries);
      }
      return response;
    })
    .catch(() => null);

  // Uloženou verzi vrátíme hned a na pozadí ji aktualizujeme pro příští návštěvu
  if (cached) {
    try {
      event.waitUntil(networkUpdate);
    } catch (error) {
      // nevadí
    }
    return cached;
  }

  const fresh = await networkUpdate;
  if (fresh) return fresh;
  throw new Error("Nic v cache ani na síti pro " + request.url);
}

// Cache neumí odpovědi na Range požadavky, bez Accept-Ranges prohlížeč vezme celý soubor
function withoutRanges(response) {
  const headers = new Headers(response.headers);
  headers.delete("Accept-Ranges");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function pdfStaleWhileRevalidate(event, request, cacheName, maxEntries) {
  const key = new URL(request.url);
  // Parametry v URL ignorujeme, aby se jedno PDF neukládalo vícekrát
  key.search = "";
  const cache = await caches.open(cacheName);
  const cached = await cache.match(key.href);

  const networkUpdate = fetch(key.href, { cache: "no-cache" })
    .then((response) => {
      if (!response || response.status !== 200) return response;
      const plain = withoutRanges(response);
      saveToCache(
        event,
        cacheName,
        new Request(key.href),
        plain.clone(),
        maxEntries,
      );
      return plain;
    })
    .catch(() => null);

  if (cached) {
    try {
      event.waitUntil(networkUpdate);
    } catch (error) {
      // nevadí
    }
    return cached;
  }

  const fresh = await networkUpdate;
  if (fresh) return fresh;
  throw new Error("Nic v cache ani na síti pro " + request.url);
}

async function networkFirst(event, request, cacheName, maxEntries, timeout) {
  const networkPromise = fetch(request.clone()).then((response) => {
    if (response && response.ok) {
      saveToCache(event, cacheName, request, response.clone(), maxEntries);
    }
    return response;
  });
  // Prázdný catch jen zabrání hlášení nezachycené chyby, zpracuje se až níž
  networkPromise.catch(() => {});

  try {
    // Když síť do timeoutu neodpoví, vrátíme stránku z cache
    return await Promise.race([
      networkPromise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Network timeout")), timeout),
      ),
    ]);
  } catch (error) {
    const cached = await matchCurrent(request, cacheName, {
      // Stránku s jiným query parametrem bereme jako stejnou
      ignoreSearch: true,
    });
    if (cached) return cached;
    // Když není cache, čekáme na síť, i když je pomalá
    return await networkPromise;
  }
}

function extractImageUrls(html, baseUrl) {
  const found = new Set();

  const add = (value) => {
    if (!value || value.startsWith("data:")) return;
    try {
      const url = new URL(value.trim(), baseUrl);
      if (
        url.origin === self.location.origin &&
        IMAGE_REGEX.test(url.pathname)
      ) {
        found.add(url.href);
      }
    } catch (error) {
      // neplatné URL se přeskočí
    }
  };

  const pictureRegex = /<picture\b[\s\S]*?<\/picture>/gi;
  const sourceSrcsetRegex = /<source\b[^>]*?\ssrcset=["']([^"']+)["']/gi;
  const srcRegex = /<img\b[^>]*?\ssrc=["']([^"']+)["']/gi;
  const srcsetRegex = /<img\b[^>]*?\ssrcset=["']([^"']+)["']/gi;
  const dataSrcRegex = /<img\b[^>]*?\sdata-src=["']([^"']+)["']/gi;
  let match;

  const addSrcset = (value) => {
    value.split(",").forEach((part) => add(part.trim().split(/\s+/)[0]));
  };

  // Obrázky v <picture> zpracujeme zvlášť a z HTML je odstraníme, aby se nebraly dvakrát
  const rest = html.replace(pictureRegex, (block) => {
    let hasSource = false;
    let sourceMatch;
    sourceSrcsetRegex.lastIndex = 0;

    while ((sourceMatch = sourceSrcsetRegex.exec(block))) {
      addSrcset(sourceMatch[1]);
      hasSource = true;
    }

    if (!hasSource) {
      const imgMatch = /<img\b[^>]*?\ssrc=["']([^"']+)["']/i.exec(block);
      if (imgMatch) add(imgMatch[1]);
    }
    return "";
  });

  while ((match = srcRegex.exec(rest))) add(match[1]);
  while ((match = dataSrcRegex.exec(rest))) add(match[1]);
  while ((match = srcsetRegex.exec(rest))) addSrcset(match[1]);

  return found;
}

async function runPool(items, limit, worker) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (queue.length) {
        await worker(queue.shift());
      }
    }),
  );
}

async function precacheImages(extraUrls = [], includeAll = true) {
  if (imagesPrecaching) return;
  imagesPrecaching = true;

  try {
    const imageCache = await caches.open(CACHE_NAMES.images);
    const urls = new Set();
    const scope = self.registration.scope;

    // Při úsporném režimu dat stahujeme jen obrázky z aktuální stránky
    for (const page of includeAll ? ["./index.html", ...PAGES_TO_CACHE] : []) {
      const pageUrl = new URL(page, scope).href;
      const response = await matchCurrent(pageUrl, CACHE_NAMES.pages);
      if (!response) continue;
      const html = await response.clone().text();
      extractImageUrls(html, pageUrl).forEach((url) => urls.add(url));
    }

    extraUrls.forEach((value) => {
      try {
        const url = new URL(value, scope);
        if (
          url.origin === self.location.origin &&
          IMAGE_REGEX.test(url.pathname)
        ) {
          urls.add(url.href);
        }
      } catch (error) {
        // přeskočí se
      }
    });

    const missing = [];
    for (const url of urls) {
      if (!(await imageCache.match(url))) missing.push(url);
    }

    await runPool(missing, CONFIG.imageConcurrency, async (url) => {
      try {
        const response = await fetch(url);
        if (response && response.status === 200) {
          await imageCache.put(url, response);
        }
      } catch (error) {
        logError("Obrázek se nepodařilo předcachovat:", url, error);
      }
    });

    await trimCache(CACHE_NAMES.images, CONFIG.maxEntries.images);
  } finally {
    imagesPrecaching = false;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await cacheAll(CACHE_NAMES.core, CORE_FILES);
      await cacheAll(CACHE_NAMES.pages, PAGES_TO_CACHE);
      // Z CSS se čte core cache, proto musí běžet až po jejich uložení
      await precacheCssResources();
      // Nový service worker se aktivuje hned, bez čekání na zavření všech karet
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      const validNames = Object.values(CACHE_NAMES);
      const oldCaches = cacheNames.filter(
        (name) =>
          name.startsWith(CONFIG.cachePrefix) && !validNames.includes(name),
      );
      await Promise.all(oldCaches.map((name) => caches.delete(name)));

      await self.clients.claim();
    })(),
  );
});

function getStrategy(request) {
  const pathname = new URL(request.url).pathname;

  if (PDF_REGEX.test(pathname)) {
    return (event) =>
      pdfStaleWhileRevalidate(
        event,
        request,
        CACHE_NAMES.pdfs,
        CONFIG.maxEntries.pdfs,
      );
  }
  if (IMAGE_REGEX.test(pathname)) {
    return (event) =>
      cacheFirstImage(
        event,
        request,
        CACHE_NAMES.images,
        CONFIG.maxEntries.images,
      );
  }
  if (ASSET_REGEX.test(pathname)) {
    return (event) =>
      staleWhileRevalidate(
        event,
        request,
        CACHE_NAMES.assets,
        CONFIG.maxEntries.assets,
      );
  }
  if (
    request.mode === "navigate" ||
    pathname.endsWith(".html") ||
    pathname.endsWith("/")
  ) {
    return (event) =>
      networkFirst(
        event,
        request,
        CACHE_NAMES.pages,
        CONFIG.maxEntries.pages,
        CONFIG.pageTimeout,
      );
  }
  if (pathname.endsWith(".json")) {
    return (event) =>
      staleWhileRevalidate(
        event,
        request,
        CACHE_NAMES.core,
        CONFIG.maxEntries.assets,
      );
  }
  return (event) =>
    networkFirst(
      event,
      request,
      CACHE_NAMES.runtime,
      CONFIG.maxEntries.runtime,
      CONFIG.pageTimeout,
    );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;
  if (!request.url.startsWith("http")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const run = getStrategy(request);

  event.respondWith(
    (async () => {
      try {
        return await run(event);
      } catch (error) {
        logError("Fetch selhal:", request.url, error);

        if (request.destination === "document") {
          const fallback = await matchCurrent("./index.html", CACHE_NAMES.core);
          if (fallback) return fallback;
        }

        return new Response("Offline: obsah není dostupný v cache.", {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })(),
  );
});

self.addEventListener("message", (event) => {
  const { type, urls } = event.data || {};

  if (type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  if (type === "PRECACHE_IMAGES") {
    if (self.navigator.onLine === false) return;
    const saveData = Boolean(
      self.navigator.connection && self.navigator.connection.saveData,
    );
    event.waitUntil(precacheImages(Array.isArray(urls) ? urls : [], !saveData));
  }
});

/* (tento script používá formátování prettier) */