/**
 * FlashcardManager - Přístupnost kartiček pro procvičování pojmů
 *
 * Na základě HTML a CSS doplňuje kartičky o atributy ARIA, které zajišťují přístupnost, a umožňuje jejich ovládání pomocí klávesnice.
 * Zajišťuje pohyb mezi kartičkami šipkami (nahoru/dolů/doleva/doprava), pořadí při procházení klávesou Tab a hlášení (rozbalení/sbalení/otočení) čtečkám obrazovky.
 *
 * @fileoverview Přístupnost kartiček s pojmy pro uživatele klávesnice a čteček
 * @author Michaela Gažová
 * @version 1.0.0
 * @since 2026-11-03
 * @updated 2026-11-19
 * @license MIT
 */



(function () {
  const GENITIVE_ONES = [
    "nuly",
    "jedné",
    "dvou",
    "tří",
    "čtyř",
    "pěti",
    "šesti",
    "sedmi",
    "osmi",
    "devíti",
  ];
  const GENITIVE_TEENS = [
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
  const GENITIVE_TENS = [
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

      this.elements = {};
      this.announceTimeout = null;
      this.isInitialized = false;

      this.handleKeydown = this._onKeydown.bind(this);
      this.handleFocusIn = this._onFocusIn.bind(this);
      this.handleHeadingClick = this._onHeadingClick.bind(this);
      this.handleToggleChange = this._onToggleChange.bind(this);
      this.handleCardChange = this._onCardChange.bind(this);

      this.init();
    }

    init() {
      try {
        this._cacheElements();
        if (!this._validateElements()) return;
        this._setupAccessibility();
        this._bindEvents();
        this.isInitialized = true;
      } catch (error) {
        console.error(`Flashcard manager init failed:`, error);
      }
    }

    _cacheElements() {
      const {
        toggleSelector,
        containerSelector,
        cardSelector,
        rowSelector,
        labelsSelector,
        collapseSelector,
        liveSelector,
        noteSelector,
      } = this.config;

      const toggle = document.querySelector(toggleSelector);
      const container = document.querySelector(containerSelector);
      const heading = toggle ? toggle.previousElementSibling : null;

      this.elements = {
        toggle,
        container,
        heading,
        headingLink: heading ? heading.querySelector("a") : null,
        liveRegion: document.querySelector(liveSelector),
        note: document.querySelector(noteSelector),
        row: document.querySelector(rowSelector),
        collapse: document.querySelector(collapseSelector),
        labels: Array.from(document.querySelectorAll(labelsSelector)),
        cards: Array.from(document.querySelectorAll(cardSelector)),
        overlayLabel: container
          ? container.querySelector(`label[for="FC-show"]`)
          : null,
      };
    }

    _validateElements() {
      const { toggle, container } = this.elements;
      return Boolean(toggle && container);
    }

    _onKeydown(e) {
      this._handleEnter(e);
      this._handleArrows(e);
      this._handleCollapseKey(e);
      this._handleTabOrder(e);
    }

    _handleEnter(e) {
      if (e.key !== "Enter") return;
      const { toggle, cards } = this.elements;
      const el = e.target;
      // Enter checkbox nepřepíná, proto ho přepínáme ručně
      if (el === toggle || cards.includes(el)) {
        e.preventDefault();
        el.click();
      }
    }

    _handleArrows(e) {
      const keys = [
        "ArrowRight",
        "ArrowDown",
        "ArrowLeft",
        "ArrowUp",
        "Home",
        "End",
      ];
      if (!keys.includes(e.key)) return;

      const { toggle, collapse, cards, note } = this.elements;
      const el = e.target;
      const index = cards.indexOf(el);
      if (index === -1) return;

      const lastIndex = cards.length - 1;
      let target = el;

      // Za poslední kartičkou následuje poznámka k pojmu
      if (e.key === "ArrowRight") {
        target = index < lastIndex ? cards[index + 1] : note || collapse || el;
      } else if (e.key === "ArrowLeft") {
        target = index > 0 ? cards[index - 1] : toggle || el;
      } else if (e.key === "ArrowDown") {
        target = this._findVertical(index, 1) || note || collapse || el;
      } else if (e.key === "ArrowUp") {
        target = this._findVertical(index, -1) || toggle || el;
      } else if (e.key === "Home") {
        target = cards[0];
      } else if (e.key === "End") {
        target = cards[lastIndex];
      }

      e.preventDefault();
      target.focus();
    }

    _findVertical(index, direction) {
      const { cards } = this.elements;
      const tolerance = this.config.rowTolerance;
      // Input je schovaný, polohu kartičky proto zjišťujeme z jeho labelu
      const getRect = (card) =>
        (card.nextElementSibling || card).getBoundingClientRect();

      const current = getRect(cards[index]);
      const centerX = current.left + current.width / 2;

      let target = null;
      let bestRow = Infinity;
      let bestCol = Infinity;

      cards.forEach((card, i) => {
        if (i === index) return;

        const rect = getRect(card);
        const row =
          direction > 0 ? rect.top - current.top : current.top - rect.top;
        if (row <= tolerance) return;

        const col = Math.abs(rect.left + rect.width / 2 - centerX);
        const nearerRow = row < bestRow - tolerance;
        const sameRow = Math.abs(row - bestRow) <= tolerance;

        if (nearerRow || (sameRow && col < bestCol)) {
          target = card;
          bestRow = row;
          bestCol = col;
        }
      });

      return target;
    }
    _handleCollapseKey(e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      const { toggle, labels } = this.elements;
      if (!labels.includes(e.target)) return;

      // Po sbalení/rozbalení kartiček se vrací focus na přepínač, aby se neztratil
      e.preventDefault();
      toggle.click();
      toggle.focus();
    }

    _handleTabOrder(e) {
      const { toggle, collapse, cards, heading, headingLink, note } =
        this.elements;
      if (!toggle.checked || !cards.length) return;

      const el = e.target;
      const first = cards[0];
      const last = cards[cards.length - 1];
      let target = null;

      const selection = window.getSelection();
      // Tab může začínat v nadpisu, i když focus není na odkazu
      const fromHeading =
        el === headingLink ||
        (heading &&
          (el === document.body || el === document.documentElement) &&
          selection &&
          selection.anchorNode &&
          heading.contains(selection.anchorNode));

      if (e.key === "Tab") {
        if (fromHeading && !e.shiftKey) target = first;
        else if (el === toggle && !e.shiftKey) target = first;
        else if (el === collapse && e.shiftKey) target = note || last;
        else if (note && el === note && e.shiftKey) target = last;
        else if (note && el === note && !e.shiftKey) target = collapse;
        else if (el === last && !e.shiftKey) target = note || collapse;
        else if (el === first && e.shiftKey) target = toggle;
      } else if (
        el === collapse &&
        (e.key === "ArrowLeft" || e.key === "ArrowUp")
      ) {
        target = note || last;
      } else if (
        el === toggle &&
        (e.key === "ArrowRight" || e.key === "ArrowDown")
      ) {
        target = first;
      }

      if (target) {
        e.preventDefault();
        target.focus();
      }
    }

    _onHeadingClick(e) {
      const { heading, headingLink } = this.elements;
      if (!heading || !heading.contains(e.target)) return;

      if (headingLink && !headingLink.contains(e.target)) {
        // Kliknutí do nadpisu přesouvá focus na odkaz bez posunu stránky
        headingLink.focus({ preventScroll: true });
      }
    }

    _onFocusIn(e) {
      const { toggle, row, labels, cards } = this.elements;
      const el = e.target;
      let target = null;

      if (cards.includes(el)) {
        target = el.nextElementSibling;
      } else if (el === toggle) {
        target = row;
      } else if (labels.includes(el)) {
        target = el.parentElement;
      }

      if (!target) return;

      const header = document.querySelector(this.config.headerSelector);
      const topEdge = header ? header.getBoundingClientRect().height : 0;
      const margin = this.config.scrollMargin;
      const rect = target.getBoundingClientRect();

      if (
        // Posouváme stránku jen, když je prvek schovaný za headerem nebo mimo obrazovku
        rect.top < topEdge + margin ||
        rect.bottom > window.innerHeight - margin
      ) {
        target.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }

    _setupAccessibility() {
      const { toggle, container, overlayLabel, labels, cards, note } =
        this.elements;
      const count = cards.length;

      container.setAttribute("role", "application");
      container.setAttribute("aria-roledescription", "kartičky s pojmy");
      container.setAttribute("aria-label", "Kartičky s pojmy");

      toggle.setAttribute("role", "button");
      if (note) note.setAttribute("role", "note");
      this._updateNoteTabindex();
      if (container.id) toggle.setAttribute("aria-controls", container.id);
      this._updateToggleLabel();

      // Labely jsou jen vizuální, čtečky čtou inputy
      if (overlayLabel) overlayLabel.setAttribute("aria-hidden", "true");
      if (labels.length > 1) {
        labels[0].setAttribute("aria-hidden", "true");
        labels[1].setAttribute("aria-label", "Sbalit kartičky");
      }

      cards.forEach((card, i) => {
        const label = card.nextElementSibling;
        if (!label) return;

        const front = label.querySelector(".flashcard-front p");
        const back = label.querySelector(".flashcard-back p");
        if (!front || !back) return;

        card.dataset.term = front.textContent.trim();
        // Hvězdičku čtečka nečte, proto ji z definice odstraňujeme
        card.dataset.definition = back.textContent.trim().replace(/\*$/, "");
        if (card.dataset.hasNote === "true" && note) {
          if (!note.id) note.id = "FC-note";
          card.setAttribute("aria-describedby", note.id);
        }

        card.setAttribute("role", "button");
        card.setAttribute("aria-roledescription", "kartičky");
        card.setAttribute(
          "aria-label",
          `${card.dataset.term}, ${i + 1} z ${this._toGenitive(count)}, stisknutím zobrazíte nebo skryjete definici`,
        );

        label.setAttribute("aria-hidden", "true");
      });
    }

    _updateToggleLabel() {
      const { toggle } = this.elements;
      toggle.setAttribute(
        "aria-label",
        toggle.checked
          ? "Sbalit kartičky s pojmy"
          : "Rozbalit kartičky s pojmy",
      );
    }

    _updateNoteTabindex() {
      const { toggle, note } = this.elements;
      if (!note) return;
      note.setAttribute("tabindex", toggle.checked ? "0" : "-1");
    }

    _onToggleChange() {
      this._updateNoteTabindex();
      this._updateToggleLabel();
      if (this.elements.toggle.checked) {
        this._announce(
          `Kartičky rozbaleny, celkem ${this.elements.cards.length} kartiček. Mezi kartičkami se pohybujete klávesou Tab nebo šipkami, Enter nebo mezerník kartičku otočí.`,
        );
      }
    }

    _onCardChange(e) {
      const card = e.target;
      if (!this.elements.cards.includes(card) || !card.dataset.term) return;

      if (card.checked) {
        this._announce(
          `Kartička otočena. Definice pojmu ${card.dataset.term}: ${card.dataset.definition}`,
        );
      } else {
        this._announce(`Kartička otočena zpět. Pojem: ${card.dataset.term}`);
      }
    }

    _announce(text) {
      const { liveRegion } = this.elements;
      if (!liveRegion) return;

      if (this.announceTimeout) clearTimeout(this.announceTimeout);

      // Reset textu zajistí, že se stejné hlášení přečte znovu
      liveRegion.textContent = "";
      this.announceTimeout = setTimeout(() => {
        liveRegion.textContent = text;
      }, this.config.announceDelay);
    }

    _toGenitive(n) {
      // Aktuální (aktivní) kartičku čteme ve 2.pádu (např. dva z devatenácti)
      if (n < 10) return GENITIVE_ONES[n];
      if (n < 20) return GENITIVE_TEENS[n - 10];
      if (n < 100) {
        const unit = n % 10;
        return (
          GENITIVE_TENS[Math.floor(n / 10)] +
          (unit ? " " + GENITIVE_ONES[unit] : "")
        );
      }
      return String(n);
    }

    _bindEvents() {
      const { toggle, container } = this.elements;

      document.addEventListener("keydown", this.handleKeydown);
      document.addEventListener("focusin", this.handleFocusIn);
      document.addEventListener("click", this.handleHeadingClick);
      toggle.addEventListener("change", this.handleToggleChange);
      container.addEventListener("change", this.handleCardChange);

      this._unbindEvents = () => {
        document.removeEventListener("keydown", this.handleKeydown);
        document.removeEventListener("focusin", this.handleFocusIn);
        document.removeEventListener("click", this.handleHeadingClick);
        toggle.removeEventListener("change", this.handleToggleChange);
        container.removeEventListener("change", this.handleCardChange);
        if (this.announceTimeout) {
          clearTimeout(this.announceTimeout);
          this.announceTimeout = null;
        }
      };
    }

    destroy() {
      if (this._unbindEvents) this._unbindEvents();
      this.elements = {};
      this.isInitialized = false;
    }

    getState() {
      const { toggle, cards } = this.elements;
      return {
        isInitialized: this.isInitialized,
        expanded: toggle ? toggle.checked : false,
        cardCount: cards ? cards.length : 0,
        flippedCount: cards ? cards.filter((card) => card.checked).length : 0,
        config: this.config,
      };
    }
  }

  let flashcardManager;
  document.addEventListener("DOMContentLoaded", function () {
    flashcardManager = new FlashcardManager();
    window.flashcardManagerState = () =>
      flashcardManager ? flashcardManager.getState() : null;
  });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = FlashcardManager;
  }
  if (typeof window !== "undefined") {
    window.FlashcardManager = FlashcardManager;
  }
})();

/* (tento script používá formátování prettier) */