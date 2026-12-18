import {
  getProducts,
  getProduct,
  searchProducts,
  getCategories,
  getByCategory,
  login,
  getMe,
  addProduct
} from "./api.js"
import {
  cleanProduct,
  cleanCategory,
  readFavs,
  toggleFav,
  getToken,
  setToken,
  checkNewProduct
} from "./data.js"
import {
  fillCategories,
  showAuth,
  showCatalog,
  showDetail,
  showLoginForm,
  showCreateForm
} from "./ui.js"

const statusEl = document.querySelector("#status")
const catalogEl = document.querySelector("#catalog")
const detailEl = document.querySelector("#detail")
const panelEl = document.querySelector("#panel")
const filtersEl = document.querySelector("#filters")
const authEl = document.querySelector("#auth")
const searchEl = document.querySelector("#search")
const categoryEl = document.querySelector("#category")
const btnCatalog = document.querySelector("#btn-catalog")
const btnFavs = document.querySelector("#btn-favs")
const btnCreate = document.querySelector("#btn-create")

let categories = []
let allProducts = []
let viewProducts = []
let favs = readFavs()
let user = null
let mode = "catalog"
let currentId = null
let timer = null

function updateFavBtn() {
  btnFavs.textContent = `Избранное (${favs.length})`
}

function renderCatalogMode() {
  mode = "catalog"
  currentId = null
  detailEl.innerHTML = ""
  panelEl.innerHTML = ""
  filtersEl.hidden = false
  catalogEl.hidden = false
  statusEl.textContent = `Показано: ${viewProducts.length}`
  showCatalog(catalogEl, viewProducts, favs)
}

function openLogin(msg = "") {
  mode = "login"
  detailEl.innerHTML = ""
  filtersEl.hidden = true
  catalogEl.hidden = true
  statusEl.textContent = ""
  showLoginForm(panelEl, msg, "")
}

function openCreate() {
  if (!user) {
    openLogin("Войдите, чтобы создать товар")
    return
  }
  mode = "create"
  detailEl.innerHTML = ""
  filtersEl.hidden = true
  catalogEl.hidden = true
  statusEl.textContent = ""
  showCreateForm(panelEl, categories, {})
}

async function runFilters() {
  const q = searchEl.value.trim()
  const cat = categoryEl.value
  statusEl.textContent = "Загрузка..."
  try {
    let bySearch = allProducts
    let byCat = []
    if (q) bySearch = ((await searchProducts(q)).products || []).map(cleanProduct)
    if (cat) byCat = ((await getByCategory(cat)).products || []).map(cleanProduct)

    if (q && cat) {
      const ids = new Set(byCat.map((p) => p.id))
      viewProducts = bySearch.filter((p) => ids.has(p.id))
    } else if (q) {
      viewProducts = bySearch
    } else if (cat) {
      viewProducts = byCat
    } else {
      viewProducts = allProducts
    }
    renderCatalogMode()
  } catch (err) {
    statusEl.textContent = err.message
  }
}

async function openFavs() {
  mode = "favs"
  currentId = null
  detailEl.innerHTML = ""
  panelEl.innerHTML = ""
  filtersEl.hidden = true
  catalogEl.hidden = false
  if (!favs.length) {
    statusEl.textContent = "Показано: 0"
    showCatalog(catalogEl, [], favs, "В избранном пусто")
    return
  }
  statusEl.textContent = "Загрузка избранного..."
  const loaded = await Promise.all(favs.map((id) => getProduct(id)))
  const items = loaded.filter(Boolean).map(cleanProduct)
  statusEl.textContent = `Показано: ${items.length}`
  showCatalog(catalogEl, items, favs, "В избранном пусто")
}

async function openCard(id) {
  mode = "detail"
  currentId = Number(id)
  panelEl.innerHTML = ""
  filtersEl.hidden = true
  catalogEl.hidden = true
  statusEl.textContent = "Загрузка карточки..."
  try {
    const raw = await getProduct(id)
    statusEl.textContent = ""
    const p = raw ? cleanProduct(raw) : null
    showDetail(detailEl, p, p ? favs.includes(Number(p.id)) : false)
  } catch (err) {
    statusEl.textContent = err.message
    showDetail(detailEl, null, false)
  }
}

