function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

export function fillCategories(select, list) {
  select.innerHTML = `<option value="">Все категории</option>` + list
    .filter((c) => c.slug)
    .map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`)
    .join("")
}

export function showAuth(box, user) {
  if (!user) {
    box.innerHTML = `<button type="button" id="open-login">Войти</button>`
    return
  }
  const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.username
  box.innerHTML = `
    ${user.image ? `<img src="${esc(user.image)}" alt="${esc(name)}" class="ava">` : ""}
    <span>${esc(name)}</span>
    <button type="button" id="logout">Выйти</button>
  `
}

export function showCatalog(box, items, favs, emptyText = "Ничего не найдено") {
  if (!items.length) {
    box.innerHTML = `<p>${esc(emptyText)}</p>`
    return
  }
  box.innerHTML = items
    .map((p) => {
      const saved = favs.includes(Number(p.id))
      return `
        <div class="card" data-id="${esc(p.id)}">
          ${p.thumbnail ? `<img src="${esc(p.thumbnail)}" alt="${esc(p.title)}">` : ""}
          <h2>${esc(p.title)}</h2>
          <p>Цена: ${esc(p.price)}</p>
          <p>Рейтинг: ${esc(p.rating)}</p>
          <button type="button" class="fav-btn" data-fav="${esc(p.id)}">
            ${saved ? "В избранном" : "В избранное"}
          </button>
        </div>
      `
    })
    .join("")
}

export function showDetail(box, p, saved) {
  if (!p) {
    box.innerHTML = `<button id="back-btn">Назад</button><p>Товар не найден</p>`
    return
  }
  box.innerHTML = `
    <button id="back-btn">Назад</button>
    ${p.thumbnail ? `<img src="${esc(p.thumbnail)}" alt="${esc(p.title)}">` : ""}
    <h2>${esc(p.title)}</h2>
    <p>Цена: ${esc(p.price)}</p>
    <p>Рейтинг: ${esc(p.rating)}</p>
    <p>Описание: ${esc(p.description)}</p>
    <p>Бренд: ${esc(p.brand)}</p>
    <p>Категория: ${esc(p.category)}</p>
    <p>Остаток: ${esc(p.stock)}</p>
    <button type="button" class="fav-btn" data-fav="${esc(p.id)}">
      ${saved ? "Убрать из избранного" : "В избранное"}
    </button>
  `
}

export function showLoginForm(box, msg = "", err = "") {
  box.innerHTML = `
    <form id="login-form" class="box" novalidate>
      <h2>Вход</h2>
      ${msg ? `<p>${esc(msg)}</p>` : ""}
      <label>Логин <input name="username" value="emilys"></label>
      <label>Пароль <input type="password" name="password" value="emilyspass"></label>
      <p class="err">${esc(err)}</p>
      <button type="submit" id="login-submit">Войти</button>
    </form>
  `
}

export function showCreateForm(box, categories, errs = {}) {
  const opts = categories
    .filter((c) => c.slug)
    .map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`)
    .join("")
  box.innerHTML = `
    <form id="create-form" class="box" novalidate>
      <h2>Новый товар</h2>
      <label>Название <input name="title"></label>
      <p class="err">${esc(errs.title || "")}</p>
      <label>Цена <input type="number" name="price" step="0.01"></label>
      <p class="err">${esc(errs.price || "")}</p>
      <label>Категория <select name="category">${opts}</select></label>
      <label>Описание <textarea name="description" rows="4"></textarea></label>
      <p class="err">${esc(errs.description || "")}</p>
      <p class="err">${esc(errs.form || "")}</p>
      <button type="submit" id="create-submit">Создать</button>
    </form>
  `
}
