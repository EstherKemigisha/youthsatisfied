import { initializeCallbackForm } from "./callback";
import { initializeGivingMethods } from "./giving";
import { initializeScrollReveals } from "./scroll-reveal";
import { initializeThemeToggle } from "./theme";

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Required page element not found: ${selector}`);
  }
  return element;
}

initializeThemeToggle();
initializeCallbackForm();
initializeGivingMethods();
initializeScrollReveals();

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
    getElement<HTMLInputElement>("#big-call input[name=\"email\"]").focus({ preventScroll: true });
  });
});

const productDialog = getElement<HTMLDialogElement>(".product-dialog");
const productDialogImage = getElement<HTMLImageElement>(".product-dialog__image");
const productDialogTitle = getElement<HTMLHeadingElement>("#product-dialog-title");
const productDialogDescription = getElement<HTMLParagraphElement>(".product-dialog__description");
const productDialogPrice = getElement<HTMLElement>(".product-dialog__price");
const productDialogStatus = getElement<HTMLElement>(".product-dialog__status");
const productColors = getElement<HTMLElement>("[data-product-colors]");
const productFits = getElement<HTMLElement>("[data-product-fits]");
const productSizes = getElement<HTMLElement>("[data-product-sizes]");
const productRelated = getElement<HTMLElement>("[data-product-related]");
const selectedColorLabel = getElement<HTMLElement>("[data-selected-color]");

type ProductChoice = { label: string; color: string; filter: string };
type ProductOptions = { colors: ProductChoice[]; fits: string[]; sizes: string[] };

const productOptions: Record<string, ProductOptions> = {
  "fire-tee": {
    colors: [
      { label: "Cream", color: "#f5ead5", filter: "none" },
      { label: "Sunset", color: "#df743c", filter: "sepia(.35) saturate(1.6)" },
      { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
      { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
    ],
    fits: ["Classic", "Relaxed", "Oversized"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  "faith-hoodie": {
    colors: [
      { label: "Cream", color: "#f5ead5", filter: "none" },
      { label: "Sunset", color: "#df743c", filter: "sepia(.35) saturate(1.6)" },
      { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
      { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
    ],
    fits: ["Regular", "Relaxed", "Oversized"],
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  "classic-cap": {
    colors: [
      { label: "Cream", color: "#f5ead5", filter: "none" },
      { label: "Sunset", color: "#df743c", filter: "sepia(.35) saturate(1.6)" },
      { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
      { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
    ],
    fits: ["Structured", "Unstructured"],
    sizes: ["One size"],
  },
  "grace-tee": {
    colors: [
      { label: "Cream", color: "#f5ead5", filter: "none" },
      { label: "Sunset", color: "#df743c", filter: "sepia(.35) saturate(1.6)" },
      { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
      { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
    ],
    fits: ["Classic", "Relaxed", "Oversized"],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
};

let selectedProductColor = "";
let selectedProductFit = "";
let selectedProductSize = "";

function getProductDetails(product: HTMLElement): { id: string; image: HTMLImageElement; name: string; price: string; status: string; description: string } {
  const image = product.querySelector<HTMLImageElement>("[data-product-open] img");
  const { productId, productName, productPrice, productStatus, productDescription } = product.dataset;
  if (!image || !productId || !productName || !productPrice || !productStatus || !productDescription) {
    throw new Error("Product card is missing its product details or image.");
  }
  if (!productOptions[productId]) {
    throw new Error(`Product options are not configured for "${productId}".`);
  }
  return { id: productId, image, name: productName, price: productPrice, status: productStatus, description: productDescription };
}

function renderProductOptions(options: ProductOptions): void {
  productColors.replaceChildren();
  productFits.replaceChildren();
  productSizes.replaceChildren();
  const selectedColor = options.colors.find((color) => color.label === selectedProductColor) ?? options.colors[0];
  if (!selectedColor) throw new Error("Product is missing its color options.");
  if (!options.fits.includes(selectedProductFit)) selectedProductFit = options.fits[0] ?? "";
  if (!options.sizes.includes(selectedProductSize)) selectedProductSize = options.sizes[0] ?? "";
  if (!selectedProductFit || !selectedProductSize) throw new Error("Product is missing its fit or size options.");
  selectedProductColor = selectedColor.label;
  selectedColorLabel.textContent = `· ${selectedColor.label}`;
  productDialogImage.style.filter = selectedColor.filter;

  options.colors.forEach((color) => {
    const button = document.createElement("button");
    button.className = "product-swatch";
    button.type = "button";
    button.style.setProperty("--swatch-color", color.color);
    button.setAttribute("aria-label", color.label);
    button.setAttribute("aria-pressed", String(color.label === selectedProductColor));
    button.title = color.label;
    button.addEventListener("click", () => {
      selectedProductColor = color.label;
      renderProductOptions(options);
    });
    productColors.append(button);
  });

  const makeChoice = (label: string, group: HTMLElement, isSelected: boolean, onSelect: () => void): void => {
    const button = document.createElement("button");
    button.className = "product-choice";
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(isSelected));
    button.addEventListener("click", onSelect);
    group.append(button);
  };

  options.fits.forEach((fit) => {
    makeChoice(fit, productFits, fit === selectedProductFit, () => {
      selectedProductFit = fit;
      productFits.querySelectorAll<HTMLButtonElement>("button").forEach((choice) => {
        choice.setAttribute("aria-pressed", String(choice.textContent === selectedProductFit));
      });
    });
  });
  options.sizes.forEach((size) => {
    makeChoice(size, productSizes, size === selectedProductSize, () => {
      selectedProductSize = size;
      productSizes.querySelectorAll<HTMLButtonElement>("button").forEach((choice) => {
        choice.setAttribute("aria-pressed", String(choice.textContent === selectedProductSize));
      });
    });
  });
}

function showProduct(product: HTMLElement, openDialog: boolean): void {
  const details = getProductDetails(product);
  const options = productOptions[details.id];
  if (!options) throw new Error(`Product options are not configured for "${details.id}".`);
  selectedProductColor = options.colors[0]?.label ?? "";
  selectedProductFit = options.fits[0] ?? "";
  selectedProductSize = options.sizes[0] ?? "";
  productDialogImage.src = details.image.currentSrc || details.image.src;
  productDialogImage.alt = details.image.alt;
  productDialogTitle.textContent = details.name;
  productDialogDescription.textContent = details.description;
  productDialogPrice.textContent = details.price;
  productDialogStatus.textContent = details.status;
  productDialogStatus.dataset.status = details.status;
  renderProductOptions(options);
  productRelated.replaceChildren();

  document.querySelectorAll<HTMLElement>(".shop-product").forEach((relatedProduct) => {
    if (relatedProduct === product) return;
    const related = getProductDetails(relatedProduct);
    const button = document.createElement("button");
    button.className = "product-related__item";
    button.type = "button";
    button.setAttribute("aria-label", `View ${related.name}`);
    const image = document.createElement("img");
    image.src = related.image.currentSrc || related.image.src;
    image.alt = "";
    image.loading = "lazy";
    const name = document.createElement("span");
    name.textContent = related.name;
    button.append(image, name);
    button.addEventListener("click", () => showProduct(relatedProduct, false));
    productRelated.append(button);
  });

  if (openDialog) productDialog.showModal();
}

document.querySelectorAll<HTMLButtonElement>("[data-product-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.closest<HTMLElement>(".shop-product");
    if (!product) throw new Error("Product button is not inside a product card.");
    showProduct(product, true);
  });
});

getElement<HTMLButtonElement>("[data-product-close]").addEventListener("click", () => {
  productDialog.close();
});

productDialog.addEventListener("cancel", () => {
  productDialog.close();
});

productDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    productDialog.close();
  }
});

productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) {
    productDialog.close();
  }
});

type ReadingDay = { title: string; passage: string; prompt: string };
type Reflection = { text: string; date: string };

const readingPlans: Record<string, { days: ReadingDay[] }> = {
  mark: {
    days: [
      { title: "Day 1", passage: "Mark 1:1–20", prompt: "What does this show you about Jesus?" },
      { title: "Day 2", passage: "Mark 2:1–17", prompt: "Who might need the kind of welcome Jesus gives?" },
      { title: "Day 3", passage: "Mark 4:1–20", prompt: "What helps faith take root in your life?" },
      { title: "Day 4", passage: "Mark 4:35–41", prompt: "What would it look like to trust Jesus with a storm?" },
      { title: "Day 5", passage: "Mark 5:21–43", prompt: "Which detail in this story gives you hope?" },
      { title: "Day 6", passage: "Mark 8:27–38", prompt: "What does following Jesus mean in your everyday?" },
      { title: "Day 7", passage: "Mark 10:46–52", prompt: "What do you want to bring honestly to Jesus?" },
    ],
  },
  psalms: {
    days: [
      { title: "Day 1", passage: "Psalm 23", prompt: "Where do you need a little rest today?" },
      { title: "Day 2", passage: "Psalm 27:1–6", prompt: "What helps you feel brave when life feels uncertain?" },
      { title: "Day 3", passage: "Psalm 46", prompt: "Make a quiet minute to notice what stands out." },
      { title: "Day 4", passage: "Psalm 91:1–8", prompt: "What words feel like a safe place to you?" },
      { title: "Day 5", passage: "Psalm 139:1–18", prompt: "What changes when you remember you are fully known?" },
    ],
  },
  proverbs: {
    days: [
      { title: "Day 1", passage: "Proverbs 1:1–7", prompt: "What does wisdom look like in your season?" },
      { title: "Day 2", passage: "Proverbs 3:1–12", prompt: "Where could you let go of needing every answer?" },
      { title: "Day 3", passage: "Proverbs 4:20–27", prompt: "What are you choosing to give your attention to?" },
      { title: "Day 4", passage: "Proverbs 11:24–30", prompt: "How can generosity show up in an ordinary way?" },
      { title: "Day 5", passage: "Proverbs 15:1–7", prompt: "What kind words could you offer someone this week?" },
      { title: "Day 6", passage: "Proverbs 16:1–9", prompt: "What plans can you bring to God today?" },
      { title: "Day 7", passage: "Proverbs 18:1–10", prompt: "Who helps you feel safe, known, and encouraged?" },
    ],
  },
};

function readStoredArray<T>(key: string, isItem: (value: unknown) => value is T): T[] {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every(isItem)) {
    throw new Error(`Saved data for "${key}" is not in the expected format.`);
  }
  return parsed;
}

function renderReflections(): void {
  const reflections = readStoredArray<Reflection>(
    "ysc-read-grow-reflections",
    (value): value is Reflection =>
      typeof value === "object" &&
      value !== null &&
      "text" in value &&
      typeof value.text === "string" &&
      "date" in value &&
      typeof value.date === "string",
  );
  const list = getElement<HTMLUListElement>("[data-reflection-list]");
  list.replaceChildren();
  reflections.slice(0, 3).forEach((reflection) => {
    const item = document.createElement("li");
    const text = document.createElement("span");
    const date = document.createElement("time");
    text.textContent = reflection.text;
    date.textContent = reflection.date;
    item.append(text, date);
    list.append(item);
  });
}

if (document.querySelector("#reading-plan")) {
const planSelect = getElement<HTMLSelectElement>("#reading-plan");
const savedPlan = localStorage.getItem("ysc-read-grow-plan");
if (savedPlan && Object.hasOwn(readingPlans, savedPlan)) planSelect.value = savedPlan;

function renderReadingPlan(): void {
  const plan = readingPlans[planSelect.value];
  if (!plan) throw new Error(`Reading plan "${planSelect.value}" is not configured.`);
  const storageKey = `ysc-read-grow-progress-${planSelect.value}`;
  const completeDays = new Set(readStoredArray<string>(storageKey, (value): value is string => typeof value === "string"));
  const list = getElement<HTMLOListElement>("[data-reading-days]");
  list.replaceChildren();
  plan.days.forEach((day, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const copy = document.createElement("span");
    const dayLabel = document.createElement("strong");
    const passage = document.createElement("span");
    const prompt = document.createElement("small");
    const isComplete = completeDays.has(String(index));
    button.className = "reading-day";
    button.type = "button";
    button.setAttribute("aria-pressed", String(isComplete));
    dayLabel.textContent = day.title;
    passage.textContent = day.passage;
    prompt.textContent = day.prompt;
    copy.className = "reading-day__copy";
    copy.append(dayLabel, passage, prompt);
    const marker = document.createElement("span");
    marker.className = "reading-day__marker";
    marker.setAttribute("aria-hidden", "true");
    marker.textContent = isComplete ? "✓" : "＋";
    button.append(copy, marker);
    button.addEventListener("click", () => {
      if (completeDays.has(String(index))) completeDays.delete(String(index));
      else completeDays.add(String(index));
      localStorage.setItem(storageKey, JSON.stringify([...completeDays]));
      renderReadingPlan();
    });
    item.append(button);
    list.append(item);
  });
  const completed = completeDays.size;
  const percent = Math.round((completed / plan.days.length) * 100);
  getElement<HTMLElement>("[data-progress-label]").textContent = `${completed} of ${plan.days.length} readings complete`;
  getElement<HTMLElement>("[data-progress-percent]").textContent = `${percent}%`;
  getElement<HTMLElement>("[data-progress-fill]").style.width = `${percent}%`;
  const progress = getElement<HTMLElement>('[role="progressbar"][aria-label="Reading plan progress"]');
  progress.setAttribute("aria-valuemax", String(plan.days.length));
  progress.setAttribute("aria-valuenow", String(completed));
}

planSelect.addEventListener("change", () => {
  localStorage.setItem("ysc-read-grow-plan", planSelect.value);
  renderReadingPlan();
});
renderReadingPlan();

getElement<HTMLFormElement>("[data-reflection-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  if (!form.reportValidity()) return;
  const input = getElement<HTMLTextAreaElement>("#reflection-entry");
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity("Add a reflection before saving.");
    input.reportValidity();
    input.setCustomValidity("");
    return;
  }
  const reflections = readStoredArray<Reflection>(
    "ysc-read-grow-reflections",
    (value): value is Reflection =>
      typeof value === "object" &&
      value !== null &&
      "text" in value &&
      typeof value.text === "string" &&
      "date" in value &&
      typeof value.date === "string",
  );
  reflections.unshift({ text, date: new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date()) });
  localStorage.setItem("ysc-read-grow-reflections", JSON.stringify(reflections.slice(0, 10)));
  input.value = "";
  getElement<HTMLElement>("[data-reflection-message]").textContent = "Saved for you. Keep making space to grow.";
  renderReflections();
});
renderReflections();

function renderDiscussion(): void {
  const thoughts = readStoredArray<string>("ysc-read-grow-thoughts", (value): value is string => typeof value === "string");
  const list = getElement<HTMLUListElement>("[data-discussion-list]");
  list.replaceChildren();
  thoughts.slice(0, 5).forEach((thought) => {
    const item = document.createElement("li");
    item.textContent = thought;
    list.append(item);
  });
}

getElement<HTMLFormElement>("[data-discussion-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  if (!form.reportValidity()) return;
  const input = getElement<HTMLInputElement>("#discussion-entry");
  const thought = input.value.trim();
  if (!thought) return;
  const thoughts = readStoredArray<string>("ysc-read-grow-thoughts", (value): value is string => typeof value === "string");
  thoughts.unshift(thought);
  localStorage.setItem("ysc-read-grow-thoughts", JSON.stringify(thoughts.slice(0, 20)));
  input.value = "";
  getElement<HTMLElement>("[data-discussion-message]").textContent = "Added to your local circle.";
  renderDiscussion();
});
renderDiscussion();
}

getElement<HTMLElement>("#year").textContent = String(new Date().getFullYear());
