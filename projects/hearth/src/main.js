
const pageDetails = {
  dashboard: {
    title: "Dashboard",
    description: "A little overview of what's happening at home."
  },
  pantry: {
    title: "Pantry",
    description: "Vegetables, pasta, rice, dry goods and more."
  },
  fridge: {
    title: "Fridge",
    description: "Keep track of your refrigerated products."
  },
  freezer: {
    title: "Freezer",
    description: "Your frozen meals and raw ingredients."
  },
  "frozen-meals": {
    title: "Frozen Meals",
    description: "Prepared meals and food stored for later."
  },
  "raw-ingredients": {
    title: "Raw Ingredients",
    description: "Meat, seafood, vegetables and other frozen ingredients."
  },
  spices: {
    title: "Spices",
    description: "Dried spices, herbs, seasonings and spice mixes."
  },
  miscellaneous: {
    title: "Miscellaneous",
    description: "Condiments, sauces, beverages, bread and household staples."
  },
  baking: {
    title: "Baking",
    description: "Baking ingredients, sweeteners and essentials."
  },
  shopping: {
    title: "Shopping Lists",
    description: "Organize your one-time and stock purchases."
  },
  history: {
    title: "History",
    description: "Review recently used, discarded and moved products."
  },
  settings: {
    title: "Settings",
    description: "Manage your Hearth application preferences."
  }
};

// Default category descriptions.
// These can be edited and saved by the user.

const defaultCategoryDescriptions = {
  pantry:
    "Shelf-stable foods and ingredients normally stored at room temperature. This includes rice, pasta, dry goods, vegetables, unopened milk and unopened flour.",

  fridge:
    "Products that need refrigeration, including dairy, fresh ingredients, leftovers, and products moved here after opening, such as milk and condiments.",

  freezer:
    "Foods stored frozen for preservation. This includes frozen ingredients, prepared meals, and products such as butter that are stored here from purchase.",

  "frozen-meals":
    "Prepared meals and ready-to-cook foods stored in the freezer, such as frozen pizza, dumplings, and homemade meals.",

  "raw-ingredients":
    "Uncooked ingredients stored in the freezer, including raw meat, poultry, seafood, and vegetables.",

  spices:
    "Dried herbs, ground spices, seasoning mixes, and seasoning packets, such as paprika, black pepper, oregano, and garlic powder.",

  miscellaneous:
    "Everyday food staples and condiments normally stored at room temperature when purchased, including sauces, ketchup, mayonnaise, oils, sugar, salt, coffee, and bread. Move products to the Fridge if required after opening.",

  baking:
    "Ingredients allocated to baking and desserts, such as opened flour, baking powder, baking soda, vanilla, vanilla sugar, and gelatin."
};

const STORAGE_KEY = "hearth-category-descriptions";

let categoryDescriptions = {};
let currentPage = "dashboard";

// Load saved descriptions or use defaults.
function loadCategoryDescriptions() {
  try {
    const savedDescriptions = localStorage.getItem(STORAGE_KEY);

    if (savedDescriptions) {
      categoryDescriptions = {
        ...defaultCategoryDescriptions,
        ...JSON.parse(savedDescriptions)
      };
    } else {
      categoryDescriptions = { ...defaultCategoryDescriptions };
    }
  } catch (error) {
    console.error("Could not load category descriptions:", error);
    categoryDescriptions = { ...defaultCategoryDescriptions };
  }
}

// Save descriptions locally.
function saveCategoryDescriptions() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(categoryDescriptions)
    );

    return true;
  } catch (error) {
    console.error("Could not save category descriptions:", error);
    return false;
  }
}

