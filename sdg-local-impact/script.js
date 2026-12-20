/* =========================================================
   SafaPaani – script.js
   Plain JavaScript (ES6+). No frameworks, no libraries.
   Flow: load data.json -> keep it in `state` -> every change
   (search, filter, sort, favourite) calls render().
   ========================================================= */

/* ---------- 1. Constants and state ---------- */

const STORAGE_KEYS = {
  favourites: "safapaani-favourites",
  added: "safapaani-added",
  theme: "safapaani-theme",
};

// One object holds everything the page needs to know right now.
const state = {
  records: [],          // data.json records + records added through the form
  search: "",
  type: "all",
  sort: "none",
  favOnly: false,
  favourites: [],       // array of record ids
};

// All the DOM elements we use, looked up once.
const els = {
  cards: document.querySelector("#cards"),
  status: document.querySelector("#status"),
  summary: document.querySelector("#summary"),
  chart: document.querySelector("#chart"),
  search: document.querySelector("#search"),
  typeFilter: document.querySelector("#typeFilter"),
  sortBy: document.querySelector("#sortBy"),
  favOnly: document.querySelector("#favOnly"),
  shareBtn: document.querySelector("#shareBtn"),
  shareLabel: document.querySelector("#shareLabel"),
  areaNote: document.querySelector("#areaNote"),
  sampleBanner: document.querySelector("#sampleBanner"),
  sampleText: document.querySelector("#sampleText"),
  form: document.querySelector("#reportForm"),
  formMessage: document.querySelector("#formMessage"),
  themeToggle: document.querySelector("#themeToggle"),
};

/* ---------- 2. localStorage helpers ---------- */

const loadFromStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback; // storage blocked or broken JSON: just start fresh
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Could not save to localStorage", error);
  }
};

/* ---------- 3. Small helpers ---------- */

// Stops a user typing HTML (e.g. <script>) into the form and breaking the page.
const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]);

// Draws one icon from the SVG sprite in images/icons.svg (Lucide icons).
// aria-hidden: the icon is decoration, the text next to it carries the meaning.
const icon = (name, extraClass = "") =>
  `<svg class="icon ${extraClass}" aria-hidden="true" focusable="false"><use href="images/icons.svg#${name}"></use></svg>`;

// Which icon to show for each type of water source.
const TYPE_ICONS = {
  "Jar refill": "glass-water",
  "Tanker": "truck",
  "Filter station": "funnel",
  "Stone spout": "droplets",
};
const typeIcon = (type) => icon(TYPE_ICONS[type] || "droplet");

const formatPrice = (price) => (price === 0 ? "Free" : `Rs ${price}`);

const yesNo = (value, yesText, noText) =>
  `<span class="tag ${value ? "yes" : "no"}">${icon(value ? "check" : "x")}${value ? yesText : noText}</span>`;

const isFavourite = (id) => state.favourites.includes(id);

/* ---------- 4. Load the data with fetch() ---------- */

const loadData = async () => {
  const response = await fetch("data.json");
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
};

/* ---------- 5. Filter, search and sort ---------- */

const matchesSearch = ({ name, tole, type }, text) =>
  `${name} ${tole} ${type}`.toLowerCase().includes(text.toLowerCase());

const matchesType = (record, type) => type === "all" || record.type === type;

const sortByPrice = (list, order) => {
  if (order === "none") return list;
  const copy = [...list]; // never sort the original array in place
  return copy.sort((a, b) =>
    order === "asc" ? a.pricePer20L - b.pricePer20L : b.pricePer20L - a.pricePer20L
  );
};

// The heart of the page: search AND type AND favourites, then sort.
const getVisibleRecords = () => {
  const { records, search, type, sort, favOnly } = state;
  const filtered = records
    .filter((record) => matchesSearch(record, search.trim()))
    .filter((record) => matchesType(record, type))
    .filter((record) => !favOnly || isFavourite(record.id));
  return sortByPrice(filtered, sort);
};

