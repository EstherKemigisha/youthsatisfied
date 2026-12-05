import { initializeScrollReveals } from "./scroll-reveal";
import { initializeSiteNavigation } from "./site-navigation";
import { initializeThemeToggle } from "./theme";

initializeThemeToggle();
initializeSiteNavigation();
initializeScrollReveals();

const form = document.querySelector<HTMLFormElement>("[data-book-club-form]");
const message = document.querySelector<HTMLElement>("[data-book-club-message]");
if (!form || !message) throw new Error("The book-club form is missing its confirmation message.");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const name = new FormData(form).get("name");
  const firstName = typeof name === "string" ? name.trim() : "";
  message.textContent = `Thanks${firstName ? `, ${firstName}` : ""} — your interest is noted in this preview. No request has been sent.`;
  form.reset();
});
