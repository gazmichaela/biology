/**
 * Inicializace a optimalizace zobrazení tooltip systému
 *
 * Po najetí myší nebo tapnutí umisťuje tooltip tak, aby se vždy vešel na obrazovku, a podle textu upravuje jeho šířku.
 * Odstraňuje výchozí CSS animace a aplikuje plynulé opacity přechody.
 *
 * @fileoverview Jednoduchý tooltip handler s dynamickým umístěním a CSS optimalizací
 * @author Michaela Gažová
 * @version 3.0.0
 * @since 2025-07-24
 * @updated 2026-11-22
 * @license MIT
 */



(function () {
  let activeTooltip = null;

  const positionTooltip = (tooltip) => {
    const tooltipText = tooltip.querySelector(".tooltiptext");
    // Text s tooltipem se může zalomit na více řádků, proto se vztahuje jen k prvnímu z nich
    const firstRect = tooltip.getClientRects()[0];

    if (!tooltipText || !firstRect) return;

    const clientWidth = document.documentElement.clientWidth;
    const margin = 12;
    const gap = 1;
    const maxAllowed = clientWidth - margin * 2;
    const singleLineLimit = 160;

    tooltipText.style.transform = "none";
    tooltipText.style.bottom = "auto";
    tooltipText.style.left = "0px";
    tooltipText.style.top = "0px";
    tooltipText.style.width = "max-content";
    tooltipText.style.maxWidth = `${maxAllowed}px`;

    // Příliš široký tooltip zúžíme, aby se text zalomil do čitelných řádků
    const naturalWidth = tooltipText.getBoundingClientRect().width;
    if (naturalWidth > singleLineLimit) {
      const narrowed = Math.max(singleLineLimit, naturalWidth * 0.55);
      tooltipText.style.maxWidth = `${Math.min(maxAllowed, narrowed)}px`;
    }

    // Šířku nastavíme podle nejdelšího řádku, jinak by u zalomeného textu zůstalo vpravo prázdné místo
    const textRange = document.createRange();
    textRange.selectNodeContents(tooltipText);
    const lineRects = Array.from(textRange.getClientRects());

    if (lineRects.length) {
      const style = getComputedStyle(tooltipText);
      const longestLine = Math.max(...lineRects.map((rect) => rect.width));
      const extra =
        style.boxSizing === "border-box"
          ? parseFloat(style.paddingLeft) +
            parseFloat(style.paddingRight) +
            parseFloat(style.borderLeftWidth) +
            parseFloat(style.borderRightWidth)
          : 0;

      tooltipText.style.maxWidth = "none";
      tooltipText.style.width = `${Math.ceil(longestLine + extra) + 1}px`;
    }

    const originRect = tooltipText.getBoundingClientRect();
    const tooltipWidth = originRect.width;
    const tooltipHeight = originRect.height;

    const center = firstRect.left + firstRect.width / 2;
    const maxLeft = Math.max(margin, clientWidth - tooltipWidth - margin);
    const screenLeft = Math.min(
      Math.max(center - tooltipWidth / 2, margin),
      maxLeft,
    );

    const screenTop = firstRect.top - tooltipHeight - gap;

    tooltipText.style.left = `${screenLeft - originRect.left}px`;
    tooltipText.style.top = `${screenTop - originRect.top}px`;
  };

  const initTooltips = () => {
    // Zabraňuje dvojímu přidání posluchačů, kdyby se script načetl dvakrát
    if (document.body.dataset.tooltipsInitialized) {
      console.warn("Tooltip: already initialized");
      return;
    }

    document.body.dataset.tooltipsInitialized = "true";

    document.addEventListener(
      "touchstart",
      (e) => {
        const tooltip = e.target.closest(".tooltip");
        if (tooltip) {
          activeTooltip = tooltip;
          positionTooltip(tooltip);
        }
      },
      { passive: true },
    );

    document.addEventListener("mouseover", (e) => {
      const tooltip = e.target.closest(".tooltip");
      if (tooltip) {
        activeTooltip = tooltip;
        positionTooltip(tooltip);
      } else {
        activeTooltip = null;
      }
    });

    window.addEventListener("resize", () => {
      if (activeTooltip) {
        positionTooltip(activeTooltip);
      }
    });

    const tooltipTexts = document.querySelectorAll(".tooltip .tooltiptext");

    if (!tooltipTexts.length) {
      console.warn("Tooltip: no tooltips found");
      return;
    }

    tooltipTexts.forEach((el) => {
      // Za čárku vložíme pevnou mezeru, aby se tooltip nezalomil kvůli odsazení v HTML
      el.innerHTML = el.innerHTML.replace(/,(\n\s+)/g, ",\u00A0");
      // CSS animace slouží jako záloha bez JS
      el.style.animation = "none";
      el.style.transition = "opacity 0.3s ease";
      el.classList.add("tooltiptext--ready");
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    requestAnimationFrame(() => {
      initTooltips();
    });
  });
})();

/* (tento script používá formátování prettier) */