/* ---------- 6. Render: cards ---------- */

const cardTemplate = (record) => {
  const { id, name, ward, tole, type, pricePer20L, certified, delivery, openHours, openSaturday, lastChecked, isUserAdded } = record;
  const saved = isFavourite(id);
  return `
    <article class="card ${isUserAdded ? "is-user" : ""}" data-id="${id}">
      <div class="card-head">
        <div>
          <span class="card-type">${typeIcon(type)}${escapeHTML(type)}</span>
          <h3>${escapeHTML(name)}</h3>
        </div>
        <button class="fav-btn" type="button" data-action="favourite"
          aria-pressed="${saved}" aria-label="${saved ? "Remove" : "Save"} ${escapeHTML(name)}">
          ${icon("heart")}
        </button>
      </div>
      <p class="card-price">${formatPrice(pricePer20L)} <small>per 20 L</small></p>
      <dl>
        <dt>${icon("map-pin")}Where</dt><dd>${escapeHTML(tole)}, Ward ${ward}</dd>
        <dt>${icon("clock")}Hours</dt><dd>${escapeHTML(openHours || "Not known")}</dd>
        <dt>${icon("calendar-check")}Checked</dt><dd>${isUserAdded ? "Added by you" : escapeHTML(lastChecked)}</dd>
      </dl>
      <div class="tags">
        ${yesNo(certified, "Certified", "No certificate")}
        ${yesNo(delivery, "Delivers", "No delivery")}
        ${yesNo(openSaturday, "Open Saturday", "Closed Saturday")}
      </div>
    </article>`;
};

const renderCards = (list) => {
  if (list.length === 0) {
    els.cards.innerHTML = `
      <p class="empty">${icon("search-x", "icon-lg")}No water source matches your search.<br>
      Try a different word, choose “All types”, or untick “Saved only”.</p>`;
    return;
  }
  els.cards.innerHTML = list.map(cardTemplate).join("");
};

/* ---------- 7. Render: summary panel (uses reduce) ---------- */

const calculateSummary = (list) =>
  list.reduce(
    (totals, { pricePer20L, certified, delivery, name }) => ({
      count: totals.count + 1,
      priceSum: totals.priceSum + pricePer20L,
      certified: totals.certified + (certified ? 1 : 0),
      delivery: totals.delivery + (delivery ? 1 : 0),
      cheapest:
        totals.cheapest === null || pricePer20L < totals.cheapest.price
          ? { name, price: pricePer20L }
          : totals.cheapest,
    }),
    { count: 0, priceSum: 0, certified: 0, delivery: 0, cheapest: null }
  );

const summaryItem = (iconName, value, label) =>
  `<div class="summary-item">${icon(iconName, "summary-icon")}<span class="summary-value">${value}</span><span class="summary-label">${label}</span></div>`;

const renderSummary = (list) => {
  const { count, priceSum, certified, delivery, cheapest } = calculateSummary(list);
  const average = count ? Math.round(priceSum / count) : 0;
  els.summary.innerHTML = [
    summaryItem("store", `${count} of ${state.records.length}`, "places shown"),
    summaryItem("wallet", count ? `Rs ${average}` : "–", "average per 20 L"),
    summaryItem("shield-check", `${certified} of ${count}`, "have a quality certificate"),
    summaryItem("truck", `${delivery} of ${count}`, "deliver to your door"),
  ].join("");
  els.status.textContent = cheapest
    ? `Cheapest here: ${cheapest.name} (${formatPrice(cheapest.price)} for 20 L).`
    : "";
  els.status.classList.remove("is-error");
};

/* ---------- 8. Render: CSS bar chart (stretch goal) ---------- */