function onFavClick(id) {
  favs = toggleFav(favs, id)
  updateFavBtn()
  if (mode === "favs") openFavs()
  else if (mode === "detail" && currentId === Number(id)) openCard(id)
  else showCatalog(catalogEl, viewProducts, favs)
}

searchEl.addEventListener("input", () => {
  clearTimeout(timer)
  timer = setTimeout(runFilters, 400)
})
categoryEl.addEventListener("change", runFilters)
btnCatalog.addEventListener("click", renderCatalogMode)
btnFavs.addEventListener("click", openFavs)
btnCreate.addEventListener("click", openCreate)

authEl.addEventListener("click", (e) => {
  if (e.target.id === "open-login") openLogin()
  if (e.target.id === "logout") {
    setToken("")
    user = null
    showAuth(authEl, null)
    if (mode === "create") openLogin("Вы вышли из аккаунта")
  }
})

panelEl.addEventListener("submit", async (e) => {
  e.preventDefault()
  const form = e.target

  if (form.id === "login-form") {
    const btn = form.querySelector("#login-submit")
    btn.disabled = true
    try {
      const authData = await login(form.elements.username.value.trim(), form.elements.password.value)
      const token = authData.accessToken || authData.token || ""
      setToken(token)
      user = await getMe(token)
      showAuth(authEl, user)
      renderCatalogMode()
    } catch (err) {
      showLoginForm(panelEl, "", err.message)
    }
    return
  }

  if (form.id === "create-form") {
    if (!user) return openLogin("Войдите, чтобы создать товар")
    const values = {
      title: form.elements.title.value.trim(),
      price: Number(form.elements.price.value),
      category: form.elements.category.value,
      description: form.elements.description.value.trim()
    }
    const errs = checkNewProduct(values)
    if (Object.keys(errs).length) {
      showCreateForm(panelEl, categories, errs)
      panelEl.elements.title.value = form.elements.title.value
      panelEl.elements.price.value = form.elements.price.value
      panelEl.elements.category.value = values.category
      panelEl.elements.description.value = form.elements.description.value
      return
    }
    const btn = form.querySelector("#create-submit")
    btn.disabled = true
    try {
      const created = await addProduct(values)
      const item = cleanProduct({ ...created, ...values, id: created.id ?? Date.now() })
      allProducts.unshift(item)
      viewProducts.unshift(item)
      renderCatalogMode()
    } catch (err) {
      showCreateForm(panelEl, categories, { form: err.message })
    }
  }
})

catalogEl.addEventListener("click", (e) => {
  const favBtn = e.target.closest(".fav-btn")
  if (favBtn) {
    e.stopPropagation()
    onFavClick(favBtn.dataset.fav)
    return
  }
  const card = e.target.closest(".card")
  if (card) openCard(card.dataset.id)
})

detailEl.addEventListener("click", (e) => {
  if (e.target.id === "back-btn") renderCatalogMode()
  const favBtn = e.target.closest(".fav-btn")
  if (favBtn) onFavClick(favBtn.dataset.fav)
})

async function start() {
  updateFavBtn()
  const token = getToken()
  if (token) {
    try {
      user = await getMe(token)
    } catch {
      setToken("")
    }
  }
  showAuth(authEl, user)

  statusEl.textContent = "Загрузка..."
  try {
    const [prodData, catData] = await Promise.all([getProducts(30), getCategories()])
    allProducts = (prodData.products || []).map(cleanProduct)
    viewProducts = allProducts
    categories = (catData || []).map(cleanCategory)
    fillCategories(categoryEl, categories)
    statusEl.textContent = `Показано: ${viewProducts.length}`
    showCatalog(catalogEl, viewProducts, favs)
  } catch (err) {
    statusEl.textContent = err.message
  }
}

start()