// Update the date in the topbar.
function updateDate() {
  const dateElement = document.querySelector("#current-date");

  const today = new Date();

  dateElement.textContent = today.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// Check whether a page is a storage category.
function isCategory(page) {
  return Object.prototype.hasOwnProperty.call(
    defaultCategoryDescriptions,
    page
  );
}

// Display a category description.
function displayCategoryDescription(page) {
  const descriptionArea = document.querySelector(
    "#category-description-area"
  );

  const descriptionElement = document.querySelector(
    "#category-description"
  );

  const description = categoryDescriptions[page];

  descriptionElement.textContent = description || "";
  descriptionArea.classList.remove("hidden");
}

// Hide the category description area.
function hideCategoryDescription() {
  document.querySelector("#category-description-area")
    .classList.add("hidden");

  closeDescriptionEditor();
}

// Open the description editor.
function openDescriptionEditor() {
  const editor = document.querySelector("#description-editor");
  const input = document.querySelector("#description-input");
  const status = document.querySelector("#description-status");

  input.value = categoryDescriptions[currentPage] || "";
  status.textContent = `${input.value.length}/500 characters`;

  editor.classList.remove("hidden");
  input.focus();

  document.querySelector("#edit-description-button")
    .classList.add("hidden");
}

// Close the description editor.
function closeDescriptionEditor() {
  document.querySelector("#description-editor")
    .classList.add("hidden");

  document.querySelector("#edit-description-button")
    .classList.remove("hidden");
}

// Save the edited description.
function saveDescription() {
  const input = document.querySelector("#description-input");
  const newDescription = input.value.trim();

  if (!newDescription) {
    input.focus();
    document.querySelector("#description-status").textContent =
      "Please enter a description.";

    return;
  }

  categoryDescriptions[currentPage] = newDescription;

  const saved = saveCategoryDescriptions();

  if (!saved) {
    document.querySelector("#description-status").textContent =
      "Could not save. Please try again.";

    return;
  }

  displayCategoryDescription(currentPage);
  closeDescriptionEditor();
}

// Update character counter.
function updateDescriptionCounter() {
  const input = document.querySelector("#description-input");
  const status = document.querySelector("#description-status");

  status.textContent = `${input.value.length}/500 characters`;
}

// Navigate between pages.
function navigateTo(page) {
  const pageInfo = pageDetails[page];

  if (!pageInfo) return;

  currentPage = page;

  const dashboard = document.querySelector("#dashboard-page");
  const placeholder = document.querySelector("#placeholder-page");

  const isDashboard = page === "dashboard";

  dashboard.classList.toggle("hidden", !isDashboard);
  placeholder.classList.toggle("hidden", isDashboard);

  if (!isDashboard) {
    document.querySelector("#placeholder-title").textContent =
      pageInfo.title;

    const pageDescription = document.querySelector(
      "#placeholder-description"
    );

    if (isCategory(page)) {
      pageDescription.classList.add("hidden");
      displayCategoryDescription(page);
    } else {
      pageDescription.classList.remove("hidden");
      pageDescription.textContent = pageInfo.description;
      hideCategoryDescription();
    }
  }

  document.querySelectorAll(".nav-item, .nav-subitem").forEach((item) => {
    item.classList.toggle("active", item.dataset.page === page);
  });

  closeDescriptionEditor();

  document.title = `${pageInfo.title} | Hearth`;
}

// Initialize navigation and description editing.
function initializeNavigation() {
  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      navigateTo(button.dataset.page);
    });
  });

  document.querySelector("#edit-description-button")
    .addEventListener("click", openDescriptionEditor);

  document.querySelector("#cancel-description-button")
    .addEventListener("click", closeDescriptionEditor);

  document.querySelector("#save-description-button")
    .addEventListener("click", saveDescription);

  document.querySelector("#description-input")
    .addEventListener("input", updateDescriptionCounter);

  // Escape cancels editing.
  document.querySelector("#description-input")
    .addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDescriptionEditor();
      }

      // Ctrl + Enter saves the description.
      if (event.key === "Enter" && event.ctrlKey) {
        saveDescription();
      }
    });
}

// Start the application.
window.addEventListener("DOMContentLoaded", () => {
  loadCategoryDescriptions();
  updateDate();
  initializeNavigation();
  navigateTo("dashboard");
});
