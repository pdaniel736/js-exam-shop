function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function fillCategories(select, list) {
  select.innerHTML = `<option value="">Все категории</option>` + list
    .filter((c) => c.slug)
    .map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`)
    .join("");
}

export function showCatalog(box, items, favs, emptyText = "Ничего не найдено") {
  if (!items.length) {
    box.innerHTML = `<p>${esc(emptyText)}</p>`;
    return;
  }
  box.innerHTML = items
    .map((p) => {
      const saved = favs.includes(Number(p.id));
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
      `;
    })
    .join("");
}

export function showDetail(box, p, saved) {
  if (!p) {
    box.innerHTML = `<button id="back-btn">Назад</button><p>Товар не найден</p>`;
    return;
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
  `;
}