const renderChart = (list) => {
  const maxPrice = Math.max(1, ...list.map((record) => record.pricePer20L));
  els.chart.innerHTML = list
    .map(({ name, pricePer20L }) => {
      const width = Math.max(4, (pricePer20L / maxPrice) * 100);
      return `
        <div class="bar-row">
          <span class="bar-label" title="${escapeHTML(name)}">${escapeHTML(name)}</span>
          <div class="bar-track"><div class="bar" style="width:${width}%">${pricePer20L}</div></div>
        </div>`;
    })
    .join("");
  els.chart.setAttribute("aria-label", `Bar chart of price per 20 litres for ${list.length} places`);
};

/* ---------- 9. The one function that redraws everything ---------- */

const render = () => {
  const visible = getVisibleRecords();
  renderCards(visible);
  renderSummary(visible);
  renderChart(visible);
  updateUrl();
};

/* ---------- 10. Favourites (event delegation) ---------- */

const toggleFavourite = (id) => {
  state.favourites = isFavourite(id)
    ? state.favourites.filter((favId) => favId !== id)
    : [...state.favourites, id];
  saveToStorage(STORAGE_KEYS.favourites, state.favourites);
  render();
};

// ONE listener on the container handles clicks on every card, even new ones.
const handleCardClick = (event) => {
  const button = event.target.closest("[data-action='favourite']");
  if (!button) return;
  const card = button.closest(".card");
  toggleFavourite(Number(card.dataset.id));
};

/* ---------- 11. Controls ---------- */

const fillTypeOptions = () => {
  const types = [...new Set(state.records.map((record) => record.type))].sort();
  const options = types.map((type) => `<option value="${escapeHTML(type)}">${escapeHTML(type)}</option>`);
  els.typeFilter.innerHTML = `<option value="all">All types</option>${options.join("")}`;
  els.typeFilter.value = types.includes(state.type) ? state.type : "all";
  state.type = els.typeFilter.value;
};

const bindControls = () => {
  els.search.addEventListener("input", (event) => {
    state.search = event.target.value;
    render();
  });
  els.typeFilter.addEventListener("change", (event) => {
    state.type = event.target.value;
    render();
  });
  els.sortBy.addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
  });
  els.favOnly.addEventListener("change", (event) => {
    state.favOnly = event.target.checked;
    render();
  });
  els.cards.addEventListener("click", handleCardClick);
  els.shareBtn.addEventListener("click", copyShareLink);
};

/* ---------- 12. Share a filtered view through the URL (stretch goal) ---------- */

const readUrlParams = () => {
  const params = new URLSearchParams(window.location.search);
  state.search = params.get("q") || "";
  state.type = params.get("type") || "all";
  state.sort = ["asc", "desc"].includes(params.get("sort")) ? params.get("sort") : "none";
  els.search.value = state.search;
  els.sortBy.value = state.sort;
};

const updateUrl = () => {
  const params = new URLSearchParams();
  if (state.search) params.set("q", state.search);
  if (state.type !== "all") params.set("type", state.type);
  if (state.sort !== "none") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
};

const copyShareLink = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    els.shareLabel.textContent = "Link copied";
  } catch (error) {
    els.shareLabel.textContent = "Copy the address bar";
  }
  setTimeout(() => { els.shareLabel.textContent = "Copy link to this view"; }, 2000);
};

/* ---------- 13. "Report a new place" form ---------- */

const getFormValues = (form) => {
  const data = new FormData(form);
  return {
    name: data.get("name").trim(),
    tole: data.get("tole").trim(),
    ward: data.get("ward"),
    type: data.get("type"),
    pricePer20L: data.get("pricePer20L"),
    openHours: data.get("openHours").trim(),
    certified: data.has("certified"),
    delivery: data.has("delivery"),
    openSaturday: data.has("openSaturday"),
  };
};

