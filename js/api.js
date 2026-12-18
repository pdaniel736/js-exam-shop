const API = "https://dummyjson.com";

export async function getProducts(limit = 30) {
  const res = await fetch(`${API}/products?limit=${limit}`);
  if (!res.ok) throw new Error("Не удалось загрузить товары");
  return res.json();
}
