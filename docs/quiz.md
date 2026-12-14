# quiz.js

## Úvod
Tento script zajišťuje správu kvízu pro procvičení daného tématu, který se skládá ze dvou kol. V prvním kole uživatel vybírá správnou odpověď ze čtyř možností, ve druhém rozhoduje, zda je uvedené tvrzení pravda nebo lež. Po každé odpovědi se zobrazí její vyhodnocení a vysvětlení.

Také zajišťuje zobrazování otázek, počítání skóre a zobrazení závěrečného výsledku. Součástí je také ukládání rozehraného kvízu, možnost pokračovat v předchozím pokusu a podpora ovládání klávesnicí a čtečkami obrazovky.

## Jak to funguje:
Třída `Quiz` spravuje průběh kvízu, načtení dat, aktuální otázku, pořadí otázek, dosažené skóre a vyhodnocení odpovědí, Při vytvoření instance se automaticky spustí metoda `init()`, která při načtení stránky vyhledá potřebné HTML elementy, načte otázky, tvrzení z JSON dat a přístupnost pomocí ARIA atributů. Zároveň připojí posluchače událostí a připraví ovládání klávesnicí. Pořadí otázek se náhodně mění a průběh kvízu se ukládá do `sessionStorage`, aby bylo možné při dalším otevření stránky navázat na předchozí pokus. Script obsahuje také třídu `ImageLightbox` pro zvětšování obrázků.

## Požadavky a kompatibilita:
- JavaScript ES6+

- Funguje bez externích knihoven

- Testováno v: 

    - Chrome (159.0.8154.58),

    - Firefox (162.0),

    - Edge (159.0.4402.55)

## Požadavky na HTML:
Script očekává určitou strukturu: 

- Přepínač `#quiz-toggle-btn` pro zobrazení a skrytí kvízu.

- Kontejner `#quiz-container`, ve kterém se nachází celý kvíz

- Prvky `#quiz-round-label`, `#quiz-progress-label`, `#quiz-score-label`, `#quiz-progress-track`a `#quiz-progress-bar` pro zobrazení kola, postupu a skóre.

- Kontejner `#quiz-transition` s prvky `#quiz-transition-image`, `#quiz-transition-title` a `#quiz-transition-btn` pro přechod mezi koly.

- Tělo kvízu `#quiz-body` s prvky `#quiz-question`, `#quiz-hint`, `#quiz-options` a `#quiz-statement` pro zobrazení otázek a odpovědí.

- Kontejner `#quiz-myth-buttons`s tlačítky `#quiz-btn-true` a `#quiz-btn-false` pro výběr pravda nebo lež.

- Výsledkový kontejner `#quiz-result` s prvky `#quiz-feedback`a `#quiz-explain` pro vyhodnocení odpovědi.

- Tlačítko `#quiz-btn-next` pro přechod na další otázku.

- Kontejner `#quiz-summary` pro zobrazení závěrečného výsledku.

- JSON data v elementech `#quiz-questions-data` a `#quiz-myth-data` pro obě kola kvízu. 

## Proč OOP?
Některé mé scripty jsou napsané jen jako funkce. 

Tady ale dává smysl použít třídu `Quiz` v rámci objektově orientovaného programování, protože:

- umožňuje rozdělit jednotlivé části kvízu do přehlednější struktury.

- kvíz má vlastní stav (aktuální kolo, otázku, skóre a průběh), 

- je tu více logiky (načítání otázek + vyhodnocení odpovědi + ukládání průběhu + správa výsledků), která spolu souvisí,

- lze snadno využít metody jako `init()`, `destroy()` nebo `getState()`, což umožňuje snadnější inicializaci a ukončení kvízu s kontrolou stavu,

- samotná třída `ImageLightbox` může snadno oddělit zobrazování obrázků od hlavní logiky kvízu.

Díky tomu je kód přehlednější a lépe rozdělený.

## Instalace:
Do HTML stačí vložit:

```html
<script src="js/quiz.js" defer></script>
```

Script automaticky vytvoří instanci kvízu po načtení stránky. 

___Před spuštěním musí být v HTML připraveny všechny požadované elementy a obě datové sady ve formátu JSON.___

## Použití:
Pro ruční ovládání kvízu slouží:

```javascript
// třída Quiz
quiz.getState();
quiz.destroy();
quiz.init();

// globální funkce pro získání stavu kvízu
window.quizState();
```

Pro jiná nastavení lze upravit: 

