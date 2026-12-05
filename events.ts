import { initializeScrollReveals } from "./scroll-reveal";
import { initializeSiteNavigation } from "./site-navigation";
import { initializeThemeToggle } from "./theme";

initializeThemeToggle();
initializeSiteNavigation();
initializeScrollReveals();

const track = document.querySelector<HTMLElement>("[data-event-track]");
const slides = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-event-slide]"));
const dots = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-event-to]"));
const previousButton = document.querySelector<HTMLButtonElement>("[data-event-prev]");
const nextButton = document.querySelector<HTMLButtonElement>("[data-event-next]");
const autoplayButton = document.querySelector<HTMLButtonElement>("[data-event-autoplay]");
const eventDialog = document.querySelector<HTMLDialogElement>("[data-event-dialog]");
const bookingDialog = document.querySelector<HTMLDialogElement>("[data-booking-dialog]");
const eventImage = document.querySelector<HTMLImageElement>("[data-event-detail-image]");
const eventTitle = document.querySelector<HTMLElement>("[data-event-detail-title]");
const eventDescription = document.querySelector<HTMLElement>("[data-event-detail-description]");
const eventDate = document.querySelector<HTMLElement>("[data-event-detail-date]");
const eventLocation = document.querySelector<HTMLElement>("[data-event-detail-location]");
const eventChoice = document.querySelector<HTMLSelectElement>("[data-event-choice]");
const bookingForm = document.querySelector<HTMLFormElement>("[data-event-booking-form]");
const bookingMessage = document.querySelector<HTMLElement>("[data-event-booking-message]");
const bookingButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-booking-open]"));
const selectedEventButton = document.querySelector<HTMLButtonElement>("[data-book-selected-event]");

if (
  !track ||
  slides.length === 0 ||
  slides.length !== dots.length ||
  !previousButton ||
  !nextButton ||
  !autoplayButton ||
  !eventDialog ||
  !bookingDialog ||
  !eventImage ||
  !eventTitle ||
  !eventDescription ||
  !eventDate ||
  !eventLocation ||
  !eventChoice ||
  !bookingForm ||
  !bookingMessage ||
  !selectedEventButton
) {
  throw new Error("The events page is missing a required gallery or booking control.");
}

const eventTrack = track;
const detailsDialog = eventDialog;
const requestDialog = bookingDialog;
const detailsImage = eventImage;
const detailsTitle = eventTitle;
const detailsDescription = eventDescription;
const detailsDate = eventDate;
const detailsLocation = eventLocation;
const eventSelector = eventChoice;
const requestMessage = bookingMessage;

let activeSlide = 0;
let activeEventId = "";
let autoplayTimer = 0;
let pointerInside = false;
let focusInside = false;
let autoplayPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let scrollFrame = 0;

function updateDots(): void {
  dots.forEach((dot, index) => {
    if (index === activeSlide) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}

function goToSlide(index: number, behavior: ScrollBehavior = "smooth"): void {
  activeSlide = (index + slides.length) % slides.length;
  eventTrack.scrollTo({ left: slides[activeSlide].offsetLeft, behavior });
  updateDots();
}

function scheduleAutoplay(): void {
  window.clearTimeout(autoplayTimer);
  if (autoplayPaused || pointerInside || focusInside || document.hidden || detailsDialog.open || requestDialog.open) return;
  autoplayTimer = window.setTimeout(() => {
    goToSlide(activeSlide + 1);
    scheduleAutoplay();
  }, 5200);
}

function showEvent(slide: HTMLButtonElement): void {
  const image = slide.querySelector<HTMLImageElement>("img");
  const { eventId, eventTitle: title, eventDescription: description, eventDate: date, eventLocation: location } = slide.dataset;
  if (!image || !eventId || !title || !description || !date || !location) {
    throw new Error("An event card is missing its image or event details.");
  }

  detailsImage.src = image.currentSrc || image.src;
  detailsImage.alt = image.alt;
  activeEventId = eventId;
  detailsTitle.textContent = title;
  detailsDescription.textContent = description;
  detailsDate.textContent = date;
  detailsLocation.textContent = location;
  eventSelector.value = eventId;
  detailsDialog.showModal();
  scheduleAutoplay();
}

function openBooking(eventId = ""): void {
  eventSelector.value = eventId;
  requestMessage.textContent = "";
  requestDialog.showModal();
  scheduleAutoplay();
}

previousButton.addEventListener("click", () => {
  goToSlide(activeSlide - 1);
  scheduleAutoplay();
});
nextButton.addEventListener("click", () => {
  goToSlide(activeSlide + 1);
  scheduleAutoplay();
});
dots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    goToSlide(index);
    scheduleAutoplay();
  });
});
slides.forEach((slide) => {
  slide.addEventListener("click", () => showEvent(slide));
});

eventTrack.addEventListener("scroll", () => {
  if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
  scrollFrame = window.requestAnimationFrame(() => {
    const trackCenter = eventTrack.scrollLeft + eventTrack.clientWidth / 2;
    activeSlide = slides.reduce((closestIndex, slide, index) => {
      const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
      const closestCenter = slides[closestIndex].offsetLeft + slides[closestIndex].clientWidth / 2;
      return Math.abs(slideCenter - trackCenter) < Math.abs(closestCenter - trackCenter) ? index : closestIndex;
    }, 0);
    updateDots();
  });
});
eventTrack.addEventListener("pointerenter", () => {
  pointerInside = true;
  scheduleAutoplay();
});
eventTrack.addEventListener("pointerleave", () => {
  pointerInside = false;
  scheduleAutoplay();
});
eventTrack.addEventListener("focusin", () => {
  focusInside = true;
  scheduleAutoplay();
});
eventTrack.addEventListener("focusout", (event) => {
  if (!(event.relatedTarget instanceof Node) || !eventTrack.contains(event.relatedTarget)) {
    focusInside = false;
    scheduleAutoplay();
  }
});

autoplayButton.addEventListener("click", () => {
  autoplayPaused = !autoplayPaused;
  autoplayButton.textContent = autoplayPaused ? "▶" : "Ⅱ";
  autoplayButton.setAttribute("aria-label", autoplayPaused ? "Resume automatic event scrolling" : "Pause automatic event scrolling");
  scheduleAutoplay();
});
document.addEventListener("visibilitychange", scheduleAutoplay);

bookingButtons.forEach((button) => button.addEventListener("click", () => openBooking()));
selectedEventButton.addEventListener("click", () => {
  detailsDialog.close();
  openBooking(activeEventId);
});

document.querySelector<HTMLButtonElement>("[data-event-close]")?.addEventListener("click", () => detailsDialog.close());
document.querySelector<HTMLButtonElement>("[data-booking-close]")?.addEventListener("click", () => requestDialog.close());
[detailsDialog, requestDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", scheduleAutoplay);
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;

  const name = new FormData(bookingForm).get("name");
  const firstName = typeof name === "string" ? name.trim().split(/\s+/)[0] : "";
  requestMessage.textContent = `Thanks${firstName ? `, ${firstName}` : ""} — this is a preview; your event request was not sent.`;
});

const requestedEvent = new URLSearchParams(window.location.search).get("event");
if (requestedEvent) {
  const matchingSlide = slides.find((slide) => slide.dataset.eventId === requestedEvent);
  if (matchingSlide) {
    const matchingIndex = slides.indexOf(matchingSlide);
    goToSlide(matchingIndex, "auto");
    showEvent(matchingSlide);
  }
}

scheduleAutoplay();
