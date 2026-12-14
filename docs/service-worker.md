# service-worker.js

## Úvod
Tento script zajišťuje offline fungování webu a správu ukládání souborů do cache. Při instalaci ukládá důležité stránky, JS soubory, CSS styly a další potřebné zdroje. Při dalším navštívení stránky pak umožňuje načítání uloženého obsahu i bez připojení k internetu.

Součástí je také automatická aktualizace uložených souborů, omezení velikosti cache a předběžné ukládání obrázků.

## Jak to funguje:
`Service worker` zajišťuje ukládání souborů do cache a jejich načítání při dalších návštěvách webu. Podle typu požadavku rozhoduje, zda se obsah načte ze sítě, z cache, nebo se uložená verze na pozadí aktualizuje. 

Při instalaci uloží základní soubory a stránky webu, zároveň prohledá CSS soubory a předem uloží obrázky a fonty, na které odkazují.

Při spuštění odstraní staré cache, které už neodpovídají aktuální verzi, a převezme kontrolu nad otevřenými stránkami.

Obrázky se načítají přednostně z cache, zatímco stránky se nejprve pokouší získat ze sítě. Service worker zároveň přijímá zprávy z hlavní stránky, pomocí kterých lze například aktivovat čekající verzi nebo spustit předběžné ukládání obrázků.

 ## Požadavky a kompatibilita:
- JavaScript ES6+

- Funguje bez externích knihoven

- Vyžaduje podporu Service Worker API a Cache API

- Funguje pouze v zabezpečeném kontextu (HTTPS nebo localhost)

- Testováno v: 

    - Chrome (159.0.8154.58),

    - Firefox (162.0),

    - Edge (159.0.4402.55)

## Požadavky na HTML:
Script očekává určitou strukturu:

- Soubor `service-worker.js` umístěný v kořenové složce webu.

- Registraci service workeru v HTML pomocí `navigator.serviceWorker.register()`.

- Soubory uvedené v `CORE_FILES` a `PAGES_TO_CACHE` dostupné na odpovídající cestě k souboru.

- Obrázky v HTML vytvořené pomocí prvků `<img>` nebo `<picture>`, případně jejich varianty v atributech `srcset` a `data-src`.

- Správně nastavené cesty k souborům.

Pokud některý z předem uvedených souborů neexistuje, chyba se vypíše do konzole, ale instalace service-workeru pokračuje.

## Proč není použité OOP?
Na rozdíl od některých mých scriptů (např. pro správu navigace) zde není nutné používat třídu, protože:

- service worker je řízený událostmi (`install`, `activate`, `fetch`, `message`), které mají vlastní funkce,

- jednotlivé ukládání a načítání souborů jsou samostatné funkce, které lze využít pro různé požadavky,

- service worker může prohlížeč kdykoliv ukončit a znovu spustit, takže jeho fungování není založené na trvale existující instanci,

- nastavení service-workeru je soustředěné v `CONFIG`, což usnadňuje úpravy bez zásahu do jednotlivých funkcí.

## Instalace:
Do HTML stačí vložit registraci:

```html
<!-- Service Worker registrace -->
    <script>
        if ('serviceWorker' in navigator) {
        window.addEventListener('load', function() {
            navigator.serviceWorker.register('./service-worker.js')
            .then(function() {
                return navigator.serviceWorker.ready;
            })
            .then(function(registration) {
                if (navigator.connection && navigator.connection.saveData) return;

                var waits = Array.prototype.map.call(document.images, function(img) {
                    if (img.complete) return Promise.resolve();
                    img.loading = 'eager';
                    return new Promise(function(resolve) {
                        img.addEventListener('load', resolve, { once: true });
                        img.addEventListener('error', resolve, { once: true });
                    });
                });

                return Promise.all(waits).then(function() {
                    var urls = [];
                    Array.prototype.forEach.call(document.images, function(img) {
                        var u = img.currentSrc || img.src;
                        if (u && u.indexOf('data:') !== 0 && urls.indexOf(u) === -1) {
                            urls.push(u);
                        }
                    });
                    if (registration.active) {
                        registration.active.postMessage({ type: 'PRECACHE_IMAGES', urls: urls });
                    }
                });
            })
            .catch(function(registrationError) {});
        });
        }
    </script>
```

