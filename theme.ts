export function initializeThemeToggle(): void {
  const root = document.documentElement;
  const themeToggle = requiredElement<HTMLButtonElement>(".theme-toggle");
  const themeIcon = requiredElement<HTMLElement>(".theme-toggle__icon");
  const themeColor = requiredElement<HTMLMetaElement>('meta[name="theme-color"]');

  function setTheme(theme: "light" | "dark"): void {
    root.dataset.theme = theme;
    localStorage.setItem("ysc-theme", theme);
    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeColor.content = isDark ? "#000000" : "#f8efdf";
  }

  setTheme(root.dataset.theme === "dark" ? "dark" : "light");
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
