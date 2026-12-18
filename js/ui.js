function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function showCatalog(box, items) {
  if (!items.length) {
    box.innerHTML = "<p>Список пуст</p>";
    return
  }
  box.innerHTML = items
    .map((p) => `
      <div class="card" data-id="${esc(p.id)}">
        ${p.thumbnail ? `<img src="${esc(p.thumbnail)}" alt="${esc(p.title)}">` : ""}
        <h2>${esc(p.title)}</h2>
        <p>Цена: ${esc(p.price)}</p>
        <p>Рейтинг: ${esc(p.rating)}</p>
      </div>
    `)
    .join("")
}

export function showDetail(box, p) {
  if (!p) {
    box.innerHTML = `<button id="back-btn">Назад</button><p>Товар не найден</p>`;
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
  `
}
