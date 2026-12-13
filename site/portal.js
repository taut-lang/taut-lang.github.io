/* Taut-Lang Ecosystem Portal client-side progressive enhancement:
   1. Two-state color-scheme override toggle synced with <meta name="color-scheme"> and storage events.
   2. Single-tree responsive navbar ResizeObserver syncing inline layout (`is-wide`) vs native popover. */

(() => {
  "use strict";

  const STORAGE_KEY = "taut-color-scheme";
  const colorMeta = document.querySelector('meta[name="color-scheme"]');
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getStoredScheme() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === "light" || v === "dark" ? v : null;
    } catch {
      return null;
    }
  }

  function applySchemeMeta(scheme) {
    if (!colorMeta) return;
    colorMeta.setAttribute("content", scheme === "light" || scheme === "dark" ? scheme : "light dark");
  }

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn && colorMeta) {
    themeBtn.addEventListener("click", () => {
      const systemScheme = darkQuery.matches ? "dark" : "light";
      const metaVal = colorMeta.getAttribute("content");
      const activeOverride = metaVal === "light" || metaVal === "dark" ? metaVal : null;
      const rendered = activeOverride || systemScheme;
      const target = rendered === "dark" ? "light" : "dark";

      // If target matches current OS preference, remove stored override so OS auto-switching resumes.
      if (target === systemScheme) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // Storage blocked: still apply override for the current page view.
        }
        applySchemeMeta(null);
      } else {
        try {
          localStorage.setItem(STORAGE_KEY, target);
        } catch {
          // Storage blocked: still apply override for the current page view.
        }
        applySchemeMeta(target);
      }
    });

    window.addEventListener("storage", (ev) => {
      if (ev.key === STORAGE_KEY || ev.key === null) {
        applySchemeMeta(getStoredScheme());
      }
    });
  }

  // Responsive single-tree navigation bar: collapse to native popover only when links overflow.
  const header = document.querySelector(".site-header");
  const inner = header ? header.querySelector(".header-inner") : null;
  const menu = document.getElementById("site-menu");
  const menuBtn = header ? header.querySelector(".menu-button") : null;

  if (header && inner && menu && menuBtn) {
    const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
    let lastCollapsedWidth = 0;

    // Lightweight fallback for very old browsers without native Popover API
    if (!supportsPopover) {
      menuBtn.addEventListener("click", () => {
        if (header.classList.contains("is-wide")) return;
        const open = menu.classList.toggle(":popover-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && menu.classList.contains(":popover-open")) {
          menu.classList.remove(":popover-open");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.focus();
        }
      });
    }

    // Close mobile popover cleanly when selecting an in-page hash link
    menu.addEventListener("click", (ev) => {
      const link = ev.target instanceof Element ? ev.target.closest("a") : null;
      if (!link || header.classList.contains("is-wide")) return;
      if (supportsPopover && menu.matches(":popover-open")) {
        menu.hidePopover();
      } else if (!supportsPopover) {
        menu.classList.remove(":popover-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });

    function syncNavLayout(forceMeasure) {
      const currentWidth = header.clientWidth;
      const isCurrentlyWide = header.classList.contains("is-wide");
      if (!forceMeasure && !isCurrentlyWide && currentWidth <= lastCollapsedWidth) {
        return;
      }

      const wasOpen = supportsPopover
        ? !isCurrentlyWide && menu.matches(":popover-open")
        : !isCurrentlyWide && menu.classList.contains(":popover-open");

      header.classList.add("is-measuring");
      header.classList.add("is-wide");
      menu.removeAttribute("popover");

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (!fits) {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        lastCollapsedWidth = currentWidth;
        if (wasOpen) {
          if (supportsPopover) {
            try {
              menu.showPopover();
            } catch {
              // Ignore if already open or detached.
            }
          } else {
            menu.classList.add(":popover-open");
          }
        }
      } else {
        lastCollapsedWidth = 0;
        menu.classList.remove(":popover-open");
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    }

    syncNavLayout(true);

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => syncNavLayout(false));
      ro.observe(header);
      ro.observe(menu);
    } else {
      window.addEventListener("resize", () => syncNavLayout(true));
    }
  }
})();