// Returns an object like { name: "error text" }. Empty object = valid.
const validateForm = ({ name, tole, ward, type, pricePer20L }) => {
  const errors = {};
  const wardNumber = Number(ward);
  const price = Number(pricePer20L);

  if (name.length < 3) errors.name = "Please enter a name of at least 3 letters.";
  else if (state.records.some((r) => r.name.toLowerCase() === name.toLowerCase()))
    errors.name = "This place is already on the list.";
  if (!tole) errors.tole = "Please enter the tole or area.";
  if (!ward || !Number.isInteger(wardNumber) || wardNumber < 1 || wardNumber > 32)
    errors.ward = "Ward must be a whole number from 1 to 32.";
  if (!type) errors.type = "Please choose a type.";
  if (pricePer20L === "" || Number.isNaN(price) || price < 0 || price > 500)
    errors.pricePer20L = "Price must be a number from 0 to 500.";
  return errors;
};

// Maps each form field name to its input id.
const FIELD_IDS = { name: "fName", tole: "fTole", ward: "fWard", type: "fType", pricePer20L: "fPrice" };

const showErrors = (errors) => {
  Object.entries(FIELD_IDS).forEach(([field, inputId]) => {
    const input = document.getElementById(inputId);
    const message = errors[field] || "";
    document.getElementById(`${inputId}-error`).textContent = message;
    input.classList.toggle("is-invalid", Boolean(message));
    input.setAttribute("aria-invalid", Boolean(message));
  });
  const firstBad = Object.keys(errors)[0];
  if (firstBad) document.getElementById(FIELD_IDS[firstBad]).focus();
};

const buildRecord = (values) => ({
  ...values,
  id: Date.now(),
  ward: Number(values.ward),
  pricePer20L: Number(values.pricePer20L),
  lastChecked: new Date().toISOString().slice(0, 10),
  isUserAdded: true,
});

const handleFormSubmit = (event) => {
  event.preventDefault();
  const values = getFormValues(event.target);
  const errors = validateForm(values);
  showErrors(errors);
  if (Object.keys(errors).length > 0) {
    els.formMessage.textContent = "";
    return;
  }
  const newRecord = buildRecord(values);
  state.records = [...state.records, newRecord];
  const added = loadFromStorage(STORAGE_KEYS.added, []);
  saveToStorage(STORAGE_KEYS.added, [...added, newRecord]);
  event.target.reset();
  els.formMessage.innerHTML = `${icon("circle-check")}“${escapeHTML(newRecord.name)}” was added to the list.`;
  fillTypeOptions();
  render();
};

/* ---------- 14. Dark mode (stretch goal) ---------- */

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  els.themeToggle.setAttribute("aria-pressed", isDark);
  // The button's name stays "Dark mode"; aria-pressed tells screen readers if it is on.
  els.themeToggle.innerHTML = isDark
    ? `${icon("sun")}<span class="btn-label">Light mode</span>`
    : `${icon("moon")}<span class="btn-label">Dark mode</span>`;
};

const toggleTheme = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(STORAGE_KEYS.theme, next); } catch (error) { /* ignore */ }
};

/* ---------- 15. Start the app ---------- */

const showLoadError = () => {
  els.cards.innerHTML = `
    <p class="empty">${icon("wifi-off", "icon-lg")}Sorry, the water data could not be loaded.<br>
    Check your internet connection and refresh the page.</p>`;
  els.status.textContent = "Data failed to load.";
  els.status.classList.add("is-error");
};

const showMeta = ({ area, isSample, note }) => {
  els.areaNote.textContent = `Area covered: ${area}`;
  if (isSample) {
    els.sampleBanner.hidden = false;
    els.sampleText.textContent = note;
  }
};

const init = async () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  els.themeToggle.addEventListener("click", toggleTheme);
  els.form.addEventListener("submit", handleFormSubmit);
  state.favourites = loadFromStorage(STORAGE_KEYS.favourites, []);
  readUrlParams();
  bindControls();
  els.status.textContent = "Loading water data…";

  try {
    const { meta, records } = await loadData();
    const added = loadFromStorage(STORAGE_KEYS.added, []);
    state.records = [...records, ...added];
    showMeta(meta);
    fillTypeOptions();
    render();
  } catch (error) {
    console.error("data.json failed to load:", error);
    showLoadError();
  }
};

init();
