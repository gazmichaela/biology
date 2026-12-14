# flashcard.js

## Úvod
Tento script zajišťuje ovládání kartiček s pojmy (flashcards) na webu. Umožňuje jejich rozbalení a sbalení, otáčení jednotlivých kartiček a ovládání pomocí klávesnice. Součástí je také podpora čteček obrazovky, kterým script předává informace o aktuálním stavu kartiček a jejich obsahu.

## Jak to funguje:
`FlashcardManager` spravuje kartičky na stránce a kontroluje jejich stav, zda jsou rozbalené, která kartička je otočená a na jakém prvku se uživatel právě nachází.

Při načtení stránky vyhledá potřebné HTML elementy a nastaví jejich ARIA atributy, aby byly kartičky přístupné i pro uživatele čteček obrazovky.

Součástí je také ovládání klávesnicí a automatické posouvání stránky v případě, kdy nejde celá kartička vidět na stránce, aby se právě používaná kartička neztratila pod headerem případně mimo stránku.

## Požadavky a kompatibilita:
- JavaScript ES6+

- Funguje bez externích knihoven

- Testováno v: 

    - Chrome (159.0.8154.58),

    - Firefox (162.0),

    - Edge (159.0.4402.55)

## Požadavky na HTML:
Script očekává určitou strukturu: 

- Přepínač `#FC-show` jako checkbox (umístěný před nadpisem)

- Kontejner `.flashcard-container`, ve kterém jsou jednotlivé kartičky vytvořené prvkem `input` a `label`.

- Přední stranu kartičky `.flashcard-front p` s pojmem a zadní stranu `.flashcard-back p` s definicí.

- Tlačítko pro rozbalení/sbalení kartiček `.FC-show-container`.

- Live region `#FC-live` pro hlášení změn čtečkám obrazovky.

## Proč OOP?
Některé mé scripty jsou napsané jen jako funkce.

Tady ale dává smysl použít třídu `FlashcardManager` v rámci objektově orientovaného programování, protože:

- kartičky mají vlastní stav (rozbalení/sbalení, otočení a aktuální fokus),

- je tu více logiky (klávesnice + přístupnost + scroll + hlášení čtečkám),

- lze snadno přidat metody jako `destroy()` nebo `getState()`, což je efektivnější než řešit globální proměnné a funkce.

Díky tomu je kód přehlednější a udržovatelnější.

## Instalace:
Do HTML stačí vložit:

```html
<script src="flashcard.js"></script>
```

Kartičky se automaticky inicializují po načtení stránky (`DOMContentLoaded`) s výchozím nastavením.

## Použití:
Pro ruční ovládání kartiček slouží:

```javascript
document.querySelector("#FC-show").click();
document.querySelector(".flashcard-container input").click();
```

Pro jiná nastavení upravte:

```javascript
class FlashcardManager {
    constructor(options = {}) {
      this.config = {
        toggleSelector: options.toggleSelector || "#FC-show",
        containerSelector: options.containerSelector || ".flashcard-container",
        cardSelector: options.cardSelector || ".flashcard-container input",
        rowSelector: options.rowSelector || ".FC-show-container",
        labelsSelector: options.labelsSelector || ".FC-show-container label",
        collapseSelector:
          options.collapseSelector || ".FC-show-container label:last-of-type",
        liveSelector: options.liveSelector || "#FC-live",
        headerSelector: options.headerSelector || "header",
        scrollMargin: options.scrollMargin || 20,
        announceDelay: options.announceDelay || 50,
        rowTolerance: options.rowTolerance || 5,
        noteSelector: options.noteSelector || ".flashcard-note",
      };
    ... další
  }
}
```
například změnou hodnoty ___20___ na ___100___ u scrollMargin

## API Reference:
Metody třídy __FlashcardManager__:

- init() - inicializuje kartičky, nastavuje ARIA atributy a připojuje event listenery

- getState() - vrací aktuální stav instance (inicializace, rozbalení, počet kartiček, otočení kartičky a konfigurace)

- destroy() - odpojí event listenery, zruší časovače oznámení a vyčistí stav instance

## Bezpečnostní poznámky:
Script kontroluje existenci základních HTML prvků (kontroly např. `if (!el) return`).

Pokud některý z volitelných elementů neexistuje, script s tím počítá a pokračuje bez jeho použití.

Případné chyby při inicializaci se zachytí a vypíšou do konzole, aby neovlivňovaly ostatní scripty na stránce.

Díky IIFE (uzavření do anonymní funkce) se interní proměnné nedostávají do globalního scope.

## Příklad HTML:

```html
<div class="h1">
    <h1 id="Ecology-introduction__pojmy">Vybrané pojmy z ekologie</h1>
    <a href="#Ecology-introduction__pojmy" aria-label="Přejít na nadpis Vybrané pojmy z ekologie"><span aria-hidden="true">#</span></a>
</div>

<input type="checkbox" id="FC-show">
<div class="flashcard-container" id="FC-container" role="group" aria-labelledby="Ecology-introduction__pojmy">
    <label for="FC-show" title="Kliknutím sem rozbalíte kartičky"></label>
    <input type="checkbox" id="FC1">
    <label for="FC1" class="flashcard">
        <div class="flashcard-inner">
            <div class="flashcard-front">
                <p>Biotop (stanoviště)</p>
            </div>
            <div class="flashcard-back">
                <p>Podmínky, ve kterých se daný organismus může vyskytovat 
                    (př.: biotopem kamzíka jsou horské skály,
                biotopem cejna jsou hluboké stojaté vody)</p>
            </div>
        </div>
    </label>
    <input type="checkbox" id="FC2">
    <label for="FC2" class="flashcard">
        <div class="flashcard-inner">
            <div class="flashcard-front">
                <p>Areál</p>
            </div>
            <div class="flashcard-back">
                <p>Geograficky vymezená oblast výskytu; část planety, kde je daný druh rozšířen</p>
            </div>
        </div>
    </label>
</div>
```
Po kliknutí nebo tapnutí na kartičku se zobrazí její definice. 

___Pro správné fungování a zobrazení kartiček je nutné mít nastavené odpovídající CSS styly.___

## Další informace
Pro přístup k aktuálnímu kódu navštivte https://github.com/gazmichaela/biology/. Tento repozitář obsahuje zdrojový kód, příklady použití a dokumentaci k projektu. Můžete zde také nahlásit chyby nebo navrhnout vylepšení.

__Autor:__ Michaela Gažová

__Reviewer (documentation & JSDoc):__ Daniel Friedl

__Verze:__ 1.0.0

__Datum:__ 2026-11-19