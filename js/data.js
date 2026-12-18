const FAV_KEY = "shop_fav_ids";

export function cleanProduct(raw) {
  const p = raw || {};
  return {
    id: p.id ?? "",
    title: p.title || "Без названия",
    price: p.price ?? 0,
    rating: p.rating ?? 0,
    thumbnail: p.thumbnail || "",
    description: p.description || "Нет описания",
    brand: p.brand || "Не указан",
    category: p.category || "Без категории",
    stock: p.stock ?? 0
  };
}

export function cleanCategory(item) {
  if (typeof item === "string") return { slug: item, name: item };
  return { slug: item.slug || item.name || "", name: item.name || item.slug || "" };
}

export function readFavs() {
  try {
    const arr = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    return Array.isArray(arr) ? arr.map(Number).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function toggleFav(ids, id) {
  const num = Number(id);
  const next = ids.includes(num) ? ids.filter((x) => x !== num) : [...ids, num];
  localStorage.setItem(FAV_KEY, JSON.stringify(next));
  return next;
}
