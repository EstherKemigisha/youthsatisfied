function requiredElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required page element not found: ${selector}`);
  return element;
}

export function initializeHomeEventDialog(): void {
  const dialog = requiredElement<HTMLDialogElement>("[data-home-event-dialog]");
  const image = requiredElement<HTMLImageElement>("[data-home-event-image]");
  const title = requiredElement<HTMLElement>("[data-home-event-title]");
  const description = requiredElement<HTMLElement>("[data-home-event-description]");
  const date = requiredElement<HTMLElement>("[data-home-event-date]");
  const location = requiredElement<HTMLElement>("[data-home-event-location]");
  const moreLink = requiredElement<HTMLAnchorElement>("[data-home-event-more]");

  document.querySelectorAll<HTMLButtonElement>("[data-home-event-open]").forEach((card) => {
    card.addEventListener("click", () => {
      const cardImage = card.querySelector<HTMLImageElement>("img");
      const {
        eventId,
        eventTitle,
        eventDescription,
        eventDate,
        eventLocation,
      } = card.dataset;
      if (!cardImage || !eventId || !eventTitle || !eventDescription || !eventDate || !eventLocation) {
        throw new Error("A home event card is missing its image or details.");
      }

      image.src = cardImage.currentSrc || cardImage.src;
      image.alt = cardImage.alt;
      title.textContent = eventTitle;
      description.textContent = eventDescription;
      date.textContent = eventDate;
      location.textContent = eventLocation;
      moreLink.href = `events.html?event=${encodeURIComponent(eventId)}`;
      dialog.showModal();
    });
  });

  requiredElement<HTMLButtonElement>("[data-home-event-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
