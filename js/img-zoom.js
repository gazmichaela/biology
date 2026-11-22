/**
 * ModalImageViewer - Systém pro zobrazení obrázků v modálním okně
 *
 * Umožňuje responzivní prohlížení obrázků s možností zoomování (klik/tap pro desktop, jen klik pro mobile), posouvání a touch ovládání.
 * Automaticky detekuje zařízení a optimalizuje UX pro desktop i mobilní platformy.
 *
 * @fileoverview Modální prohlížeč obrázků s možností zoomu
 * @author Michaela Gažová
 * @version 2.2.0
 * @since 2025-05-05
 * @updated 2026-11-13
 * @license MIT
 */



(function () {
  // Skript se nesmí spustit dvakrát, jinak vzniknou dvě instance sdílející jedno okno
  if (window.__modalImageViewerLoaded) return;
  window.__modalImageViewerLoaded = true;

  class ModalImageViewer {
    constructor(options) {
      options = options || {};
      this.debounceDelay = options.debounceDelay || 100;

      this.selectors = {
        zoomableImages: "img.zoomable",
        modal: ".modal-image-viewer",
        modalImg: ".modal-content",
        closeButton: ".modal-close",
        sourceContainer: ".source-container",
        imageContainer: ".image-container",
        mainContainer: ".main-container",
        closeBtnContainer: ".close-btn-container",
      };

      this.cssClasses = {
        modal: "modal-image-viewer",
        modalContent: "modal-content",
        modalClose: "modal-close",
        sourceContainer: "source-container",
        imageContainer: "image-container",
        mainContainer: "main-container",
        closeBtnContainer: "close-btn-container",
      };

      this.elements = {};
      this.state = {
        // isDragging, wasDragging - rozlišujeme tažení od kliknutí
        isDragging: false,
        wasDragging: false,
        isZoomed: false,
        currentScale: 1,
        translateX: 0,
        translateY: 0,
        startX: 0,
        startY: 0,
        lastX: 0,
        lastY: 0,
        imgNaturalWidth: 0,
      };

      this.isMobile =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent,
        );
      this.isInitialized = false;
      this.lastPointerTime = 0;
      this.lastMoveTime = 0;
      this.pointerWasReal = false;
      this.lastFocused = null;
      this.scrollY = 0;

      this.handleResize = this._debounce(
        this._onResize.bind(this),
        this.debounceDelay,
      );
      this.handleKeydown = this._onKeydown.bind(this);

      this.init();
    }

    init() {
      this._createModalStructure();
      this._cacheElements();
      this._addNoSelectionStyles();
      this._setupEventListeners();
      this._preloadImages();
      this.isInitialized = true;
    }

    _createModalStructure() {
      if (document.querySelector(this.selectors.modal)) return;

      this.elements.modal = this._createElement("div", {
        className: this.cssClasses.modal,
        styles: {
          display: "none",
          position: "fixed",
          zIndex: "1000",
          left: "0",
          top: "0",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "rgba(0, 0, 0, 0.9)",
          alignItems: "center",
          justifyContent: "center",
        },
        attributes: {
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Zvětšený obrázek",
        },
      });

      this.elements.mainContainer = this._createElement("div", {
        className: this.cssClasses.mainContainer,
        styles: {
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        },
      });

      this.elements.imageContainer = this._createElement("div", {
        className: this.cssClasses.imageContainer,
        styles: {
          position: "relative",
          width: "90%",
          height: "90%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        },
      });

      this.elements.imageWrapper = this._createElement("div", {
        styles: {
          width: this.isMobile ? "100%" : "82%",
          height: this.isMobile ? "100%" : "82%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      });

      // Základní element pro DOM strukturu (zajišťuje centrování)
      this.elements.modalImg = this._createElement("img", {
        className: this.cssClasses.modalContent,
        styles: {
          display: "block",
          maxWidth: "100%",
          maxHeight: "100%",
          cursor: "zoom-in",
          transition:
            "transform 0.45s cubic-bezier(0.3, 0.7, 0.3, 1), border-radius 0.45s ease",
          objectFit: "contain",
          background: "transparent",
        },
        attributes: {
          // draggable="false" - aby se nezobrazoval ghost při tažení
          draggable: "false",
          tabIndex: -1,
        },
      });

      this.elements.imageWrapper.appendChild(this.elements.modalImg);
      this.elements.imageContainer.appendChild(this.elements.imageWrapper);

      this.elements.sourceContainer = this._createElement("div", {
        className: this.cssClasses.sourceContainer,
        styles: {
          position: "absolute",
          top: "90%",
          transform: "translateY(-90%)",
          right: "20px",
          backgroundColor: "transparent",
          color: "#fff",
          padding: "10px",
          width: "150px",
          fontSize: window.innerWidth < 768 ? "12px" : "14px",
          zIndex: "9999",
          transition: "opacity 0.1s ease",
          opacity: "1",
          textAlign: "left",
        },
      });

      this.elements.closeBtnContainer = this._createElement("div", {
        className: this.cssClasses.closeBtnContainer,
        styles: {
          position: "absolute",
          top: "15px",
          right: "15px",
          width: "30px",
          height: "30px",
          overflow: "hidden",
          zIndex: "1001",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      });

      this.elements.closeButton = this._createElement("span", {
        className: this.cssClasses.modalClose,
        innerHTML: "&times;",
        styles: {
          fontSize: "45px",
          fontWeight: "bold",
          color: "#bbb",
          textDecoration: "none",
          margin: "0",
          padding: "0",
          width: "40px",
          height: "40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          lineHeight: "0.5",
          outline: "none",
          webkitTapHighlightColor: "transparent",
          userSelect: "none",
          webkitUserSelect: "none",
          msUserSelect: "none",
          mozUserSelect: "none",
        },
        attributes: {
          role: "button",
          tabindex: "0",
          "aria-label": "Zavřít zvětšený obrázek",
        },
      });

      this.elements.mainContainer.appendChild(this.elements.imageContainer);
      this.elements.mainContainer.appendChild(this.elements.sourceContainer);
      this.elements.closeBtnContainer.appendChild(this.elements.closeButton);
      this.elements.modal.appendChild(this.elements.closeBtnContainer);
      this.elements.modal.appendChild(this.elements.mainContainer);
      document.body.appendChild(this.elements.modal);
    }

    _createElement(tag, options = {}) {
      const element = document.createElement(tag);

      if (options.className) element.className = options.className;
      if (options.innerHTML) element.innerHTML = options.innerHTML;

      if (options.styles) {
        Object.assign(element.style, options.styles);
      }

      if (options.attributes) {
        Object.entries(options.attributes).forEach(([key, value]) => {
          element.setAttribute(key, value);
        });
      }

      return element;
    }

    _cacheElements() {
      this.elements.modal = document.querySelector(this.selectors.modal);
      this.elements.modalImg = document.querySelector(this.selectors.modalImg);
      this.elements.closeButton = document.querySelector(
        this.selectors.closeButton,
      );
      this.elements.sourceContainer = document.querySelector(
        this.selectors.sourceContainer,
      );
      this.elements.imageContainer = document.querySelector(
        this.selectors.imageContainer,
      );
      this.elements.mainContainer = document.querySelector(
        this.selectors.mainContainer,
      );
      this.elements.closeBtnContainer = document.querySelector(
        this.selectors.closeBtnContainer,
      );
      this.elements.body = document.body;
    }

    _addNoSelectionStyles() {
      const style = document.createElement("style");
      style.innerHTML = `
        img.zoomable, .modal-content {
          -webkit-user-select: none !important;
          -moz-user-select: none !important;
          -ms-user-select: none !important;
          user-select: none !important;
          -webkit-tap-highlight-color: transparent !important;
          outline: none !important;
        }
        img.zoomable:focus, .modal-content:focus {
          outline: none !important;
        }
      `;
      document.head.appendChild(style);
    }

    _setupEventListeners() {
      this._setupImageListeners();
      this._setupModalEventListeners();
      this._setupCloseListeners();

      window.addEventListener("resize", this.handleResize);
      document.addEventListener("keydown", this.handleKeydown);
      // Myš se před kliknutím pohybuje, simulované kliknutí čtečky ne
      document.addEventListener(
        "mousemove",
        () => {
          this.lastMoveTime = Date.now();
        },
        true,
      );
      document.addEventListener(
        "pointerdown",
        () => {
          this.lastPointerTime = Date.now();
          this.pointerWasReal = Date.now() - this.lastMoveTime < 1500;
        },
        true,
      );
    }

    _setupImageListeners() {
      const images = document.querySelectorAll(this.selectors.zoomableImages);
      images.forEach((img) => {
        img.style.cursor = "pointer";
        img.addEventListener("click", (e) => {
          if (e.detail === 0 || (e.touches && e.touches.length > 1)) return;

          const bigSrc = img.getAttribute("data-full") || img.src;
          const fallbackSrc = img.getAttribute("data-fallback") || null;
          const sourceText = img.getAttribute("data-source") || "";
          const thumbSrc = img.src;

          this.openModal(bigSrc, sourceText, thumbSrc, fallbackSrc);
        });
      });
    }

    _setupModalEventListeners() {
      if (this.elements.modalImg) {
        this._setupImageClickListeners();
        this._setupTouchListeners();
        this._setupMouseListeners();
        this._setupWheelListener();
      }
    }

    _setupImageClickListeners() {
      this.elements.modalImg.addEventListener("click", (e) => {
        if (
          !this.isMobile &&
          !this.state.isDragging &&
          !this.state.wasDragging
        ) {
          this._handleZoomToggle(e.clientX, e.clientY);
        }
        e.preventDefault();
        e.stopPropagation();
      });
    }

    _setupTouchListeners() {
      this.elements.modalImg.addEventListener(
        "touchstart",
        (e) => {
          if (this.state.isZoomed) {
            this.state.isDragging = true;
            this.state.wasDragging = false;
            this.state.startX = e.touches[0].clientX;
            this.state.startY = e.touches[0].clientY;
            this.state.lastX = this.state.startX;
            this.state.lastY = this.state.startY;
            this.elements.modalImg.style.transition = "none";
          }
        },
        { passive: true },
      );

      this.elements.modalImg.addEventListener(
        "touchmove",
        (e) => {
          const touchX = e.touches[0].clientX;
          const touchY = e.touches[0].clientY;

          if (this.state.isDragging && this.state.isZoomed) {
            this._handleDrag(touchX, touchY);
            e.preventDefault();
          }
        },
        { passive: false },
      );

      this.elements.modalImg.addEventListener("touchend", () => {
        if (this.state.isDragging) {
          this.state.isDragging = false;
          setTimeout(() => {
            this.state.wasDragging = false;
          }, 100);
        }
      });
    }

    _setupMouseListeners() {
      this.elements.modalImg.addEventListener("mousedown", (e) => {
        if (this.state.isZoomed) {
          this.state.isDragging = true;
          this.state.wasDragging = false;
          this.state.startX = e.clientX;
          this.state.startY = e.clientY;
          this.state.lastX = this.state.startX;
          this.state.lastY = this.state.startY;
          this.elements.modalImg.style.cursor = "grabbing";
          this.elements.modalImg.style.transition = "none";
          e.preventDefault();
        }
      });

      document.addEventListener("mousemove", (e) => {
        if (this.state.isDragging && this.state.isZoomed) {
          this._handleDrag(e.clientX, e.clientY);
          e.preventDefault();
        }
      });

      document.addEventListener("mouseup", () => {
        if (this.state.isDragging) {
          this.state.isDragging = false;
          if (this.state.isZoomed) {
            this.elements.modalImg.style.cursor = "zoom-out";
          }
          setTimeout(() => {
            this.state.wasDragging = false;
          }, 100);
        }
      });

      if (!this.isMobile) {
        this.elements.closeButton.addEventListener("mouseenter", function () {
          this.style.color = "#fff";
        });

        this.elements.closeButton.addEventListener("mouseleave", function () {
          this.style.color = "#bbb";
        });
      }
    }

    _setupWheelListener() {
      this.elements.modalImg.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();

          if (e.deltaY < 0 && !this.state.isZoomed) {
            this._handleZoomToggle(e.clientX, e.clientY);
          } else if (e.deltaY > 0 && this.state.isZoomed) {
            this.resetZoom();
          }
        },
        { passive: false },
      );
    }

    _setupCloseListeners() {
      const closeBtn = this.elements.closeButton;
      const closeBox = this.elements.closeBtnContainer;

      if (closeBtn && closeBox) {
        closeBtn.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.closeModal();
          }
        });
        closeBtn.addEventListener("blur", () => {
          closeBox.style.outline = "";
        });
      }

      if (this.elements.closeBtnContainer) {
        this.elements.closeBtnContainer.addEventListener("click", (e) => {
          this.closeModal();
          e.stopPropagation();
          e.preventDefault();
        });

        this.elements.closeBtnContainer.addEventListener("touchend", (e) => {
          this.closeModal();
          e.stopPropagation();
          e.preventDefault();
        });
      }

      if (this.elements.modal) {
        this.elements.modal.addEventListener("click", (e) => {
          if (!this.state.wasDragging && e.target !== this.elements.modalImg) {
            this.closeModal();
          }
        });
      }
    }

    _handleDrag(x, y) {
      const deltaX = x - this.state.lastX;
      const deltaY = y - this.state.lastY;

      this.state.lastX = x;
      this.state.lastY = y;

      this.state.translateX += deltaX;
      this.state.translateY += deltaY;

      this.elements.modalImg.style.transform = `translate(${this.state.translateX}px, ${this.state.translateY}px) scale(${this.state.currentScale})`;

      if (
        Math.abs(x - this.state.startX) > 5 ||
        Math.abs(y - this.state.startY) > 5
      ) {
        this.state.wasDragging = true;
      }
    }

    _handleZoomToggle(x, y) {
      if (!this.state.isZoomed) {
        // rect měříme před zoomem, jinak by už obsahoval zvětšený obrázek
        const rect = this.elements.modalImg.getBoundingClientRect();

        this.state.isZoomed = true;
        this.state.currentScale = this._getZoomScale(rect.width);
        this.elements.modalImg.style.cursor = "zoom-out";
        this._zoomAtPoint(x, y, rect);
      } else {
        this.resetZoom();
      }
    }

    // Míra přiblížení se počítá z poměru originální a zobrazené šířky, ale vždy v rozmezí 2x až 3.5x
    _getZoomScale(displayedWidth) {
      const ratio = this.state.imgNaturalWidth / displayedWidth;
      return Math.min(Math.max(ratio, 2), 3.5);
    }

    _zoomAtPoint(pointX, pointY, rect) {
      const scale = this.state.currentScale;

      const imgCenterX = rect.left + rect.width / 2;
      const imgCenterY = rect.top + rect.height / 2;

      const viewCenterX = window.innerWidth / 2;
      const viewCenterY = window.innerHeight / 2;

      this.elements.modalImg.style.borderRadius = "20px";
      this._toggleSourceVisibility(false);

      // Bod kliknutí přesuneme do středu obrazovky (scale se děje kolem středu obrázku)
      this.state.translateX =
        viewCenterX - imgCenterX - (pointX - imgCenterX) * scale;
      this.state.translateY =
        viewCenterY - imgCenterY - (pointY - imgCenterY) * scale;

      const finalTransform = `translate3d(${Math.round(
        this.state.translateX,
      )}px, ${Math.round(this.state.translateY)}px, 0) scale(${scale})`;

      if (this._prefersReducedMotion()) {
        this.elements.modalImg.style.transition = "none";
      } else {
        // Čím delší dráha, tím delší animace (na krajích by byl pohyb moc rychlý), 0.45 s uprostřed, max. cca 0.62 s
        const distance = Math.hypot(
          this.state.translateX,
          this.state.translateY,
        );
        const diagonal = Math.hypot(window.innerWidth, window.innerHeight);
        const duration = 0.45 + Math.min(distance / diagonal, 0.5) * 0.35;

        this.elements.modalImg.style.transition = `transform ${duration}s cubic-bezier(0.3, 0.7, 0.3, 1), border-radius ${duration}s ease`;
      }
      this.elements.modalImg.style.transform = finalTransform;
      this.elements.modalImg.style.webkitTransform = finalTransform;
    }

    _toggleSourceVisibility(visible) {
      if (this.elements.sourceContainer) {
        this.elements.sourceContainer.style.opacity = visible ? "1" : "0";
      }
    }

    _updateSourceContainerLayout() {
      const src = this.elements.sourceContainer;
      if (!src.innerHTML) {
        src.style.display = "none";
        src.style.width = "";
        return;
      }

      this._calculateBestLayout();
    }

    // Výpočet nejlepší pozice pro source kontejner
    _calculateBestLayout() {
      const src = this.elements.sourceContainer;

      src.style.display = "block";
      src.style.visibility = "hidden";
      src.style.position = "fixed";
      src.style.left = "0px";
      src.style.top = "0px";
      src.style.right = "auto";
      src.style.marginTop = "0";
      src.style.transform = "translateX(0)";
      src.style.width = "";
      src.style.whiteSpace = "";
      src.style.wordBreak = "";

      const imgRect = this.elements.modalImg.getBoundingClientRect();
      const modalRect = this.elements.modal.getBoundingClientRect();

      const srcRect = src.getBoundingClientRect();
      const rightSpace = modalRect.right - imgRect.right - 10;
      const bottomSpaceRight = modalRect.bottom - imgRect.bottom - 10;

      const offset =
        window.innerWidth < 768 ? 15 : window.innerWidth < 1200 ? 25 : 40;

      if (
        rightSpace >= srcRect.width &&
        bottomSpaceRight >= srcRect.height + offset
      ) {
        src.style.position = "absolute";
        src.style.left = imgRect.right - modalRect.left + 10 + "px";
        const extraOffset = -70;
        src.style.top =
          imgRect.bottom - modalRect.top + offset + extraOffset + "px";

        src.style.right = "auto";
        src.style.marginTop = "0";
        src.style.width = "";
        src.style.display = "block";
        src.style.visibility = "visible";
        src.style.whiteSpace = "";
        src.style.wordBreak = "";
        return;
      }

      const imgWidth = imgRect.width;
      const modalWidth = modalRect.width;
      const maxWidth = Math.min(imgWidth, modalWidth - 40);

      src.style.width = maxWidth + "px";
      src.style.whiteSpace = "normal";
      src.style.wordBreak = "break-word";

      const srcRectAfter = src.getBoundingClientRect();
      const bottomSpace = modalRect.bottom - imgRect.bottom - 10;

      if (bottomSpace >= srcRectAfter.height) {
        src.style.position = "absolute";
        src.style.left = "50%";
        src.style.top = imgRect.bottom - modalRect.top + 10 + "px";
        src.style.right = "auto";
        src.style.transform = "translateX(-50%)";
        src.style.marginTop = "0";
        src.style.display = "block";
        src.style.visibility = "visible";
        return;
      }

      src.style.display = "none";
      src.style.width = "";
      src.style.whiteSpace = "";
      src.style.wordBreak = "";
    }

    _preloadImages() {
      const images = document.querySelectorAll(this.selectors.zoomableImages);
      images.forEach((img) => {
        const srcWebp = img.getAttribute("data-full") || img.src;
        const srcPng = img.getAttribute("data-fallback") || null;

        const preloadImgWebp = new Image();
        preloadImgWebp.src = srcWebp;
        if (srcPng) {
          const preloadImgPng = new Image();
          preloadImgPng.src = srcPng;
        }
      });
    }

    _onResize() {
      if (
        this.elements.modal &&
        this.elements.modal.style.display === "flex" &&
        this.elements.sourceContainer &&
        this.elements.sourceContainer.innerHTML
      ) {
        this._updateSourceContainerLayout();
      }
    }

    // Outline je kolem kontejneru, uvnitř křížku by ho ořízl overflow: hidden
    _showCloseRing() {
      const box = this.elements.closeBtnContainer;
      box.style.outline = "2px solid #fff";
      box.style.outlineOffset = "2px";
      box.style.borderRadius = "4px";
    }

    _recentPointer() {
      return this.pointerWasReal && Date.now() - this.lastPointerTime < 600;
    }

    _isOpen() {
      return (
        this.elements.modal && this.elements.modal.style.display === "flex"
      );
    }

    _onKeydown(event) {
      if (!this._isOpen()) return;

      if (event.key === "Escape") {
        this.closeModal();
        return;
      }

      // V dialogovém okně je jediný ovladatelný prvek, Tab i Shift+Tab proto zůstávají na křížku
      if (event.key === "Tab") {
        event.preventDefault();
        const closeBtn = this.elements.closeButton;
        // Focus na křížku je, bez blur() by čtečka při Tabu nic neřekla
        if (document.activeElement === closeBtn) closeBtn.blur();
        closeBtn.focus({ preventScroll: true });
        this._showCloseRing();
      }
    }

    _debounce(fn, delay) {
      let timeout;
      return (...args) => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), delay);
      };
    }

    _prefersReducedMotion() {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    openModal(
      imgSrc,
      sourceText,
      thumbSrc = null,
      fallbackSrc = null,
      altText = "",
    ) {
      this.lastFocused = document.activeElement;
      this.elements.modal.setAttribute(
        "aria-label",
        altText || "Zvětšený obrázek",
      );
      this.elements.modalImg.alt = altText || "";
      this.elements.modal.style.display = "flex";
      this.elements.sourceContainer.innerHTML = sourceText || "";
      this.elements.sourceContainer.style.display = "none";
      this.elements.sourceContainer.style.visibility = "hidden";
      this.resetZoom();
      this.elements.modalImg.style.visibility = "hidden";

      const bigImg = new Image();
      bigImg.loading = "eager";
      bigImg.fetchPriority = "high";
      bigImg.onload = () => {
        this.elements.modalImg.src = imgSrc;
        this.state.imgNaturalWidth = bigImg.naturalWidth;
        this.resetZoom();
        this.elements.modalImg.style.visibility = "visible";

        requestAnimationFrame(() => {
          this._updateSourceContainerLayout();
        });
      };
      bigImg.onerror = () => {
        if (fallbackSrc) {
          // U fallbacku neznáme původní šířku - nula zajistí minimální přiblížení 2x
          this.state.imgNaturalWidth = 0;
          this.elements.modalImg.src = fallbackSrc;
          this.elements.modalImg.style.visibility = "visible";
          requestAnimationFrame(() => {
            this._updateSourceContainerLayout();
          });
        }
      };
      bigImg.src = imgSrc;

      this.elements.body.style.overflow = "hidden";
      this.scrollY = window.scrollY;
      document.body.style.top = `-${this.scrollY}px`;
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
      this.elements.closeButton.focus({ preventScroll: true });

      // Čtečka může focus po otevření posunout, proto se outline ještě jednou ověří
      setTimeout(() => {
        if (!this._isOpen()) return;
        this.elements.closeButton.focus({ preventScroll: true });
      }, 150);
    }

    closeModal() {
      this.resetZoom();
      this._toggleSourceVisibility(true);
      this.elements.modal.style.display = "none";

      const scrollY = this.scrollY || 0;

      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.top = "";
      this.elements.body.style.overflow = "";

      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      document.documentElement.style.scrollBehavior = "";
      this.elements.closeBtnContainer.style.outline = "";

      // Bez návratu focusu by focus po zavření dialogového okna skočil na začátek stránky
      const opener = this.lastFocused;
      this.lastFocused = null;
      if (
        opener &&
        document.contains(opener) &&
        typeof opener.focus === "function"
      ) {
        opener.focus({ preventScroll: true });
      }
    }

    resetZoom() {
      this.state.isZoomed = false;
      this.state.currentScale = 1;
      this.state.translateX = 0;
      this.state.translateY = 0;

      this.elements.modalImg.style.cursor = this.isMobile
        ? "default"
        : "zoom-in";
      this.elements.modalImg.style.maxWidth = "100%";
      this.elements.modalImg.style.maxHeight = "100%";
      this.elements.modalImg.style.borderRadius = "10px";
      this.elements.modalImg.style.transformOrigin = "center";
      this.elements.modalImg.style.transform = "translate(0px, 0px) scale(1)";
      this.elements.modalImg.style.transition = this._prefersReducedMotion()
        ? "none"
        : "transform 0.45s cubic-bezier(0.3, 0.7, 0.3, 1), border-radius 0.45s ease";

      this.elements.modalImg.style.setProperty(
        "image-rendering",
        "-webkit-optimize-contrast",
      );
      this.elements.modalImg.style.willChange = "transform";
      this.elements.modalImg.style.backfaceVisibility = "hidden";

      const handleTransitionEnd = () => {
        if (!this.state.isZoomed) {
          this._toggleSourceVisibility(true);
        }
        this.elements.modalImg.removeEventListener(
          "transitionend",
          handleTransitionEnd,
        );
      };
      this.elements.modalImg.addEventListener(
        "transitionend",
        handleTransitionEnd,
      );
    }

    refresh() {
      this._cacheElements();
      this._setupImageListeners();
    }

    destroy() {
      window.removeEventListener("resize", this.handleResize);
      document.removeEventListener("keydown", this.handleKeydown);

      if (this.elements.modal) {
        this.elements.modal.remove();
      }

      this.elements = {};
      this.state = {};
      this.isInitialized = false;
    }
  }

  let modalImageViewer;
  document.addEventListener("DOMContentLoaded", function () {
    modalImageViewer = new ModalImageViewer();

    window.openModal = (imgSrc, sourceText, thumbSrc, fallbackSrc, altText) =>
      modalImageViewer.openModal(
        imgSrc,
        sourceText,
        thumbSrc,
        fallbackSrc,
        altText,
      );
    window.closeModal = () => modalImageViewer.closeModal();
    window.refreshModalViewer = () => modalImageViewer.refresh();
  });
})();

/* (tento script používá formátování prettier) */