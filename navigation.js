(function () {
  "use strict";

  function initialiseNavigation() {
    const header = document.querySelector(".insights-header");
    const toggle = header && header.querySelector(".menu-toggle");
    const navigation = header && header.querySelector(".primary-navigation");
    if (!header || !toggle || !navigation) return;

    // Keep the Funding & Business Opportunities directory discoverable
    // from every Insights page, not only from the footer or directory itself.
    const fundingPath = "/funding-business-opportunities/";
    let fundingLink = navigation.querySelector('a[href="' + fundingPath + '"]');
    if (!fundingLink && typeof document.createElement === "function") {
      fundingLink = document.createElement("a");
      fundingLink.href = fundingPath;
      fundingLink.textContent = "Funding & Business Opportunities";
      const studioLink = navigation.querySelector(".studio-link");
      navigation.insertBefore(fundingLink, studioLink || null);
    }

    const currentPath = window.location && window.location.pathname;
    if (fundingLink && currentPath && currentPath.indexOf(fundingPath) === 0) {
      fundingLink.setAttribute("aria-current", "page");
    } else if (fundingLink && fundingLink.getAttribute("aria-current") === "page") {
      fundingLink.removeAttribute("aria-current");
    }

    function setMenuOpen(open) {
      header.classList.toggle("menu-open", Boolean(open));
      toggle.setAttribute("aria-expanded", String(Boolean(open)));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    }

    function closeMenu(returnFocus) {
      const wasOpen = toggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(false);
      if (returnFocus && wasOpen && typeof toggle.focus === "function") {
        toggle.focus();
      }
    }

    setMenuOpen(false);

    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    navigation.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu(true);
    });

    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) closeMenu(false);
    });

    if (typeof window.matchMedia === "function") {
      const desktopQuery = window.matchMedia("(min-width: 901px)");
      const resetAtDesktop = function (event) {
        if (event.matches) closeMenu(false);
      };
      if (typeof desktopQuery.addEventListener === "function") {
        desktopQuery.addEventListener("change", resetAtDesktop);
      } else if (typeof desktopQuery.addListener === "function") {
        desktopQuery.addListener(resetAtDesktop);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseNavigation, { once: true });
  } else {
    initialiseNavigation();
  }
})();