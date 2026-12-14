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
Zobrazení významu slova
![Zobrazení významu slova](docs/README_tooltip.png)

Responzivní design: mobil
![Responzivní design: mobil](docs/README_mobile.png)

Přiblížený zvětšený obrázek
![Kartičky pro procvičování pojmů](docs/README_flashcards.png)

Interaktivní kvíz
![Interaktivní kvíz](docs/README_quiz.png)

## Podporované prohlížeče
Web je určen pro moderní prohlížeče, ale snažili jsme se také zachovat kompatibilitu s několik let starými prohlížeči.
Byl důkladně testován na následujících verzích prohlížečů:
- Chrome 159,
- Firefox 162,
- Edge 159.

Web bude fungovat i na starších verzích prohlížečů (pokud se nejedná o historické verze), ale není garantováno.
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
Pro samotný běh webu můžete bezpečně odstranit složky docs, .git a .vscode, které nejsou nezbytné pro funkčnost webu.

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
Děkujeme za pomoc při tvorbě obsahu na webu doc. RNDr. Aleši Rudovi, Ph.D., MBA, LL.M; Mgr. Nataše Berkové; Ing. Ditě Tůmové; Mgr. Denise Kalokové.

## Autoři
- Michaela Gažová
- Daniel Friedl 