```javascript
class Quiz {
    constructor(options = {}) {
      this.config = {
        imagePathWebp: options.imagePathWebp || "images/webp/",
        imagePathPng: options.imagePathPng || "images/png/",
        questionsDataId: options.questionsDataId || "quiz-questions-data",
        mythDataId: options.mythDataId || "quiz-myth-data",
        noteSelector: options.noteSelector || ".quiz-note",
        elementIds: options.elementIds || ELEMENT_IDS,
        printAnswers: options.printAnswers !== false,
      };
   ...
  }
}
```

například změnou ___false___ u printAnswers na ___true___, díky tomu se v tiskové verzi nezobrazí správné odpovědi.

## API Reference:
Metody třídy __Quiz__:

- init() - načte data, vyhledá HTML elementy, nastaví přístupnost a události

- destroy() - odpojí posluchače událostí a odstraní vytvořené pomocné elementy

- getState() - vrátí aktuální stav kvízu

Metody třídy __ImageLightbox__:

- init() - vytvoří a inicializuje dialog pro zobrazení obrázků

- open(image) - otevře zvětšený obrázek

- destroy() - odstraní dialog a jeho posluchače událostí

__Veřejné rozhraní__:

- window.Quiz - zpřístupňuje třídu `Quiz`

- window.quizState() - vrací aktuální stav automaticky vytvořené instance

- module.exports - umožňuje export trídy v __CommonJS__

## Bezpečnostní poznámky:
Script kontroluje existenci základních HTML prvků (např. `if (!el) return`).

Chybějící volitelné prvky nebrání fungování ostatních částí kvízu.

Vkládání textového obsahu probíhá přes `textContent`, čímž se předchází jeho interpretaci jako HTML kódu.

Script neprovádí ověřování uživatele ani neodesílá výsledky na server. Skóre a uložený průběh slouží pouze pro práci s kvízem v aktuálním prohlížeči.

Při práci s uloženým průběhem se počítá i s možnými chybami úložiště.

Díky IIFE (uzavření do anonymní funkce) se interní proměnné nedostávají do globálního scope.

## Příklad HTML:

