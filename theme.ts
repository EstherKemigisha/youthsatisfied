export function initializeThemeToggle(): void {
  const root = document.documentElement;
  const themeToggle = requiredElement<HTMLButtonElement>(".theme-toggle");
  const themeIcon = requiredElement<HTMLElement>(".theme-toggle__icon");
  const themeLabel = requiredElement<HTMLElement>(".theme-toggle__label");
  const themeColor = requiredElement<HTMLMetaElement>('meta[name="theme-color"]');

  function setTheme(theme: "light" | "dark"): void {
    root.dataset.theme = theme;
    localStorage.setItem("ysc-theme", theme);
    document.querySelectorAll<HTMLImageElement>("[data-logo-dark][data-logo-light]").forEach((logo) => {
      const source = theme === "dark" ? logo.dataset.logoDark : logo.dataset.logoLight;
      if (!source) throw new Error("A theme-aware logo is missing its image source.");
      logo.src = source;
    });
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeLabel.textContent = `${isDark ? "Light" : "Dark"} mode`;
    themeColor.content = isDark ? "#000000" : "#f8efdf";
  }

  const savedTheme = localStorage.getItem("ysc-theme");
  const initialTheme = (savedTheme === "dark" || savedTheme === "light") ? savedTheme : (root.dataset.theme === "dark" ? "dark" : "light");
  setTheme(initialTheme);

  themeToggle.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
}

function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Required page element not found: ${selector}`);
  }
  return element;
}
