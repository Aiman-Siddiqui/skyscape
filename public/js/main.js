const searchForm = document.querySelector(".app-header__search");
const cityInput = document.querySelector("#city-search");
const locationIdInput = document.querySelector("#selected-location-id");
const suggestions = document.querySelector("#location-suggestions");

let debounceTimer;
let requestController;
let requestNumber = 0;
let locations = [];
let activeIndex = -1;

function hideSuggestions() {
  suggestions.hidden = true;
  suggestions.replaceChildren();
  suggestions.removeAttribute("role");
  cityInput.setAttribute("aria-expanded", "false");
  cityInput.removeAttribute("aria-activedescendant");

  locations = [];
  activeIndex = -1;
}

function showMessage(message) {
  hideSuggestions();

  const paragraph = document.createElement("p");
  paragraph.className = "location-suggestions__message";
  paragraph.setAttribute("role", "status");
  paragraph.textContent = message;

  suggestions.append(paragraph);
  suggestions.hidden = false;
}

function selectLocation(location) {
  cityInput.value = location.label;
  locationIdInput.value = String(location.id);

  clearTimeout(debounceTimer);
  requestController?.abort();
  hideSuggestions();

  searchForm.requestSubmit();
}

function setActiveOption(index) {
  activeIndex = index;

  const options = suggestions.querySelectorAll('[role="option"]');

  options.forEach((option, i) => {
    option.setAttribute("aria-selected", String(i === index));
  });

  const activeOption = options[index];

  if (activeOption) {
    cityInput.setAttribute("aria-activedescendant", activeOption.id);
    activeOption.scrollIntoView({ block: "nearest" });
  }
}

function displayLocations(results) {
  hideSuggestions();

  if (results.length === 0) {
    showMessage("No matching cities found.");
    return;
  }

  locations = results;
  suggestions.setAttribute("role", "listbox");

  results.forEach((location, index) => {
    const option = document.createElement("button");

    option.type = "button";
    option.id = `location-option-${index}`;
    option.className = "location-suggestions__option";
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    option.tabIndex = -1;
    const name = document.createElement("span");
    name.className = "location-suggestions__name";
    name.textContent = location.name;

    const detail = document.createElement("span");
    detail.className = "location-suggestions__detail";
    detail.textContent = location.detail;

    option.append(name, detail);

    option.addEventListener("click", () => {
      selectLocation(location);
    });

    suggestions.append(option);
  });

  suggestions.hidden = false;
  cityInput.setAttribute("aria-expanded", "true");
}

async function fetchLocations(query, currentRequest) {
  requestController = new AbortController();

  try {
    const url = `/api/locations?q=${encodeURIComponent(query)}`;

    const response = await fetch(url, {
      signal: requestController.signal,
    });

    if (!response.ok) {
      throw new Error("Location search failed");
    }

    const results = await response.json();

    if (currentRequest !== requestNumber) return;

    displayLocations(results);
  } catch (error) {
    if (error.name === "AbortError") return;
    if (currentRequest !== requestNumber) return;

    showMessage("Search unavailable. Try entering a city or ZIP code.");
  }
}

cityInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  requestController?.abort();
  requestNumber++;

  // A manually edited city is no longer the previously selected location.
  locationIdInput.value = "";
  hideSuggestions();

  const query = cityInput.value.trim();

  if (query.length < 2) return;

  const currentRequest = requestNumber;

  debounceTimer = setTimeout(() => {
    fetchLocations(query, currentRequest);
  }, 300);
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideSuggestions();
    return;
  }

  if (locations.length === 0 || suggestions.hidden) return;

  if (event.key === "ArrowDown") {
    event.preventDefault();
    setActiveOption((activeIndex + 1) % locations.length);
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    setActiveOption((activeIndex - 1 + locations.length) % locations.length);
  }

  if (event.key === "Enter" && activeIndex >= 0) {
    event.preventDefault();
    selectLocation(locations[activeIndex]);
  }
});

document.addEventListener("pointerdown", (event) => {
  if (!searchForm.contains(event.target)) {
    hideSuggestions();
  }
});

/* ==========================
   Lucide Icons
========================== */

if (window.lucide) {
  window.lucide.createIcons();
}
