const givingInstructions: Record<string, string> = {
  mobile:
    "Send mobile money to YSC at 0788345329. Enter “Fuel the Mission” as the reason or reference, verify the YSC recipient name and amount shown, then confirm and keep your receipt.",
  bank:
    "Request YSC's verified bank name, account name, and account number directly. Confirm the recipient, use “Fuel the Mission” as the reference, and keep your transfer receipt.",
  "in-person":
    "Contact YSC to confirm the next gathering and arrange a handover. Ask the team to acknowledge your contribution or provide a receipt.",
};

export function initializeGivingMethods(): void {
  const form = document.querySelector<HTMLFormElement>("[data-giving-form]");
  if (!form) throw new Error("The giving form is missing.");

  const methodSelect = form.querySelector<HTMLSelectElement>("[data-giving-method]");
  const instructions = form.querySelector<HTMLElement>("[data-giving-instructions]");
  const message = form.querySelector<HTMLElement>("[data-giving-message]");
  if (!methodSelect || !instructions || !message) {
    throw new Error("The giving form is missing its method, instructions, or status message.");
  }

  const selectedMethod = methodSelect;
  const instructionText = instructions;
  const formMessage = message;
  function updateInstructions(): void {
    const instruction = givingInstructions[selectedMethod.value];
    if (!instruction) throw new Error("The selected giving method has no instructions.");
    instructionText.textContent = instruction;
  }

  updateInstructions();
  selectedMethod.addEventListener("change", () => {
    updateInstructions();
    formMessage.textContent = "";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateInstructions();
    formMessage.textContent = "The selected steps are above. Confirm the recipient details directly with YSC; no payment is processed here.";
  });
}
