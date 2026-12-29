(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const year = document.getElementById("year");

  if (year) year.textContent = String(new Date().getFullYear());

  // Theme: saved choice wins; otherwise follow the visitor's OS preference.
  const themeStorageKey = "sahrudin-portfolio-theme";
  const getPreferredTheme = () => {
    try {
      const saved = localStorage.getItem(themeStorageKey);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {
      // Storage may be unavailable in private or restricted browsing contexts.
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeToggle) {
      const nextTheme = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
      themeToggle.setAttribute("title", `Switch to ${nextTheme} theme`);
    }
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch (_) {
      // The theme still works for the current page view without storage.
    }
  };

  applyTheme(getPreferredTheme());

  themeToggle?.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });

  // Mobile navigation: close on selection, Escape, or outside click.
  const closeMenu = () => {
    navLinks?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation menu");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    navLinks?.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!navLinks?.classList.contains("is-open")) return;
    if (event.target instanceof Node &&
        !navLinks.contains(event.target) &&
        !menuToggle?.contains(event.target)) {
      closeMenu();
    }
  });

  // Highlight the navigation item for the section currently in view.
  const sections = [...document.querySelectorAll("main section[id]")];
  const navItems = [...document.querySelectorAll(".nav-link")];

  if ("IntersectionObserver" in window && sections.length && navItems.length) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      navItems.forEach((item) => {
        const active = item.getAttribute("href") === `#${visible.target.id}`;
        item.classList.toggle("active", active);
        if (active) item.setAttribute("aria-current", "location");
        else item.removeAttribute("aria-current");
      });
    }, {
      rootMargin: "-25% 0px -60% 0px",
      threshold: [0, 0.1, 0.25, 0.5]
    });

    sections.forEach((section) => observer.observe(section));
  }
})();
