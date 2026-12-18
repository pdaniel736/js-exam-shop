import { getProducts, getProduct } from "./api.js"
import { cleanProduct } from "./data.js"
import { showCatalog, showDetail } from "./ui.js"

const statusEl = document.querySelector("#status")
const catalogEl = document.querySelector("#catalog")
const detailEl = document.querySelector("#detail")

async function openCard(id) {
  catalogEl.hidden = true;
  statusEl.textContent = "Загрузка карточки..."
  try {
    const raw = await getProduct(id);
    statusEl.textContent = ""
    showDetail(detailEl, raw ? cleanProduct(raw) : null);
  } catch (err) {
    statusEl.textContent = err.message
    showDetail(detailEl, null)
  }
}

catalogEl.addEventListener("click", (e) => {
  const card = e.target.closest(".card")
  if (card) openCard(card.dataset.id)
})

detailEl.addEventListener("click", (e) => {
  if (e.target.id === "back-btn") {
    detailEl.innerHTML = ""
    catalogEl.hidden = false
    statusEl.textContent = ""
  }
})

async function start() {
  statusEl.textContent = "Загрузка..."
  try {
    const data = await getProducts(30);
    const items = (data.products || []).map(cleanProduct)
    statusEl.textContent = `Показано: ${items.length}`
    showCatalog(catalogEl, items)
  } catch (err) {
    statusEl.textContent = err.message
  }
}

start()
