import { initializeCallbackForm } from "./callback";
import { initializeScrollReveals } from "./scroll-reveal";
import { initializeSiteNavigation } from "./site-navigation";
import { initializeThemeToggle } from "./theme";

initializeThemeToggle();
initializeSiteNavigation();
initializeCallbackForm();
initializeScrollReveals();

const carouselTrackElement = document.querySelector<HTMLElement>("[data-carousel-track]");
const carouselCountElement = document.querySelector<HTMLElement>("[data-carousel-count]");
const carouselDots = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-carousel-to]"));
const previousButton = document.querySelector<HTMLButtonElement>("[data-carousel-prev]");
const nextButton = document.querySelector<HTMLButtonElement>("[data-carousel-next]");
const autoplayButton = document.querySelector<HTMLButtonElement>("[data-carousel-autoplay]");
const carouselSection = document.querySelector<HTMLElement>(".story-carousel");

if (!carouselTrackElement || !carouselCountElement || !previousButton || !nextButton || !autoplayButton || !carouselSection || carouselDots.length === 0) {
  throw new Error("The story carousel is missing a required control.");
}

const carouselTrack = carouselTrackElement;
const carouselCount = carouselCountElement;
const autoplayControl = autoplayButton;
const slides = Array.from(carouselTrack.querySelectorAll<HTMLElement>(".story-carousel__slide"));
if (slides.length !== carouselDots.length) {
  throw new Error("The story carousel needs one navigation dot for each photo.");
}

let activeSlide = 0;
const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let autoplayPaused = reducedMotionPreference.matches;

function showSlide(index: number): void {
  activeSlide = (index + slides.length) % slides.length;
  carouselTrack.scrollTo({ left: activeSlide * carouselTrack.clientWidth, behavior: "smooth" });
  carouselCount.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  carouselDots.forEach((dot, dotIndex) => {
    if (dotIndex === activeSlide) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function updateAutoplayButton(): void {
  autoplayControl.setAttribute("aria-label", autoplayPaused ? "Resume automatic slide rotation" : "Pause automatic slide rotation");
  autoplayControl.textContent = autoplayPaused ? "▶" : "Ⅱ";
}

updateAutoplayButton();
autoplayControl.addEventListener("click", () => {
  autoplayPaused = !autoplayPaused;
  updateAutoplayButton();
});
reducedMotionPreference.addEventListener("change", (event) => {
  autoplayPaused = event.matches;
  updateAutoplayButton();
});
window.setInterval(() => {
  const bounds = carouselSection.getBoundingClientRect();
  const isVisible = bounds.top < window.innerHeight && bounds.bottom > 0;
  if (autoplayPaused || document.hidden || !isVisible || carouselSection.matches(":hover")) return;
  showSlide(activeSlide + 1);
}, 5000);

previousButton.addEventListener("click", () => showSlide(activeSlide - 1));
nextButton.addEventListener("click", () => showSlide(activeSlide + 1));
carouselDots.forEach((dot, index) => {
  dot.addEventListener("click", () => showSlide(index));
});

carouselTrack.addEventListener("scroll", () => {
  const index = Math.round(carouselTrack.scrollLeft / carouselTrack.clientWidth);
  if (index !== activeSlide && index >= 0 && index < slides.length) {
    activeSlide = index;
    carouselCount.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    carouselDots.forEach((dot, dotIndex) => {
      if (dotIndex === activeSlide) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }
});

