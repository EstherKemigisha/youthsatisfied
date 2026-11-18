function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Required page element not found: ${selector}`);
  }
  return element;
}

const root = document.documentElement;
const themeToggle = getElement<HTMLButtonElement>(".theme-toggle");
const themeIcon = getElement<HTMLElement>(".theme-toggle__icon");
const themeColor = getElement<HTMLMetaElement>('meta[name="theme-color"]');

function setTheme(theme: "light" | "dark"): void {
  root.dataset.theme = theme;
  localStorage.setItem("ysc-theme", theme);
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeColor.content = isDark ? "#211b17" : "#f8efdf";
}

setTheme(root.dataset.theme === "dark" ? "dark" : "light");
themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

const menuToggle = getElement<HTMLButtonElement>(".menu-toggle");
const navigation = getElement<HTMLElement>(".navigation");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.querySelectorAll<HTMLAnchorElement>("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll<HTMLButtonElement>("[data-scroll-to]").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.scrollTo;
    if (!targetId) {
      throw new Error("Scroll button is missing its target.");
    }

    getElement<HTMLElement>(`#${CSS.escape(targetId)}`).scrollIntoView({ behavior: "smooth" });
    getElement<HTMLInputElement>("#email").focus({ preventScroll: true });
  });
});

document.querySelectorAll<HTMLFormElement>(".signup-form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const section = form.closest<HTMLElement>(".join-section");
    const message = section?.querySelector<HTMLParagraphElement>(".form-message");
    if (!message) {
      throw new Error("Signup form is missing its confirmation message.");
    }

    message.textContent = form.dataset.message ?? "Thanks for signing up!";
    form.reset();
  });
});

getElement<HTMLElement>("#year").textContent = String(new Date().getFullYear());

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  document.querySelectorAll(".section-heading, .offer-card, .spotlight__image, .story-card, .book-club__art").forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
}
