import { getProducts, getProduct, searchProducts, getCategories, getByCategory } from "./api.js";
import { cleanProduct, cleanCategory, readFavs, toggleFav } from "./data.js";
import { fillCategories, showCatalog, showDetail } from "./ui.js";

const statusEl = document.querySelector("#status");
const catalogEl = document.querySelector("#catalog");
const detailEl = document.querySelector("#detail");
const filtersEl = document.querySelector("#filters");
const searchEl = document.querySelector("#search");
const categoryEl = document.querySelector("#category");
const btnCatalog = document.querySelector("#btn-catalog");
const btnFavs = document.querySelector("#btn-favs");

let allProducts = [];
let viewProducts = [];
let favs = readFavs();
let mode = "catalog";
let currentId = null;
let timer = null;

function updateFavBtn() {
  btnFavs.textContent = `Избранное (${favs.length})`;
}

function renderCatalogMode() {
  mode = "catalog";
  currentId = null;
  detailEl.innerHTML = "";
  filtersEl.hidden = false;
  catalogEl.hidden = false;
  statusEl.textContent = `Показано: ${viewProducts.length}`;
  showCatalog(catalogEl, viewProducts, favs);
}

async function runFilters() {
  const q = searchEl.value.trim();
  const cat = categoryEl.value;
  statusEl.textContent = "Загрузка...";
  try {
    let bySearch = allProducts;
    let byCat = [];
    if (q) bySearch = ((await searchProducts(q)).products || []).map(cleanProduct);
    if (cat) byCat = ((await getByCategory(cat)).products || []).map(cleanProduct);

    if (q && cat) {
      const ids = new Set(byCat.map((p) => p.id));
      viewProducts = bySearch.filter((p) => ids.has(p.id));
    } else if (q) {
      viewProducts = bySearch;
    } else if (cat) {
      viewProducts = byCat;
    } else {
      viewProducts = allProducts;
    }
    renderCatalogMode();
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

async function openFavs() {
  mode = "favs";
  currentId = null;
  detailEl.innerHTML = "";
  filtersEl.hidden = true;
  catalogEl.hidden = false;
  if (!favs.length) {
    statusEl.textContent = "Показано: 0";
    showCatalog(catalogEl, [], favs, "В избранном пусто");
    return;
  }
  statusEl.textContent = "Загрузка избранного...";
  const loaded = await Promise.all(favs.map((id) => getProduct(id)));
  const items = loaded.filter(Boolean).map(cleanProduct);
  statusEl.textContent = `Показано: ${items.length}`;
  showCatalog(catalogEl, items, favs, "В избранном пусто");
}

async function openCard(id) {
  mode = "detail";
  currentId = Number(id);
  filtersEl.hidden = true;
  catalogEl.hidden = true;
  statusEl.textContent = "Загрузка карточки...";
  try {
    const raw = await getProduct(id);
    statusEl.textContent = "";
    const p = raw ? cleanProduct(raw) : null;
    showDetail(detailEl, p, p ? favs.includes(Number(p.id)) : false);
  } catch (err) {
    statusEl.textContent = err.message;
    showDetail(detailEl, null, false);
  }
}

function onFavClick(id) {
  favs = toggleFav(favs, id);
  updateFavBtn();
  if (mode === "favs") openFavs();
  else if (mode === "detail" && currentId === Number(id)) openCard(id);
  else showCatalog(catalogEl, viewProducts, favs);
}

searchEl.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(runFilters, 400);
});
categoryEl.addEventListener("change", runFilters);
btnCatalog.addEventListener("click", renderCatalogMode);
btnFavs.addEventListener("click", openFavs);

catalogEl.addEventListener("click", (e) => {
  const favBtn = e.target.closest(".fav-btn");
  if (favBtn) {
    e.stopPropagation();
    onFavClick(favBtn.dataset.fav);
    return;
  }
  const card = e.target.closest(".card");
  if (card) openCard(card.dataset.id);
});

detailEl.addEventListener("click", (e) => {
  if (e.target.id === "back-btn") renderCatalogMode();
  const favBtn = e.target.closest(".fav-btn");
  if (favBtn) onFavClick(favBtn.dataset.fav);
});

async function start() {
  updateFavBtn();
  statusEl.textContent = "Загрузка...";
  try {
    const [prodData, catData] = await Promise.all([getProducts(30), getCategories()]);
    allProducts = (prodData.products || []).map(cleanProduct);
    viewProducts = allProducts;
    fillCategories(categoryEl, (catData || []).map(cleanCategory));
    statusEl.textContent = `Показано: ${viewProducts.length}`;
    showCatalog(catalogEl, viewProducts, favs);
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

start();
