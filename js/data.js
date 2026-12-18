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
  }
}
