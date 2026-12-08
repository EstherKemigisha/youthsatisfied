const revealSelector = [
  "main > section:not(.story-hero):not(.interviews-hero):not(.essentials-hero):not(.book-club-hero):not(.vibe-section)",
  "main article",
  ".home-event-card, .event-slide",
  ".vibe-eyebrow, .vibe-title, .vibe-card__image, .vibe-card__content",
  ".story-carousel__top, .story-carousel__slide",
  ".book-club-feature__book, .book-club-current-read, .book-club-next-book__cover",
  "footer",
].join(", ");

export function initializeScrollReveals(): void {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) return;

  if ("IntersectionObserver" in window) {
    const elements = [...document.querySelectorAll<HTMLElement>(revealSelector)];

    if (elements.length > 0) {
      const observer = new IntersectionObserver(
        (entries, _currentObserver) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
            } else {
              entry.target.classList.remove("is-visible");
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -24px 0px" },
      );

      elements.forEach((element) => {
        const revealKind = element.matches(".giving")
          ? "fade"
          : element.matches(".vibe-eyebrow, .vibe-title, .vibe-card__content, .story-carousel__top, .section-heading, .story-hero__content, .essentials-hero__copy, .interviews-hero__copy, .book-club-hero__copy, .home-hero__content")
            ? "gentle"
            : element.matches(".vibe-card__image, .story-carousel__slide")
              ? "from-side"
              : element.matches(".home-event-card, .event-slide")
                ? "from-side"
              : element.matches(".book-club-feature__book, .book-club-current-read, .book-club-next-book__cover")
                ? "shelf"
                : element.matches("main > section")
                  ? "from-side"
                  : "";

        const staggerSelector = ".offer-card, .interview-card, .playlist-card, .what-we-do-card, .essentials-product, .book-club-feature__book, .book-club-current-read, .book-club-next-book__cover, .home-event-card, .event-slide, main > section, .section-heading, .vibe-card, .story-card, .shop-product";
        const staggeredSiblings = Array.from(element.parentElement?.children ?? []).filter((sibling) => sibling.matches(staggerSelector));
        const siblingIndex = staggeredSiblings.indexOf(element);
        const delay = siblingIndex < 0 ? 0 : Math.min(siblingIndex, 8) * 100;

        let cardSide = "";
        if (element.matches(".what-we-do-card, .offer-card, .story-card, .home-event-card, .shop-product, .playlist-card, .book-club-step, .book-club-next-book, .event-slide, main > section, .section-heading, .vibe-card, .vibe-card__image, .interview-card, .essentials-product, .book-club-feature__book, .book-club-current-read, .book-club-next-book__cover, .story-hero__content, .essentials-hero__copy, .interviews-hero__copy, .book-club-hero__copy, .home-hero__content")) {
          cardSide = siblingIndex % 2 === 0 ? "from-left" : "from-right";
        }

        const finalKind = cardSide || revealKind;
        if (finalKind) element.classList.add(`reveal--${finalKind}`);
        element.style.setProperty("--reveal-delay", `${delay}ms`);
        element.classList.add("reveal");
        observer.observe(element);
      });
    }
  }

  const parallaxImages = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
  if (parallaxImages.length === 0) return;

  const narrowScreen = window.matchMedia("(max-width: 768px)");

  let animationFrame = 0;
  const updateParallax = (): void => {
    animationFrame = 0;
    parallaxImages.forEach((image) => {
      const bounds = image.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      const progress = (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height);
      const offset = (progress - 0.5) * 24;
      image.style.setProperty("--parallax-offset", `${offset.toFixed(1)}px`);
    });
  };
  const scheduleParallax = (): void => {
    if (animationFrame !== 0) return;
    animationFrame = window.requestAnimationFrame(updateParallax);
  };
  const stopParallax = (): void => {
    window.removeEventListener("scroll", scheduleParallax);
    window.removeEventListener("resize", scheduleParallax);
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    parallaxImages.forEach((image) => image.style.removeProperty("--parallax-offset"));
  };
  const startParallax = (): void => {
    window.addEventListener("scroll", scheduleParallax, { passive: true });
    window.addEventListener("resize", scheduleParallax);
    scheduleParallax();
  };

  if (!narrowScreen.matches) {
    startParallax();
  }

  narrowScreen.addEventListener("change", (event) => {
    if (event.matches) stopParallax();
    else startParallax();
  });

  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) stopParallax();
    else if (!narrowScreen.matches) {
      window.addEventListener("scroll", scheduleParallax, { passive: true });
      window.addEventListener("resize", scheduleParallax);
      scheduleParallax();
    }
  });
}