Po registraci se service worker nainstaluje, uloží základní soubory do cache a při dalších návštěvách začne fungovat offline.

## Použití:
Pro ruční spuštění nové verze service workeru slouží:

```javascript
registration.waiting.postMessage({
    type: "SKIP_WAITING"
});
```

Pro předběžné uložení obrázků z aktuální stránky použijte:

```javascript
registration.active.postMessage({
    type: "PRECACHE_IMAGES",
    urls: [...document.images].map((img) => img.currentSrc || img.src),
});
```

Při zapnutém úsporném režimu dat se ukládají pouze obrázky v `urls` (tj. obrázky, kterým adresy určuje hlavní stránka při spuštění předběžného cache).

Pro změnu nastavení upravte:

```javascript
const CONFIG = {
  // Změna verze vytvoří nové cache, při aktivaci se staré smažou
  version: "4.0.4",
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
```

například změnou hodnoty ___version___ se vytvoří nové cache. Při spouštění nové verze se staré cache automaticky odstraní. Novou verzi je vhodné nastavit při změnách souborů webu.

## API Reference:
Pomocné funkce __service workeru__:

- cacheAll() - ukládá zadané soubory do cache a zaznamenává případné chyby

- precacheCssResources() - vyhledává v CSS souborech obrázky, fonty, a předem je ukládá do cache

- precacheImages() - vyhledává obrázky v uložených stránkách a předběžně je ukládá do cache

- getStrategy() - vybírá strategii načítání podle typu požadovaného souboru

- cacheFirstImage() - nejprve hledá obrázek v cache, při nenalezení ho stáhne ze sítě

- staleWhileRevalidate() - vrací uloženou verzi souboru a současně ji aktualizuje na pozadí

- networkFirst() - upřednostňuje načtení ze sítě a při chybě nebo překročení časového limitu hledá soubory v cache

- pdfStaleWhileRevalidate() - zajišťuje načítání PDF z cache s aktualizací na pozadí

- matchCurrent() - vyhledává požadovaný soubor v určeném a následně i ostatních cache

- trimCache() - odstraňuje nejstarší položky při překročení maximálního počtu souborů v cache

- saveToCache() - ukládá úspěšné odpovědi do cache a kontroluje její maximální velikost

- extractImageUrls() - získává adresy obrázků z HTML souboru

- runPool() - zajišťuje souběžné zpracování úloh s nastaveným limitem

- fetchWithTimeout() - omezuje dobu čekání na síťový požadavek

- logError() - vypisuje chybová hlášení s označením verze service workeru

Události __service workeru__:

- install - spouští předběžné ukládání souborů

- activate - odstraňuje staré cache a přebírá kontrolu nad stránkami 

- fetch - zachytává požadavky a zajišťuje jejich načítání

- message - zpracovává zprávy z hlavní stránky

## Bezpečnostní poznámky:
Service worker zpracovává pouze požadavky typu __GET__ směřující a vlastní doménu. Ostatním požadavkům jiného typu se nevěnuje.

Do cache ukládá pouze úspěšné odpovědi se stavovým kódem __200__.

Pokud některý ze souborů není dostupný, chyba se vypíše do konzole s tím, že se neukládá do cache.

Při předběžném ukládání obrázků kontroluje, zda už tento proces neběží, aby nedocházelo k jeho souběžnému spuštění.

Díky samostatnému prostředí service workeru se jeho interní proměnné nedostávají do globálního scope.

## Další informace
Pro přístup k aktuálnímu kódu navštivte https://github.com/gazmichaela/biology/. Tento repozitář obsahuje zdrojový kód, příklady použití a dokumentaci k projektu. Můžete zde také nahlásit chyby nebo navrhnout vylepšení.

__Autor:__ Michaela Gažová

__Reviewer (documentation & JSDoc):__ Daniel Friedl

__Verze:__ 4.0.5

__Datum:__ 2026-11-21