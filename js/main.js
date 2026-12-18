import { getProducts } from "./api.js";

const statusEl = document.querySelector("#status");
const catalogEl = document.querySelector("#catalog");

async function start() {
  try {
    const data = await getProducts(30);
    const list = data.products || [];
    statusEl.textContent = `Загружено: ${list.length}`;
    catalogEl.innerHTML = list.map((item) => `<p>${item.title || "Без названия"} — ${item.price ?? 0}</p>`).join("");
  } catch (err) {
    statusEl.textContent = err.message;
  }
}

start();
