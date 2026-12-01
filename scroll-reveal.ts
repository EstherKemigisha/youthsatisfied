const revealSelector = [
  "main > section:not(.story-hero):not(.interviews-hero):not(.essentials-hero):not(.book-club-hero)",
  "main article",
  "footer",
].join(", ");

export function initializeScrollReveals(): void {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const elements = [...document.querySelectorAll<HTMLElement>(revealSelector)];
  if (elements.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -24px 0px" },
  );

  elements.forEach((element) => {
    const siblings = Array.from(element.parentElement?.children ?? []).filter((sibling) => sibling.matches(revealSelector));
    const siblingIndex = siblings.indexOf(element);
    const delay = Math.max(0, Math.min(siblingIndex, 3)) * 70;
    element.style.setProperty("--reveal-delay", `${delay}ms`);
    element.classList.add("reveal");
    observer.observe(element);
  });
}
