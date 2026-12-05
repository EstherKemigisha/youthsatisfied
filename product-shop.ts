type ColorOption = { label: string; color: string; filter: string };
type ProductOptions = { colors: ColorOption[]; fits: string[]; sizes: string[] };
type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  image: HTMLImageElement;
  options: ProductOptions;
};
type CartItem = {
  key: string;
  product: Product;
  color: string;
  fit: string;
  size: string;
  quantity: number;
};

const teeOptions: ProductOptions = {
  colors: [
    { label: "Cream", color: "#f5ead5", filter: "none" },
    { label: "Sunset", color: "#df743c", filter: "sepia(.35) saturate(1.6)" },
    { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
    { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
  ],
  fits: ["Classic", "Relaxed", "Oversized"],
  sizes: ["XS", "S", "M", "L", "XL"],
};

const hoodieOptions: ProductOptions = {
  colors: [
    { label: "Oat", color: "#e5d7bd", filter: "sepia(.12) saturate(.8) brightness(1.08)" },
    { label: "Rust", color: "#bd6545", filter: "sepia(.5) saturate(1.7)" },
    { label: "Forest", color: "#426454", filter: "hue-rotate(65deg) saturate(.8) brightness(.8)" },
    { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
  ],
  fits: ["Regular", "Relaxed", "Oversized"],
  sizes: ["S", "M", "L", "XL", "XXL"],
};

const capOptions: ProductOptions = {
  colors: [
    { label: "Cream", color: "#f5ead5", filter: "none" },
    { label: "Rust", color: "#bd6545", filter: "sepia(.5) saturate(1.7)" },
    { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
    { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
  ],
  fits: ["Structured", "Unstructured"],
  sizes: ["One size"],
};

const phoneCaseOptions: ProductOptions = {
  colors: [
    { label: "Cream", color: "#f5ead5", filter: "none" },
    { label: "Rust", color: "#bd6545", filter: "sepia(.5) saturate(1.7)" },
    { label: "Sage", color: "#6b9b84", filter: "hue-rotate(72deg) saturate(.8)" },
    { label: "Charcoal", color: "#514b48", filter: "grayscale(.7) brightness(.78)" },
  ],
  fits: ["Standard"],
  sizes: ["One size"],
};

const productOptions: Record<string, ProductOptions> = {
  "fire-tee": teeOptions,
  "grace-tee": teeOptions,
  "faith-tee": teeOptions,
  "purpose-tee": teeOptions,
  "faith-hoodie": hoodieOptions,
  "grace-hoodie": hoodieOptions,
  "loved-hoodie": hoodieOptions,
  "keep-hoodie": hoodieOptions,
  "classic-cap": phoneCaseOptions,
  "daily-cap": phoneCaseOptions,
  "faith-tote": capOptions,
  "carry-tote": capOptions,
};

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required shop element not found: ${selector}`);
  return element;
}

function formatPrice(amount: number): string {
  return `UGX ${amount.toLocaleString("en-UG")}`;
}

export function initializeProductShop(): void {
  const productDialog = getElement<HTMLDialogElement>("[data-product-dialog]");
  const productImage = getElement<HTMLImageElement>("[data-product-dialog-image]");
  const productTitle = getElement<HTMLElement>("[data-product-dialog-title]");
  const productDescription = getElement<HTMLElement>("[data-product-dialog-description]");
  const productPrice = getElement<HTMLElement>("[data-product-dialog-price]");
  const colorChoices = getElement<HTMLElement>("[data-product-colors]");
  const fitChoices = getElement<HTMLElement>("[data-product-fits]");
  const sizeChoices = getElement<HTMLElement>("[data-product-sizes]");
  const selectedColorLabel = getElement<HTMLElement>("[data-selected-color]");
  const productMessage = getElement<HTMLElement>("[data-product-message]");
  const addToCartButton = getElement<HTMLButtonElement>("[data-product-add]");
  const cartButton = getElement<HTMLButtonElement>("[data-cart-open]");
  const cartCount = getElement<HTMLElement>("[data-cart-count]");
  const cartDialog = getElement<HTMLDialogElement>("[data-cart-dialog]");
  const cartItemsElement = getElement<HTMLElement>("[data-cart-items]");
  const cartTotalElement = getElement<HTMLElement>("[data-cart-total]");
  const cart: CartItem[] = [];

  let activeProduct: Product | null = null;
  let selectedColor: ColorOption | null = null;
  let selectedFit = "";
  let selectedSize = "";

  function getProduct(card: HTMLElement): Product {
    const imageButton = card.querySelector<HTMLButtonElement>("[data-product-open]");
    const image = imageButton?.querySelector<HTMLImageElement>("img");
    const { productId, productName, productPrice, productDescription } = card.dataset;
    const price = Number(productPrice);
    if (!image || !productId || !productName || !productDescription || !Number.isSafeInteger(price) || price <= 0) {
      throw new Error("Product card is missing a name, image, price, or description.");
    }
    const options = productOptions[productId];
    if (!options) throw new Error(`Product options are not configured for "${productId}".`);
    return { id: productId, name: productName, price, description: productDescription, image, options };
  }

  function updateProductImage(): void {
    if (!activeProduct || !selectedColor) return;
    productImage.style.filter = selectedColor.filter;
    selectedColorLabel.textContent = `· ${selectedColor.label}`;
  }

  function renderChoices(
    container: HTMLElement,
    choices: string[],
    selected: string,
    onSelect: (choice: string) => void,
  ): void {
    container.replaceChildren();
    choices.forEach((choice) => {
      const button = document.createElement("button");
      button.className = "product-choice";
      button.type = "button";
      button.textContent = choice;
      button.setAttribute("aria-pressed", String(choice === selected));
      button.addEventListener("click", () => onSelect(choice));
      container.append(button);
    });
  }

  function renderProductOptions(): void {
    if (!activeProduct) throw new Error("No product is selected.");
    colorChoices.replaceChildren();
    activeProduct.options.colors.forEach((color) => {
      const button = document.createElement("button");
      button.className = "product-swatch";
      button.type = "button";
      button.style.setProperty("--swatch-color", color.color);
      button.setAttribute("aria-label", color.label);
      button.setAttribute("aria-pressed", String(color.label === selectedColor?.label));
      button.title = color.label;
      button.addEventListener("click", () => {
        selectedColor = color;
        colorChoices.querySelectorAll<HTMLButtonElement>(".product-swatch").forEach((choice) => {
          choice.setAttribute("aria-pressed", String(choice === button));
        });
        updateProductImage();
      });
      colorChoices.append(button);
    });

    renderChoices(fitChoices, activeProduct.options.fits, selectedFit, (fit) => {
      selectedFit = fit;
      fitChoices.querySelectorAll<HTMLButtonElement>(".product-choice").forEach((choice) => {
        choice.setAttribute("aria-pressed", String(choice.textContent === selectedFit));
      });
    });
    renderChoices(sizeChoices, activeProduct.options.sizes, selectedSize, (size) => {
      selectedSize = size;
      sizeChoices.querySelectorAll<HTMLButtonElement>(".product-choice").forEach((choice) => {
        choice.setAttribute("aria-pressed", String(choice.textContent === selectedSize));
      });
    });
    updateProductImage();
  }

  function renderCart(): void {
    cartItemsElement.replaceChildren();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = String(count);
    cartButton.setAttribute("aria-label", `View cart, ${count} ${count === 1 ? "item" : "items"}`);

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.className = "cart-dialog__empty";
      empty.textContent = "Your cart is waiting for something good.";
      cartItemsElement.append(empty);
    }

    cart.forEach((item, index) => {
      const row = document.createElement("article");
      row.className = "cart-line";

      const image = document.createElement("img");
      image.src = item.product.image.currentSrc || item.product.image.src;
      image.alt = "";

      const details = document.createElement("div");
      details.className = "cart-line__details";
      const name = document.createElement("strong");
      name.textContent = item.product.name;
      const variant = document.createElement("span");
      variant.textContent = `${item.color} · ${item.fit} fit · ${item.size}`;
      const price = document.createElement("span");
      price.textContent = `${formatPrice(item.product.price)} × ${item.quantity}`;
      details.append(name, variant, price);

      const remove = document.createElement("button");
      remove.className = "cart-line__remove";
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${item.product.name} from cart`);
      remove.addEventListener("click", () => {
        cart.splice(index, 1);
        renderCart();
      });
      row.append(image, details, remove);
      cartItemsElement.append(row);
    });

    const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    cartTotalElement.textContent = formatPrice(total);
  }

  function showProduct(card: HTMLElement): void {
    activeProduct = getProduct(card);
    selectedColor = activeProduct.options.colors[0] ?? null;
    selectedFit = activeProduct.options.fits[0] ?? "";
    selectedSize = activeProduct.options.sizes[0] ?? "";
    if (!selectedColor || !selectedFit || !selectedSize) {
      throw new Error(`Product "${activeProduct.id}" is missing color, fit, or size options.`);
    }
    productImage.src = activeProduct.image.currentSrc || activeProduct.image.src;
    productImage.alt = activeProduct.image.alt;
    productTitle.textContent = activeProduct.name;
    productDescription.textContent = activeProduct.description;
    productPrice.textContent = formatPrice(activeProduct.price);
    productMessage.textContent = "";
    renderProductOptions();
    productDialog.showModal();
  }

  document.querySelectorAll<HTMLButtonElement>("[data-product-open]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest<HTMLElement>(".essentials-product");
      if (!card) throw new Error("Product image is not inside a product card.");
      showProduct(card);
    });
  });

  getElement<HTMLButtonElement>("[data-product-close]").addEventListener("click", () => productDialog.close());
  productDialog.addEventListener("click", (event) => {
    if (event.target === productDialog) productDialog.close();
  });

  addToCartButton.addEventListener("click", () => {
    if (!activeProduct || !selectedColor || !selectedFit || !selectedSize) {
      throw new Error("Choose a product color, fit, and size before adding it to the cart.");
    }
    const key = [activeProduct.id, selectedColor.label, selectedFit, selectedSize].join("|");
    const existing = cart.find((item) => item.key === key);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        key,
        product: activeProduct,
        color: selectedColor.label,
        fit: selectedFit,
        size: selectedSize,
        quantity: 1,
      });
    }
    renderCart();
    productMessage.textContent = `${activeProduct.name} added to your cart.`;
    productDialog.close();
    cartDialog.showModal();
  });

  cartButton.addEventListener("click", () => {
    renderCart();
    cartDialog.showModal();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-cart-close]").forEach((button) => {
    button.addEventListener("click", () => cartDialog.close());
  });
  cartDialog.addEventListener("click", (event) => {
    if (event.target === cartDialog) cartDialog.close();
  });

  renderCart();
}