```html
<section class="quiz">

    <div class="h1 no-print" id="quiz-heading">
        <h1 id="Cell__kviz">Jak dobře rozumíte tomuto tématu?</h1>
        <a href="#Cell__kviz" aria-label="Přejít na nadpis Jak dobře rozumíte tomuto tématu?">
            <span aria-hidden="true">#</span>
        </a>
    </div>

    <!-- Tlačítko pro zobrazení/skrytí kvízu -->
    <button type="button" class="quiz-btn quiz-toggle no-print" id="quiz-toggle-btn" aria-label="Tlačítko pro zobrazení kvízu"
        aria-expanded="false" aria-controls="quiz-container"
        title="Kvíz, na kterém si můžete vyzkoušet, zda tématu rozumíte, případně se můžete dozvědět něco nového.">
        Zobrazit kvíz
    </button>

    <!-- Kontejner kvízu -->
    <div id="quiz-container" hidden>
        <span id="quiz-round-label" class="quiz-round-label"></span>

        <div class="quiz-progress-row">
            <span id="quiz-progress-label"></span>
            <span id="quiz-score-label"></span>
        </div>
        <div id="quiz-progress-track" class="quiz-progress-track" role="progressbar" aria-label="Postup kvízem"
            aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div id="quiz-progress-bar" class="quiz-progress-bar"></div>
        </div>

        <!-- Přechod mezi koly -->
        <div id="quiz-transition" class="quiz-transition" hidden>
            <div id="quiz-transition-image" class="quiz-transition-image"></div>
            <h2 id="quiz-transition-title" tabindex="-1">2. kolo: Otázky k zamyšlení</h2>
            <p>Teď Vás čekají otázky typu Ano/Ne</p>
            <p>Vaším úkolem bude rozhodnout, zda je dané tvrzení pravdivé, či nikoliv.</p>
            <button type="button" class="quiz-btn" id="quiz-transition-btn">Pokračovat</button>
        </div>

        <!-- Otázky a odpovědi -->
        <div id="quiz-body">
            <p id="quiz-question" class="quiz-question" tabindex="-1"></p>
            <p id="quiz-hint" class="quiz-hint" hidden>x</p>

            <div id="quiz-options" class="quiz-options" role="group" aria-labelledby="quiz-question" hidden></div>

            <p id="quiz-statement" class="quiz-statement" hidden></p>
            <div id="quiz-myth-buttons" class="quiz-myth-buttons" role="group" aria-labelledby="quiz-statement" hidden>
                <button type="button" class="quiz-myth-btn" id="quiz-btn-true">PRAVDA</button>
                <button type="button" class="quiz-myth-btn" id="quiz-btn-false">LEŽ</button>
            </div>

            <!-- Živá oblast: čtečky automaticky přečtou výsledek odpovědi -->
            <div id="quiz-result" class="quiz-result" role="status" aria-live="polite">
                <p id="quiz-feedback" class="quiz-feedback"></p>
                <p id="quiz-explain" class="quiz-explain"></p>
            </div>

            <div class="quiz-next-row">
                <button type="button" class="quiz-btn" id="quiz-btn-next" hidden>Další otázka</button>
            </div>
        </div>

        <!-- Výsledek kvízu (vyplňuje skript) -->
        <div id="quiz-summary" class="quiz-summary" hidden></div>

        <small class="quiz-note"><em>Poznámka: Otázky se zobrazují v náhodném pořadí. 
            Své znalosti si tak můžete kdykoliv otestovat znovu.</em></small>
    </div>

    <!-- Data kola 1 (výběr z možností) -->
    <script id="quiz-questions-data" type="application/json">
    [
        {
            "q": "Která dvojice tvoří základ virové částice?",
                "options": [
                    "Ribozomy a mitochondrie.",
                    "Buněčná stěna a cytoplazma.",
                    "Nukleová kyselina a bílkovinný obal.",
                    "Jádro a jaderná membrána"
                ],
                "correct": 2,
                "explain": "Genetickou informaci viru tvoří DNA nebo RNA uložená v bílkovinném obalu."
        },
        {
            "q": "Čím se vyznačuje buňka houby?",
                "options": [
                    "Má buněčnou stěnu a obsahuje chloroplasty.",
                    "Má buněčnou stěnu a postrádá plastidy.",
                    "Nemá jádro a její DNA leží volně v cytoplazmě.",
                    "Nemá buněčnou stěnu a obsahuje chloroplasty."
                ],
                "correct": 1,
                "explain": "Houby jsou eukaryotické organismy. Jejich buňky mají stěnu a nezískávají živiny fotosyntézou."
        },
        {
            "q": "Jak se nazývá oblast buňky, která vyplňuje prostor uvnitř cytoplazmatické membrány a ve které jsou u bakterie i ribozomy?",
                "options": [
                    "Buněčná stěna.",
                    "Cytoplazma.",
                    "Jaderný obal.",
                    "Jadérko."
                ],
                "correct": 1,
                "explain": "Ribozomy bakterie jsou uloženy v cytoplazmě, kde se podle genetické informace tvoří bílkoviny."
        },
        {
            "q": "Který popis vystihuje specializaci buněk v mnohobuněčném těle?",
                "options": [
                    "Buňky plní rozdílné úlohy a jejich činnosti na sebe navazují.",
                    "Každá buňka sama plní všechny úlohy celého organismu.",
                    "Všechny buňky musejí mít stejný tvar, aby spolupracovaly.",
                    "Různě tvarované buňky téhož těla patří k odlišným druhům."
                ],
                "correct": 0,
                "explain": "Rozdělení práce mezi buňky umožňuje tělu vykonávat více funkcí současně."
        }
    ]
    </script>

    <!-- Data kola 2 (pravda, nebo lež) -->
    <script id="quiz-myth-data" type="application/json">
    [
        {
            "statement": "Je buněčná stěna typickou součástí všech buněk?",
            "isTrue": false,
            "explain": "Buněčná stěna je typická pro rostliny a houby, avšak povrch živočišné buňky ohraničuje pouze cytoplazmatická membrána."
        },
        {
            "statement": "Vznikají podle buněčné teorie nové buňky z již existujících buněk?",
            "isTrue": true,
            "explain": "Mateřská buňka se rozdělí a vzniknou dceřiné buňky, kterým předá genetickou informaci."
        },
        {
            "statement": "Má virová částice vlastní buněčnou stavbu?",
            "isTrue": false,
            "explain": "Virovou částici tvoří genetický materiál a ochranný obal. Chybí jí buněčné uspořádání s cytoplazmou a ribozomy."
        },
        {
            "statement": "Patří bakterie i archea mezi organismy s prokaryotickou buňkou?",
            "isTrue": true,
            "explain": "U obou skupin leží hlavní genetická informace v prostoru bez jaderného obalu."
        }
    ]
    </script>
</section>
```

## Další informace
Pro přístup k aktuálnímu kódu navštivte https://github.com/gazmichaela/biology/. Tento repozitář obsahuje zdrojový kód, příklady použití a dokumentaci k projektu. Můžete zde také nahlásit chyby nebo navrhnout vylepšení.

__Autor:__ Michaela Gažová

__Reviewer (documentation & JSDoc):__ Daniel Friedl

__Verze:__ 3.1.2

__Datum:__ 2026-12-14