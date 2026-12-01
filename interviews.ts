import { initializeScrollReveals } from "./scroll-reveal";
import { initializeThemeToggle } from "./theme";

initializeThemeToggle();
initializeScrollReveals();

const filters = [...document.querySelectorAll<HTMLButtonElement>("[data-interview-filter]")];
const cards = [...document.querySelectorAll<HTMLElement>("[data-interview-card]")];
const count = document.querySelector<HTMLElement>("[data-interview-count]");
const playlistSection = document.querySelector<HTMLElement>("[data-playlist-section]");
const playlists = [...document.querySelectorAll<HTMLElement>("[data-playlist-card]")];

if (filters.length === 0 || cards.length === 0 || !count || !playlistSection || playlists.length === 0) {
  throw new Error("The conversation filters are missing their controls, stories, playlists, or result count.");
}

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.interviewFilter;
    if (!category) throw new Error("An interview filter is missing its category.");

    let visibleStories = 0;
    cards.forEach((card) => {
      const visible = category === "all" || card.dataset.interviewCategory === category;
      card.hidden = !visible;
      if (visible) visibleStories += 1;
    });

    const showPlaylists = category === "all" || category === "playlists";
    playlistSection.hidden = !showPlaylists;
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button === filter)));

    if (category === "playlists") {
      count.textContent = `Showing ${playlists.length} playlists`;
    } else if (category === "all") {
      count.textContent = `Showing ${visibleStories} stories and ${playlists.length} playlists`;
    } else {
      count.textContent = `Showing ${visibleStories} ${visibleStories === 1 ? "story" : "stories"}`;
    }
  });
});

const eventBookingForm = document.querySelector<HTMLFormElement>("[data-event-booking-form]");
const eventBookingMessage = document.querySelector<HTMLElement>("[data-event-booking-message]");
if (!eventBookingForm || !eventBookingMessage) {
  throw new Error("The event booking form is missing its confirmation message.");
}

eventBookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!eventBookingForm.reportValidity()) return;

  const name = new FormData(eventBookingForm).get("name");
  const firstName = typeof name === "string" ? name.trim() : "";
  eventBookingMessage.textContent = `Thanks${firstName ? `, ${firstName}` : ""} — this is a preview; your event request was not sent.`;
});
