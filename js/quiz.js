/**
 * QuizManager - Kvíz pro ověření znalostí se dvěma koly
 *
 * Sestavuje kvíz se dvěma koly (výběr ze čtyř možností a ano/ne), počítá skóre a ukládá rozpracovaný průběh.
 * Umožňuje ovládání kvízu klávesnicí, určuje pořadí při procházení Tabem a čtečkám obrazovky hlásí odpovědi s výsledky.
 *
 * @fileoverview Kvíz se dvěma koly, hodnocením a ukládáním průběhu
 * @author Michaela Gažová
 * @version 3.1.2
 * @since 2026-10-28
 * @updated 2026-12-14
 * @license MIT
 */



(function () {
  // Pro každou stránku se postup ukládá zvlášť
  const STORAGE_KEY = "quiz-progress:" + location.pathname;
  const IMAGES = {
    brain: { file: "mozek-hra-kviz", alt: "Lidský mozek", source: "Zdroj: Vlastní dílo. Lidský mozek. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    gold: { file: "trofej-hra-kviz", alt: "Zlatý pohár", source: "Zdroj: Vlastní dílo. Zlatý pohár. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    silver: { file: "2-medaile-hra-kviz", alt: "Stříbrná medaile", source: "Zdroj: Vlastní dílo. Stříbrná medaile. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    bronze: { file: "3-medaile-hra-kviz", alt: "Bronzová medaile", source: "Zdroj: Vlastní dílo. Bronzová medaile. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    onTrack: { file: "mapa-hra-kviz", alt: "Mapa ke škole", source: "Zdroj: Vlastní dílo. Mapa ke škole Purkyňka. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    beginner: { file: "knihy-hra-kviz", alt: "Učebnice biologie", source: "Zdroj: Vlastní dílo. Učebnice biologie. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    attempts: { file: "chemicka-banka-hra-kviz", alt: "Chemická baňka", source: "Zdroj: Vlastní dílo. Chemická baňka. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
    firstStep: { file: "stopy-hra-kviz", alt: "Stopy chodidel v hlíně", source: "Zdroj: Vlastní dílo. Stopy chodidel v hlíně. Ⓒ Michaela Gažová, 2026. CC BY-NC-SA 4.0",},
  };

  // Řadíme od nejvyššího minima, find vezme první vyhovující
  const RESULT_TIERS = [
    {
      min: 100,
      image: "gold",
      badge: "Zlatý pohár",
      message: "Všechno správně. Je vidět, že dané téma ovládáte.",
    },
    {
      min: 80,
      image: "silver",
      badge: "Stříbrná medaile",
      message: "Skvělý výsledek. K plnému počtu chybí jen kousek.",
    },
    {
      min: 60,
      image: "bronze",
      badge: "Bronzová medaile",
      message: "Dobrá práce. Základy už zvládáte.",
    },
    {
      min: 40,
      image: "onTrack",
      badge: "Na dobré cestě",
      message: "Část už ovládáte. Zbytek doženete dalším pokusem.",
    },
    {
      min: 20,
      image: "beginner",
      badge: "Začátečník",
      message: "Začátek už máte za sebou. Příště to půjde lépe.",
    },
    {
      min: 1,
      image: "attempts",
      badge: "První pokusy",
      message:
        "Každý pokus se počítá. Zkuste si dané téma přečíst ještě jednou.",
    },
    {
      min: 0,
      image: "firstStep",
      badge: "První kroky",
      message: "Každý někde začíná. Chybami se člověk učí.",
    },
  ];

  const GOOD_MESSAGES = [
    "Správně!",
    "Super!",
    "Skvěle!",
    "Pěkně!",
    "Výborná práce!",
    "To se povedlo!",
    "Perfektně!",
    "Paráda!",
    "Bezva!",
  ];

  const BAD_MESSAGES = [
    "Ups!",
    "To nevadí!",
    "Příště to vyjde!",
    "To zvládnete!",
    "Těsně vedle!",
    "Chybami se člověk učí!",
    "Nic se neděje!",
    "Nevzdávejte to!",
  ];

  const ELEMENT_IDS = {
    toggleBtn: "quiz-toggle-btn",
    container: "quiz-container",
    roundLabel: "quiz-round-label",
    progressLabel: "quiz-progress-label",
    scoreLabel: "quiz-score-label",
    progressTrack: "quiz-progress-track",
    progressBar: "quiz-progress-bar",
    transition: "quiz-transition",
    transitionImage: "quiz-transition-image",
    transitionTitle: "quiz-transition-title",
    transitionBtn: "quiz-transition-btn",
    body: "quiz-body",
    question: "quiz-question",
    options: "quiz-options",
    statement: "quiz-statement",
    mythButtons: "quiz-myth-buttons",
    trueBtn: "quiz-btn-true",
    falseBtn: "quiz-btn-false",
    result: "quiz-result",
    feedback: "quiz-feedback",
    explain: "quiz-explain",
    nextBtn: "quiz-btn-next",
    summary: "quiz-summary",
  };

  const ONES_NOMINATIVE = [
    "nula",
    "jeden",
    "dva",
    "tři",
    "čtyři",
    "pět",
    "šest",
    "sedm",
    "osm",
    "devět",
    "deset",
    "jedenáct",
    "dvanáct",
    "třináct",
    "čtrnáct",
    "patnáct",
    "šestnáct",
    "sedmnáct",
    "osmnáct",
    "devatenáct",
  ];
  const ONES_GENITIVE = [
    "nuly",
    "jednoho",
    "dvou",
    "tří",
    "čtyř",
    "pěti",
    "šesti",
    "sedmi",
    "osmi",
    "devíti",
    "deseti",
    "jedenácti",
    "dvanácti",
    "třinácti",
    "čtrnácti",
    "patnácti",
    "šestnácti",
    "sedmnácti",
    "osmnácti",
    "devatenácti",
  ];
  const TENS_NOMINATIVE = [
    "",
    "",
    "dvacet",
    "třicet",
    "čtyřicet",
    "padesát",
    "šedesát",
    "sedmdesát",
    "osmdesát",
    "devadesát",
  ];
  const TENS_GENITIVE = [
    "",
    "",
    "dvaceti",
    "třiceti",
    "čtyřiceti",
    "padesáti",
    "šedesáti",
    "sedmdesáti",
    "osmdesáti",
    "devadesáti",
  ];

  class ImageLightbox {
    constructor(options = {}) {
      this.config = {
        imagePathWebp: options.imagePathWebp || "images/webp/",
        imagePathPng: options.imagePathPng || "images/png/",
      };

      this.elements = {};
      this.isInitialized = false;

      this.handleDialogClick = this._onDialogClick.bind(this);

      this.init();
    }

    init() {
      this._create();
      this.isInitialized = true;
    }

    _create() {
      const dialog = document.createElement("dialog");
      dialog.className = "quiz-lightbox";

      const inner = document.createElement("div");
      inner.className = "quiz-lightbox-inner";

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "quiz-lightbox-close";
      closeBtn.setAttribute("aria-label", "Zavřít zvětšený obrázek");
      closeBtn.textContent = "×";

      const picture = document.createElement("picture");
      const source = document.createElement("source");
      source.type = "image/webp";
      const img = document.createElement("img");
      img.alt = "";
      img.addEventListener("error", () => source.removeAttribute("srcset"));
      picture.append(source, img);

      inner.append(closeBtn, picture);
      dialog.appendChild(inner);
      document.body.appendChild(dialog);

      dialog.addEventListener("click", this.handleDialogClick);

      this.elements = { dialog, source, img };
    }

    _onDialogClick(e) {
      if (e.target.tagName !== "IMG") {
        this.elements.dialog.close();
      }
    }

    open(image) {
      const { imagePathWebp, imagePathPng } = this.config;
      const webp = imagePathWebp + image.file + ".webp";
      const png = imagePathPng + image.file + ".png";

      // Pokud stránka má vlastní modal, použijeme ho místo dialogu
      if (typeof window.openModal === "function") {
        window.openModal(webp, image.source || "", null, png, image.alt);
        return;
      }

      const { dialog, source, img } = this.elements;
      source.srcset = webp;
      img.src = png;
      img.alt = image.alt;
      dialog.setAttribute("aria-label", image.alt);
      dialog.showModal();
    }

    destroy() {
      const { dialog } = this.elements;
      if (dialog) {
        dialog.removeEventListener("click", this.handleDialogClick);
        dialog.remove();
      }
      this.elements = {};
      this.isInitialized = false;
    }
  }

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

      this.elements = {
        announcer: null,
        mythSpoken: null,
        transitionSpoken: null,
        resumeDialog: null,
        resumeText: null,
        resumeContinue: null,
      };
      this.lightbox = null;
      this.isInitialized = false;

      this.state = {
        choiceData: [],
        mythData: [],
        choiceOrder: [],
        mythOrder: [],
        currentChoice: null,
        currentMyth: null,
        index: 0,
        score: 0,
        answered: false,
        toggledByMouse: false,
        lastGood: null,
        lastBad: null,
        finished: false,
        resumeByPointer: false,
        pending: null,
      };

      this.handleToggleMouseDown = this._onToggleMouseDown.bind(this);
      this.handleToggleClick = this._onToggleClick.bind(this);
      this.handleToggleKeyDown = this._onToggleKeyDown.bind(this);
      this.handleToggleBlur = this._onToggleBlur.bind(this);
      this.handleNextClick = this._next.bind(this);
      this.handleTransitionClick = this._startMythRound.bind(this);
      this.handleTrueClick = this._onTrueClick.bind(this);
      this.handleFalseClick = this._onFalseClick.bind(this);
      this.handleArrowKeys = this._onArrowKeys.bind(this);

      this.init();
    }

    init() {
      try {
        if (!this._cacheElements() || !this._loadData()) return;

        this.lightbox = new ImageLightbox({
          imagePathWebp: this.config.imagePathWebp,
          imagePathPng: this.config.imagePathPng,
        });

        this._createResumeDialog();

        const announcer = Quiz._create("div", "quiz-sr-only");
        announcer.setAttribute("role", "status");
        announcer.setAttribute("aria-live", "polite");
        announcer.setAttribute("aria-atomic", "true");
        this.elements.announcer = announcer;
        this.elements.container.prepend(announcer);

        this.elements.body.after(this.elements.transition);

        this._hideProgressFromReaders();
        this._setupNote();
        this._buildPrintView();
        this._bindEvents();
        this._renderTransitionImage();
        this._restart(false);
        // Uložený postup pouze nabídneme, hned ho nepoužijeme
        this.state.pending = this._readSaved();
        this.isInitialized = true;
      } catch (error) {
        console.error(`Quiz init failed:`, error);
      }
    }

    _hideUntilTab(button, getBackTarget) {
      // Tlačítko je pro čtečky skryté, tabem se k němu dostaneme přes neviditelnou bránu
      button.setAttribute("aria-hidden", "true");
      button.tabIndex = -1;

      const gate = Quiz._create("span", "quiz-sr-only");
      gate.tabIndex = 0;

      gate.addEventListener("focus", (e) => {
        // Shift+Tab z tlačítka se vrací na předchozí prvek
        if (e.relatedTarget === button) {
          const target = getBackTarget();
          if (target) target.focus();
          return;
        }
        button.removeAttribute("aria-hidden");
        button.tabIndex = 0;
        button.focus();
      });
      button.addEventListener("blur", () => {
        button.setAttribute("aria-hidden", "true");
        button.tabIndex = -1;
      });
      button.addEventListener("focus", () => {
        button.removeAttribute("aria-hidden");
        button.tabIndex = 0;
      });
      return gate;
    }

    static _setFocusRing(node, on) {
      const color = document.body.classList.contains("dark-mode")
        ? "white"
        : "black";
      node.style.outline = on ? "2px solid " + color : "";
      node.style.outlineOffset = on ? "2px" : "";
      node.style.boxShadow = "";
    }

    _announce(text) {
      const { announcer } = this.elements;
      // Vypnutí a zapnutí aria-live zajistí, že se stejné hlášení přečte znovu
      announcer.setAttribute("aria-live", "off");
      announcer.textContent = "";
      setTimeout(() => {
        announcer.setAttribute("aria-live", "polite");
        setTimeout(() => {
          announcer.textContent = text;
        }, 50);
      }, 100);
    }

    _clearAnnouncer() {
      const { announcer } = this.elements;
      announcer.setAttribute("aria-live", "off");
      announcer.textContent = "";
    }

    _hideProgressFromReaders() {
      const { progressLabel, progressTrack } = this.elements;
      [progressLabel.parentElement, progressTrack].forEach((node) =>
        node.setAttribute("aria-hidden", "true"),
      );
    }

    _setupNote() {
      const note = this.elements.container.querySelector(
        this.config.noteSelector,
      );
      if (!note) return;

      // Poznámku čtečka čte přes neviditelný prvek, který jde zaměřit tabem, a focus obtáhne viditelný text
      const proxy = Quiz._create("span", "quiz-sr-only");
      proxy.setAttribute("role", "note");
      proxy.setAttribute("aria-label", note.textContent.trim());
      proxy.tabIndex = 0;

      note.setAttribute("aria-hidden", "true");
      note.after(proxy);

      proxy.addEventListener("focus", () => Quiz._setFocusRing(note, true));
      proxy.addEventListener("blur", () => Quiz._setFocusRing(note, false));
    }

    _cacheElements() {
      for (const [key, id] of Object.entries(this.config.elementIds)) {
        const element = document.getElementById(id);
        if (!element) {
          console.warn(`Quiz element not found: #${id}`);
          return false;
        }
        this.elements[key] = element;
      }
      return true;
    }

    _loadData() {
      const { questionsDataId, mythDataId } = this.config;
      const choiceScript = document.getElementById(questionsDataId);
      const mythScript = document.getElementById(mythDataId);
      if (!choiceScript || !mythScript) return false;

      try {
        this.state.choiceData = JSON.parse(choiceScript.textContent);
        this.state.mythData = JSON.parse(mythScript.textContent);
      } catch (error) {
        console.error(`Failed to load quiz data:`, error);
        return false;
      }
      return this.state.choiceData.length > 0 && this.state.mythData.length > 0;
    }

    _bindEvents() {
      const {
        toggleBtn,
        nextBtn,
        transitionBtn,
        trueBtn,
        falseBtn,
        container,
      } = this.elements;

      toggleBtn.addEventListener("mousedown", this.handleToggleMouseDown);
      toggleBtn.addEventListener("click", this.handleToggleClick);
      toggleBtn.addEventListener("keydown", this.handleToggleKeyDown);
      toggleBtn.addEventListener("blur", this.handleToggleBlur);
      nextBtn.addEventListener("click", this.handleNextClick);
      transitionBtn.addEventListener("click", this.handleTransitionClick);
      trueBtn.addEventListener("click", this.handleTrueClick);
      falseBtn.addEventListener("click", this.handleFalseClick);
      container.addEventListener("keydown", this.handleArrowKeys, true);

      this._unbindEvents = () => {
        toggleBtn.removeEventListener("mousedown", this.handleToggleMouseDown);
        toggleBtn.removeEventListener("click", this.handleToggleClick);
        toggleBtn.removeEventListener("keydown", this.handleToggleKeyDown);
        toggleBtn.removeEventListener("blur", this.handleToggleBlur);
        nextBtn.removeEventListener("click", this.handleNextClick);
        transitionBtn.removeEventListener("click", this.handleTransitionClick);
        trueBtn.removeEventListener("click", this.handleTrueClick);
        falseBtn.removeEventListener("click", this.handleFalseClick);
        container.removeEventListener("keydown", this.handleArrowKeys, true);
      };
    }

    _onToggleMouseDown() {
      this.state.toggledByMouse = true;
    }

    _onToggleClick() {
      const { toggleBtn } = this.elements;
      const byPointer = this.state.toggledByMouse;
      this.state.toggledByMouse = false;

      const askedResume = this._toggleQuiz();
      if (askedResume) {
        this.state.resumeByPointer = byPointer;
        return;
      }
      if (byPointer) return;

      document.body.classList.remove("using-mouse");
      toggleBtn.focus({ preventScroll: true });
      Quiz._setFocusRing(toggleBtn, true);
      // Focus zopakujeme po dokončení události, jinak ho prohlížeč přebije
      setTimeout(() => {
        if (document.activeElement !== toggleBtn) {
          toggleBtn.focus({ preventScroll: true });
        }
        Quiz._setFocusRing(toggleBtn, true);
      }, 0);
    }

    _onToggleKeyDown() {
      this.state.toggledByMouse = false;
    }

    _onToggleBlur() {
      Quiz._setFocusRing(this.elements.toggleBtn, false);
    }

    _onTrueClick() {
      this._answerMyth(true);
    }

    _onFalseClick() {
      this._answerMyth(false);
    }

    _onArrowKeys(e) {
      const keys = [
        "ArrowDown",
        "ArrowRight",
        "ArrowUp",
        "ArrowLeft",
        "Home",
        "End",
      ];
      if (!keys.includes(e.key)) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;

      const button = e.target.closest(".quiz-option, .quiz-myth-btn");
      if (!button) return;

      const group = button.closest("#quiz-options, #quiz-myth-buttons");
      if (!group) return;

      const buttons = Array.from(group.querySelectorAll("button"));
      const current = buttons.indexOf(button);
      if (current === -1) return;

      e.preventDefault();

      const last = buttons.length - 1;
      let next;
      if (e.key === "Home") {
        next = 0;
      } else if (e.key === "End") {
        next = last;
      } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        next = current === last ? 0 : current + 1;
      } else {
        next = current === 0 ? last : current - 1;
      }

      buttons[next].focus();
    }

    static _create(tag, className, text) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text) element.textContent = text;
      return element;
    }

    static _shuffleIndexes(array) {
      // Mícháme indexy místo otázek, aby šlo pořadí uložit a obnovit
      const order = array.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return order;
    }

    static _pick(array) {
      return array[Math.floor(Math.random() * array.length)];
    }

    static _pickDifferent(array, last) {
      if (array.length < 2) return array[0];
      let item;
      do {
        item = Quiz._pick(array);
      } while (item === last);
      return item;
    }

    static _numberWords(n, gender, genitive) {
      if (n < 0 || n > 100) return String(n);
      if (n === 100) return genitive ? "sta" : "sto";

      const ones = (digit) => {
        if (genitive) return ONES_GENITIVE[digit];
        if (gender === "n" && digit === 1) return "jedno";
        if (gender === "n" && digit === 2) return "dvě";
        return ONES_NOMINATIVE[digit];
      };

      if (n < 20) return ones(n);
      const tens = Math.floor(n / 10);
      const digit = n % 10;
      return (
        (genitive ? TENS_GENITIVE : TENS_NOMINATIVE)[tens] +
        (digit ? " " + ones(digit) : "")
      );
    }

    static _plural(n, forms) {
      if (n === 1) return forms[0];
      const lastTwo = n % 100;
      const last = n % 10;
      // Čísla 12 až 14 skloňujeme jinak než ostatní čísla
      if (lastTwo >= 12 && lastTwo <= 14) return forms[2];
      if (last >= 2 && last <= 4) return forms[1];
      return forms[2];
    }

    static _points(n) {
      return (
        Quiz._numberWords(n, "m", false) +
        " " +
        Quiz._plural(n, ["bod", "body", "bodů"])
      );
    }

    static _percentWords(n) {
      return (
        Quiz._numberWords(n, "n", false) +
        " " +
        Quiz._plural(n, ["procento", "procenta", "procent"])
      );
    }

    get _totalSteps() {
      return this.state.choiceData.length + this.state.mythData.length;
    }

    get _phase() {
      return this.state.index < this.state.choiceData.length
        ? "choice"
        : "myth";
    }

    _createImageButton(key) {
      const { imagePathWebp, imagePathPng } = this.config;
      const image = IMAGES[key];

      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-image-btn";
      button.title = "Kliknutím obrázek zvětšíte";
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", image.alt);
      button.setAttribute("aria-description", "Zvětšit obrázek");

      const picture = document.createElement("picture");
      const source = document.createElement("source");
      source.type = "image/webp";
      source.srcset = imagePathWebp + image.file + ".webp";

      const img = document.createElement("img");
      img.src = imagePathPng + image.file + ".png";
      img.alt = "";
      img.decoding = "async";
      img.addEventListener("error", () => source.removeAttribute("srcset"));

      picture.append(source, img);
      button.appendChild(picture);
      button.addEventListener("click", () => this.lightbox.open(image));
      return button;
    }

    _alignCaption(img, caption) {
      const GAP = 8;
      const BUTTON_PADDING = 4;

      img.addEventListener("load", () => {
        try {
          const canvas = document.createElement("canvas");
          const w = (canvas.width = img.naturalWidth);
          const h = (canvas.height = img.naturalHeight);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          const pixels = ctx.getImageData(0, 0, w, h).data;

          let bottom = h - 1;
          search: for (; bottom >= 0; bottom--) {
            for (let x = 0; x < w; x++) {
              if (pixels[(bottom * w + x) * 4 + 3] > 20) break search;
            }
          }

          const empty = (h - 1 - bottom) * ((img.clientWidth || 120) / w);
          caption.style.marginTop = GAP - BUTTON_PADDING - empty + "px";
        } catch (e) {
          /* když měření nejde, zůstane mezera z CSS */
        }
      });
    }
    _createImageWithSource(key, button) {
      const image = IMAGES[key];
      if (!image.source) return button;

      const wrapper = Quiz._create("div", "quiz-img-wrapper");
      wrapper.dataset.image = key;
      const caption = Quiz._create("small", "quiz-img-source");
      caption.setAttribute("aria-hidden", "true");
      caption.innerHTML =
        '&copy; Michaela Gažová, 2026. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.cs" target="_blank" rel="noopener noreferrer" tabindex="-1">CC BY-NC-SA</a>';

      wrapper.append(button, caption);
      this._alignCaption(button.querySelector("img"), caption);
      return wrapper;
    }

    _renderTransitionImage() {
      const button = this._createImageButton("brain");
      const gate = this._hideUntilTab(button, () => this.elements.toggleBtn);
      this.elements.transitionImage.replaceChildren(
        gate,
        this._createImageWithSource("brain", button),
      );

      const continueBtn = this.elements.transitionBtn;
      // Shift+Tab z tlačítka "Pokračovat" vrací na obrázek, proto ho nejdřív odkryjeme
      const continueGate = this._hideUntilTab(continueBtn, () => {
        button.removeAttribute("aria-hidden");
        button.tabIndex = 0;
        return button;
      });
      continueBtn.before(continueGate);
    }

    _toggleQuiz() {
      const { container } = this.elements;
      const askResume = container.hidden && this._hasProgress();

      container.hidden = !container.hidden;

      if (askResume) {
        this._askResume();
        return true;
      }
      this._syncToggleAria();
      return false;
    }

    _syncToggleAria() {
      const { toggleBtn, container } = this.elements;
      const isOpen = !container.hidden;
      toggleBtn.textContent = isOpen ? "Skrýt kvíz" : "Zobrazit kvíz";
      toggleBtn.setAttribute(
        "aria-label",
        isOpen ? "Tlačítko pro skrytí kvízu" : "Tlačítko pro zobrazení kvízu",
      );
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    }
    _hasProgress() {
      const { finished, index, answered, pending } = this.state;
      return !finished && (index > 0 || answered || pending !== null);
    }

    _readSaved() {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const saved = JSON.parse(raw);
        const { choiceData, mythData } = this.state;
        const total = choiceData.length + mythData.length;

        // Uložená data ověřujeme, aby se mohl kvíz mezitím změnit
        const isOrder = (arr, len) =>
          Array.isArray(arr) &&
          arr.length === len &&
          new Set(arr).size === len &&
          arr.every((n) => Number.isInteger(n) && n >= 0 && n < len);

        if (!isOrder(saved.choiceOrder, choiceData.length)) return null;
        if (!isOrder(saved.mythOrder, mythData.length)) return null;
        if (
          !Number.isInteger(saved.index) ||
          saved.index < 1 ||
          saved.index >= total
        )
          return null;
        if (
          !Number.isInteger(saved.score) ||
          saved.score < 0 ||
          saved.score > saved.index
        )
          return null;
        return saved;
      } catch (e) {
        return null;
      }
    }

    _saveProgress(index) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            choiceOrder: this.state.choiceOrder,
            mythOrder: this.state.mythOrder,
            index,
            score: this.state.score,
          }),
        );
      } catch (e) {
        /* úložiště nemusí být dostupné, kvíz funguje i bez něj */
      }
    }

    _clearSaved() {
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        /* nic */
      }
    }

    _applySaved(saved) {
      const el = this.elements;
      const s = this.state;
      s.choiceOrder = saved.choiceOrder;
      s.mythOrder = saved.mythOrder;
      s.index = saved.index;
      s.score = saved.score;
      s.finished = false;
      s.pending = null;

      this._clearAnnouncer();
      el.summary.hidden = true;
      el.summary.replaceChildren();

      if (s.index === s.choiceData.length) {
        this._showTransition(false);
      } else {
        el.transition.hidden = true;
        el.body.hidden = false;
        this._loadStep(false);
      }
    }
    _createResumeDialog() {
      const { container } = this.elements;

      const panel = Quiz._create("div", "quiz-resume");
      panel.hidden = true;

      const card = Quiz._create("div", "quiz-resume-card");
      card.setAttribute("role", "dialog");
      card.setAttribute("aria-label", "Chcete pokračovat v kvízu?");
      card.setAttribute("aria-describedby", "quiz-resume-text");

      const title = Quiz._create(
        "h2",
        "quiz-resume-title",
        "Chcete pokračovat v kvízu?",
      );
      title.setAttribute("aria-hidden", "true");

      const text = Quiz._create("p", "quiz-resume-text");
      text.id = "quiz-resume-text";

      const actions = Quiz._create("div", "quiz-resume-actions");

      const continueBtn = Quiz._create("button", "quiz-btn", "Pokračovat");
      continueBtn.type = "button";
      continueBtn.addEventListener("click", () => this._closeResume(false));

      const restartBtn = Quiz._create(
        "button",
        "quiz-resume-secondary",
        "Začít znovu",
      );
      restartBtn.type = "button";
      restartBtn.addEventListener("click", () => this._closeResume(true));

      [continueBtn, restartBtn].forEach((button) => {
        button.setAttribute("aria-hidden", "true");
        button.addEventListener("focus", () =>
          button.removeAttribute("aria-hidden"),
        );
        button.addEventListener("blur", () =>
          button.setAttribute("aria-hidden", "true"),
        );
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          this._closeResume(false);
        }
      });

      actions.append(continueBtn, restartBtn);
      card.append(title, text, actions);
      panel.append(card);

      container.prepend(panel);

      this.elements.resumeDialog = panel;
      this.elements.resumeText = text;
      this.elements.resumeContinue = continueBtn;
    }
    _askResume() {
      const { resumeDialog, resumeText, resumeContinue, body, transition } =
        this.elements;
      const { index, answered, pending } = this.state;
      // Zodpovězenou otázku počítáme, i když se ještě nepřešlo na další
      const done = pending
        ? pending.index
        : index + (answered && transition.hidden ? 1 : 0);

      resumeText.textContent =
        "Máte rozpracovaný kvíz (" +
        done +
        " z " +
        this._totalSteps +
        " otázek). Chcete pokračovat?";

      body.inert = true;
      transition.inert = true;
      resumeDialog.hidden = false;
      resumeContinue.removeAttribute("aria-hidden");
      setTimeout(() => resumeContinue.focus(), 50);
    }

    _closeResume(restart) {
      const { resumeDialog, body, transition, toggleBtn } = this.elements;
      if (!resumeDialog || resumeDialog.hidden) return;

      resumeDialog.hidden = true;
      body.inert = false;
      transition.inert = false;
      this._syncToggleAria();

      if (restart) {
        this._clearSaved();
        this.state.pending = null;
        this._restart(false);
        this._announce("Kvíz začíná od začátku.");
      } else {
        if (this.state.pending) this._applySaved(this.state.pending);
        this._announce("Pokračujete tam, kde jste skončili.");
      }

      if (!this.state.resumeByPointer) {
        document.body.classList.remove("using-mouse");
        toggleBtn.focus({ preventScroll: true });
        Quiz._setFocusRing(toggleBtn, true);
      }
    }

    _updateProgress() {
      const { progressLabel, progressBar, progressTrack, roundLabel } =
        this.elements;
      const { index } = this.state;
      const percent = Math.round((index / this._totalSteps) * 100);

      progressLabel.textContent =
        "Otázka " + (index + 1) + " z " + this._totalSteps;
      progressBar.style.width = percent + "%";
      progressTrack.setAttribute("aria-valuenow", String(percent));
      progressTrack.setAttribute(
        "aria-valuetext",
        "Otázka " +
          Quiz._numberWords(index + 1, "f", false) +
          " z " +
          Quiz._numberWords(this._totalSteps, "f", true),
      );
      if (this._phase === "choice") {
        roundLabel.removeAttribute("aria-hidden");
      } else {
        roundLabel.setAttribute("aria-hidden", "true");
      }
      roundLabel.textContent =
        this._phase === "choice"
          ? "1. kolo: Výběr z možností"
          : "2. kolo: Otázky k zamyšlení";
      this._updateScore();
    }

    _updateScore() {
      const { scoreLabel } = this.elements;
      scoreLabel.textContent =
        "Skóre: " + this.state.score + "/" + this._totalSteps;
      scoreLabel.setAttribute("aria-hidden", "true");
    }

    _resetStepUI() {
      const el = this.elements;

      if (el.mythSpoken) {
        el.mythSpoken.remove();
        el.mythSpoken = null;
      }
      el.question.removeAttribute("aria-hidden");
      el.result.className = "quiz-result";
      el.feedback.textContent = "";
      el.explain.textContent = "";
      el.nextBtn.hidden = true;

      el.options.replaceChildren();
      el.options.hidden = true;
      el.statement.hidden = true;
      el.mythButtons.hidden = true;

      [el.trueBtn, el.falseBtn].forEach((button) => this._resetButton(button));
    }

    _resetButton(button) {
      button.classList.remove(
        "quiz-correct",
        "quiz-wrong",
        "quiz-anim-pop",
        "quiz-anim-shake",
        "quiz-locked",
      );
      button.removeAttribute("tabindex");
      button
        .querySelectorAll(".quiz-mark, .quiz-sr-only")
        .forEach((node) => node.remove());
    }

    _loadStep(shouldFocus) {
      const el = this.elements;
      this.state.answered = false;
      this._resetStepUI();
      this._updateProgress();

      if (this._phase === "choice") {
        this._loadChoiceStep();
      } else {
        this._loadMythStep();
      }

      if (shouldFocus) {
        if (el.mythSpoken) {
          el.mythSpoken.focus();
        } else {
          el.options.focus();
        }
      }
    }

    _loadChoiceStep() {
      const el = this.elements;
      const { choiceData, choiceOrder, index } = this.state;
      const data = choiceData[choiceOrder[index]];
      this.state.currentChoice = data;

      el.question.textContent = data.q;

      // Otázku čtečka čte z popisku skupiny, viditelný text je pro ni skrytý
      el.question.setAttribute("aria-hidden", "true");

      el.options.hidden = false;
      el.options.setAttribute("role", "listbox");
      el.options.tabIndex = -1;
      el.options.style.setProperty("outline", "none", "important");
      el.options.removeAttribute("aria-labelledby");
      el.options.setAttribute(
        "aria-label",
        "Otázka: " +
          data.q +
          " Vyberte jednu ze " +
          Quiz._numberWords(data.options.length, "f", true) +
          " možností.",
      );

      data.options.forEach((optionText, i) => {
        const button = Quiz._create("button", "quiz-option", optionText);
        button.type = "button";
        button.setAttribute("role", "option");
        button.setAttribute("aria-selected", "false");
        button.setAttribute("tabindex", "0");
        button.addEventListener("click", () => this._answerChoice(i, button));
        el.options.appendChild(button);
      });
    }

    _loadMythStep() {
      const el = this.elements;
      const { mythData, mythOrder, index, choiceData } = this.state;
      const mythIndex = index - choiceData.length;
      const data = mythData[mythOrder[mythIndex]];
      this.state.currentMyth = data;

      el.question.textContent = "Rozhodněte: Ano, nebo ne?";

      // Otázku čtečka čte z neviditelného odstavce, viditelný text je pro ni skrytý
      const spoken = Quiz._create(
        "p",
        "quiz-sr-only",
        "Ano, nebo ne? Otázka: „" + data.statement + "“",
      );
      spoken.tabIndex = -1;
      el.question.before(spoken);
      el.mythSpoken = spoken;
      el.question.setAttribute("aria-hidden", "true");
      el.statement.setAttribute("aria-hidden", "true");
      el.statement.textContent = "„" + data.statement + "“";
      el.statement.hidden = false;
      el.mythButtons.hidden = false;

      el.mythButtons.setAttribute("role", "listbox");
      el.mythButtons.removeAttribute("aria-labelledby");
      el.mythButtons.setAttribute(
        "aria-label",
        "Vyberte jednu ze dvou možností.",
      );
      [el.trueBtn, el.falseBtn].forEach((button) => {
        button.setAttribute("role", "option");
        button.setAttribute("aria-selected", "false");
        button.setAttribute("tabindex", "0");
      });
    }

    _answerChoice(chosenIndex, chosenButton) {
      if (this.state.answered) return;
      this.state.answered = true;

      const data = this.state.currentChoice;
      const isCorrect = chosenIndex === data.correct;

      this.elements.options.querySelectorAll("button").forEach((button, i) => {
        this._lockButton(button);
        const isCorrectOption = i === data.correct;
        const isChosen = i === chosenIndex;
        if (isCorrectOption || isChosen) {
          this._markChoice(button, isCorrectOption, isChosen);
        }
      });

      chosenButton.setAttribute("aria-selected", "true");
      this._animate(chosenButton, isCorrect);
      this._showResult(isCorrect, data.explain);
    }

    _answerMyth(choice) {
      if (this.state.answered) return;
      this.state.answered = true;

      const data = this.state.currentMyth;
      const isCorrect = choice === data.isTrue;
      const buttons = [
        { button: this.elements.trueBtn, value: true },
        { button: this.elements.falseBtn, value: false },
      ];

      buttons.forEach(({ button, value }) => {
        this._lockButton(button);
        const isCorrectOption = value === data.isTrue;
        const isChosen = value === choice;
        if (isCorrectOption || isChosen) {
          this._markChoice(button, isCorrectOption, isChosen);
        }
        if (isChosen) {
          button.setAttribute("aria-selected", "true");
          this._animate(button, isCorrect);
        }
      });

      this._showResult(isCorrect, data.explain);
    }

    _lockButton(button) {
      button.classList.add("quiz-locked");
      button.setAttribute("tabindex", "-1");
    }

    _markChoice(button, isCorrectOption, isChosen) {
      // Čtečka nevidí barvy ani značky, proto výsledek dopíšeme textem
      let srText;
      if (isCorrectOption) {
        srText = isChosen ? " (vaše odpověď, správně)" : " (správná odpověď)";
      } else {
        srText = " (vaše odpověď, špatně)";
      }

      const mark = Quiz._create(
        "span",
        "quiz-mark",
        isCorrectOption ? "✓" : "✗",
      );
      mark.setAttribute("aria-hidden", "true");

      button.classList.add(isCorrectOption ? "quiz-correct" : "quiz-wrong");
      button.append(mark, Quiz._create("span", "quiz-sr-only", srText));
    }

    _animate(button, isCorrect) {
      button.classList.add(isCorrect ? "quiz-anim-pop" : "quiz-anim-shake");
    }

    _showResult(isCorrect, explanation) {
      const el = this.elements;
      if (isCorrect) this.state.score += 1;

      const key = isCorrect ? "lastGood" : "lastBad";
      const text = Quiz._pickDifferent(
        isCorrect ? GOOD_MESSAGES : BAD_MESSAGES,
        this.state[key],
      );
      this.state[key] = text;
      el.feedback.textContent = text;

      el.explain.textContent = explanation;
      el.result.classList.add(
        isCorrect ? "quiz-result-correct" : "quiz-result-wrong",
      );

      this._updateScore();
      el.nextBtn.textContent =
        this.state.index === this._totalSteps - 1
          ? "Zobrazit výsledek"
          : "Další otázka";
      el.nextBtn.hidden = false;
      const next = this.state.index + 1;
      if (next < this._totalSteps) this._saveProgress(next);
    }

    _next() {
      const wasLastChoiceStep =
        this.state.index === this.state.choiceData.length - 1;
      this.state.index += 1;

      if (this.state.index >= this._totalSteps) {
        this._showSummary();
        return;
      }
      if (wasLastChoiceStep) {
        this._showTransition();
        return;
      }
      this._loadStep(true);
    }

    _showTransition(shouldFocus = true) {
      const el = this.elements;
      this._updateProgress();
      el.roundLabel.setAttribute("aria-hidden", "true");
      el.body.hidden = true;
      el.transition.hidden = false;

      const paragraph = el.transition.querySelector("p");
      const spokenText =
        el.transitionTitle.textContent.trim() +
        ". " +
        (paragraph ? paragraph.textContent.trim() : "");
      el.transitionTitle.setAttribute("aria-hidden", "true");
      if (paragraph) paragraph.setAttribute("aria-hidden", "true");

      if (!el.transitionSpoken) {
        el.transitionSpoken = Quiz._create("p", "quiz-sr-only");
        el.transitionSpoken.tabIndex = -1;
        el.transition.prepend(el.transitionSpoken);
      }
      el.transitionSpoken.textContent = spokenText;
      this._clearAnnouncer();
      if (shouldFocus) el.transitionSpoken.focus();
    }

    _startMythRound() {
      this._clearAnnouncer();
      this.elements.transition.hidden = true;
      this.elements.body.hidden = false;
      this._loadStep(true);
    }

    _showSummary() {
      const el = this.elements;
      const total = this._totalSteps;
      const { score } = this.state;
      const percent = Math.round((score / total) * 100);
      const tier = RESULT_TIERS.find((item) => percent >= item.min);

      this.state.finished = true;
      this._clearSaved();
      el.progressBar.style.width = "100%";
      el.progressTrack.setAttribute("aria-valuenow", "100");
      el.progressTrack.setAttribute("aria-valuetext", "Hotovo");
      el.progressLabel.textContent = "Hotovo";
      el.roundLabel.textContent = "Výsledek";
      el.roundLabel.setAttribute("aria-hidden", "true");
      el.body.hidden = true;
      el.transition.hidden = true;

      const badge = Quiz._create("div", "quiz-badge quiz-anim-badge");
      const badgeButton = this._createImageButton(tier.image);
      badge.append(
        this._hideUntilTab(badgeButton, () => el.toggleBtn),
        this._createImageWithSource(tier.image, badgeButton),
      );

      const spokenText =
        "Výsledek: " +
        Quiz._points(score) +
        " z " +
        Quiz._numberWords(total, "m", true) +
        ", " +
        Quiz._percentWords(percent) +
        ". " +
        tier.badge +
        ". " +
        tier.message;

      const scoreHeading = Quiz._create(
        "h2",
        "quiz-summary-score",
        score + " z " + total + " bodů (" + percent + " %)",
      );
      const badgeLabel = Quiz._create("p", "quiz-badge-label", tier.badge);
      const breakdown = Quiz._create("p", "quiz-summary-breakdown");
      const message = Quiz._create("p", "quiz-summary-message", tier.message);
      [scoreHeading, badgeLabel, breakdown, message].forEach((node) =>
        node.setAttribute("aria-hidden", "true"),
      );

      const spoken = Quiz._create("p", "quiz-sr-only", spokenText);
      spoken.tabIndex = -1;

      const restartBtn = Quiz._create("button", "quiz-btn", "Zkusit znovu");
      restartBtn.type = "button";
      restartBtn.addEventListener("click", () => this._restart(true));

      restartBtn.setAttribute("aria-hidden", "true");
      restartBtn.tabIndex = -1;
      const restartGate = Quiz._create("span", "quiz-sr-only");
      restartGate.tabIndex = 0;

      // Shift+Tab z tlačítka "Zkusit znovu" vrací na odznak
      restartGate.addEventListener("focus", (e) => {
        if (e.relatedTarget === restartBtn) {
          badgeButton.removeAttribute("aria-hidden");
          badgeButton.tabIndex = 0;
          badgeButton.focus();
          return;
        }
        restartBtn.removeAttribute("aria-hidden");
        restartBtn.tabIndex = 0;
        restartBtn.focus();
      });
      restartBtn.addEventListener("blur", () => {
        restartBtn.setAttribute("aria-hidden", "true");
        restartBtn.tabIndex = -1;
      });

      el.summary.replaceChildren(
        spoken,
        badge,
        badgeLabel,
        scoreHeading,
        message,
        restartGate,
        restartBtn,
      );
      el.summary.hidden = false;
      this._clearAnnouncer();
      spoken.focus();
    }

    _buildPrintView() {
      const { container } = this.elements;
      const { choiceData, mythData } = this.state;
      const make = Quiz._create;
      const letter = (i) => String.fromCharCode(65 + i);

      const root = make("div", "quiz-print");
      root.setAttribute("aria-hidden", "true");

      root.append(make("h1", "quiz-print-title", "Kvíz"));
      root.append(
        make("p", "quiz-print-name", "Jméno: ______________________"),
      );

      // 1. kolo
      root.append(make("h2", "quiz-print-round", "1. kolo: Výběr z možností"));
      choiceData.forEach((item, i) => {
        const box = make("div", "quiz-print-item");
        box.append(make("p", "quiz-print-q", i + 1 + ". " + item.q));
        const list = make("ul", "quiz-print-options");
        item.options.forEach((text, j) => {
          list.append(make("li", "", letter(j) + ") " + text));
        });
        box.append(list);
        root.append(box);
      });

      // 2. kolo
      root.append(make("h2", "quiz-print-round", "2. kolo: Ano, nebo ne?"));
      mythData.forEach((item, i) => {
        const box = make("div", "quiz-print-item");
        box.append(
          make("p", "quiz-print-q", i + 1 + ". „" + item.statement + "“"),
        );
        box.append(make("p", "quiz-print-tf", "Ano / Ne"));
        root.append(box);
      });

      // Správné odpovědi
      if (this.config.printAnswers) {
        const key = make("div", "quiz-print-key");

        key.append(make("h2", "quiz-print-round", "Správné odpovědi: 1. kolo"));
        const list1 = make("ul", "quiz-print-answers");
        choiceData.forEach((item, i) => {
          const li = make("li");
          li.append(
            make("strong", "", i + 1 + ". " + letter(item.correct) + ":"),
            document.createTextNode(" " + item.explain),
          );
          list1.append(li);
        });
        key.append(list1);

        key.append(make("h2", "quiz-print-round", "Správné odpovědi: 2. kolo"));
        const list2 = make("ul", "quiz-print-answers");
        mythData.forEach((item, i) => {
          const li = make("li");
          li.append(
            make(
              "strong",
              "",
              i + 1 + ". " + (item.isTrue ? "Ano" : "Ne") + ":",
            ),
            document.createTextNode(" " + item.explain),
          );
          list2.append(li);
        });
        key.append(list2);

        root.append(key);
      }

      container.append(root);
      this.elements.printView = root;
    }
    _restart(shouldFocus) {
      const el = this.elements;
      this.state.choiceOrder = Quiz._shuffleIndexes(this.state.choiceData);
      this.state.mythOrder = Quiz._shuffleIndexes(this.state.mythData);
      this.state.index = 0;
      this.state.score = 0;
      this.state.finished = false;

      this._clearAnnouncer();
      el.summary.hidden = true;
      el.summary.replaceChildren();
      el.transition.hidden = true;
      el.body.hidden = false;
      this._loadStep(shouldFocus);
    }

    destroy() {
      if (this._unbindEvents) this._unbindEvents();
      if (this.lightbox) this.lightbox.destroy();
      if (this.elements.announcer) this.elements.announcer.remove();
      this.lightbox = null;
      if (this.elements.printView) this.elements.printView.remove();
      if (this.elements.resumeDialog) this.elements.resumeDialog.remove();
      this.elements = {};
      this.isInitialized = false;
    }

    getState() {
      const { container } = this.elements;
      return {
        isInitialized: this.isInitialized,
        isOpen: container ? !container.hidden : false,
        phase: this.isInitialized ? this._phase : null,
        step: this.state.index + 1,
        totalSteps: this._totalSteps,
        score: this.state.score,
        answered: this.state.answered,
        config: this.config,
      };
    }
  }

  let quiz;
  document.addEventListener("DOMContentLoaded", function () {
    quiz = new Quiz();
    window.quizState = () => (quiz ? quiz.getState() : null);
  });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = Quiz;
  }
  if (typeof window !== "undefined") {
    window.Quiz = Quiz;
  }
})();

/* (tento script používá formátování prettier) */