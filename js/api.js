const API = "https://dummyjson.com";

export async function getProducts(limit = 30) {
  const res = await fetch(`${API}/products?limit=${limit}`);
  if (!res.ok) throw new Error("Не удалось загрузить товары");
  return res.json();
}

export async function getProduct(id) {
  const res = await fetch(`${API}/products/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Не удалось загрузить товар");
  return res.json();
}
