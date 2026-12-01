export function initializeCallbackForm(): void {
  const callbackForm = document.querySelector<HTMLFormElement>("[data-callback-form]");
  const callbackMessage = document.querySelector<HTMLElement>("[data-callback-message]");
  if (!callbackForm || !callbackMessage) {
    throw new Error("The callback form is missing its confirmation message.");
  }

  callbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!callbackForm.reportValidity()) return;

    const name = new FormData(callbackForm).get("name");
    callbackMessage.textContent = `Thanks${typeof name === "string" && name.trim() ? `, ${name.trim()}` : ""} — your details are ready. This preview does not send messages yet.`;
  });
}
