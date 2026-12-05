import { initializeCallbackForm } from "./callback";
import { initializeProductShop } from "./product-shop";
import { initializeScrollReveals } from "./scroll-reveal";
import { initializeSiteNavigation } from "./site-navigation";
import { initializeThemeToggle } from "./theme";

initializeThemeToggle();
initializeSiteNavigation();
initializeCallbackForm();
initializeScrollReveals();

const filters = [...document.querySelectorAll<HTMLButtonElement>("[data-essentials-filter]")];
const products = [...document.querySelectorAll<HTMLElement>("[data-essentials-item]")];
const categories = [...document.querySelectorAll<HTMLElement>("[data-essentials-category-section]")];
const count = document.querySelector<HTMLElement>("[data-essentials-count]");

if (filters.length === 0 || products.length === 0 || categories.length === 0 || !count) {
  throw new Error("The essentials filters are missing their controls, products, or result count.");
}

filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.essentialsFilter;
    if (!category) throw new Error("An essentials filter is missing its category.");

    let visibleCount = 0;
    products.forEach((product) => {
      const visible = category === "all" || product.dataset.essentialsCategory === category;
      product.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    categories.forEach((section) => {
      section.hidden = !products.some(
        (product) => product.dataset.essentialsCategory === section.dataset.essentialsCategorySection && !product.hidden,
      );
    });
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button === filter)));
    count.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "style" : "styles"}`;
  });
});

initializeProductShop();
