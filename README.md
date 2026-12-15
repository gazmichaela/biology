# Web o Systémové biologii
![ukázka webu](docs/README_index.png)
Projekt Biology je vzdělávací web zaměřený na systémovou biologii. Vznikl v březnu roku 2025 jako společná výzva vytvořit interaktivní vzdělávací prostředek, který bude sloužit k opakování učiva, jako pomůcka při výuce i k rozšiřování znalostí.
Web postupně zahrnuje témata od obecných systémů přes člověka až po ekologii. Nabízí řadu funkcí, které usnadňují studium a zpřístupňují obsah různým skupinám uživatelů.

## Ukázka projektu
- __Živá ukázka__: https://gazmichaela.github.io/biology/

## Funkce
Mezi hlavní funkce na webu patří:
- responzivní design (desktop, mobil),
- optimalizované zobrazení při tisku,
- podpora přístupnosti a čteček obrazovky,
- responzivní navigace,
- sticky header,
- světlý a tmavý režim,
- zvětšování a přibližování obrázků,
- zobrazení významů slov,
- interaktivní kvízy,
- cookies,
- offline režim pomocí PWA.

## Použité technologie
- HTML5
- CSS3
- JavaScript ES6+
- Progressive Web App (PWA)

## Struktura projektu
```text
biology/
├── css/
├── docs/               # Dokumentace k JS a png soubory zahrnuté v README
├── favicon/            # Ikony v různých formátech
├── fonts/
│   └── Inter/
│       ├── static/
│       └── ...         # Variabilní fonty
├── images/
│   ├── png/
│   ├── webp/
├── js/
├── pdf/
├── service-worker.js
├── manifest.json       # Konfigurace PWA
├── README.md
└── *.html
```

## Ukázky webu
### Zobrazení významu slova
![U slov, která jsou podtrhnuta tečkovaně, lze zobrazit jejich význam kliknutím na ně.](docs/README_tooltip.png)

### Responzivní design: mobil
![Na mobilní verzi webu je responzivní navigace, která se zobrazí v pravé části obrazovky po ťuknutí na tlačítko Menu.](docs/README_mobile.png)

### Zobrazení při tisku
![Při tisku se z webu odstraní nepotřebné prvky tak, aby se využil co největší prostor pro tisk na papír.](docs/README_print.png)

### Interaktivní kartičky pro procvičování pojmů
![Kartičky mají na přední straně termín. Klikutím na kartičku se na druhé straně rozbazí význam termínu.](docs/README_flashcards.png)

### Interaktivní kvíz
![Na konci tématu je interaktivní kvíz, kde je výběr z možností, a po dokončení kvízu se zobrazí vyhodnocení úspěšnosti.](docs/README_quiz.png)

## Podporované prohlížeče
Web je určen pro moderní prohlížeče, nicméně jsme věnovali velkou pozornost kompatibilitě i se staršími verzemi. Důležité funkce vyžadující novější prohlížeč mají připravené záložní řešení (fallback), aby web zůstal funkční i ve starších prohlížečích (plná funkčnost však není garantována).
Důkladně jsme to testovali na následujících verzích prohlížečů:
- Chrome 159,
- Firefox 162,
- Edge 159.

Internet Explorer není podporován.

## Instalace a spuštění
### 1. Stažení pomocí nástroje git
Pro spuštění webu naklonujte náš repozitář: 
```bash
git clone https://github.com/gazmichaela/biology.git
```
Případně můžete soubory stáhnout jako ZIP archiv přímo z github.com


### 2. Přejděte do složky projektu
```bash
cd project
```

### 3. Otevřete projekt pomocí lokálního vývojového serveru.
Poté můžete spustit web jako lokální HTML soubor ve vašem prohlížeči, pomocí rozšíření Live Server ve VSCode nebo na vašem serveru.
Nejsou nutné upravovat žádné soubory či nastavení webu.
Pro samotný běh webu můžete bezpečně odstranit složku docs (a samozřejmě i .git), která není nezbytné pro funkčnost webu.

## Přispívání do projektu
Příspěvky a návrhy na vylepšení projektu jsou vítány. Pokud chcete přispět:
1. Vytvořte fork repozitáře
2. Vytvořte novou větev pro své změny.
3. Proveďte požadované úpravy.
4. Odešlete změny do svého forku.
5. Vytvořte Pull Request s popisem provedených změn.

## Poznámka k AI
Část obsahu webu, jako jsou například obrázky, bylo vytvořeno pomocí umělé inteligence. AI byla také využívána při úpravách kódu a při řešení problémů. Veškerý takto generovaný obsah byl zkontrolován. 

## Poděkování 
Děkujeme za pomoc při tvorbě obsahu na webu:
- doc. RNDr. Aleši Rudovi, Ph.D., MBA, LL.M,
- Mgr. Nataše Berkové,
- Ing. Ditě Tůmové a
- Mgr. Denise Kalokové.

## Autoři
- Michaela Gažová
- Daniel Friedl 
