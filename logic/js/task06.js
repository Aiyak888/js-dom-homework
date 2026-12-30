// задание 6: поиск по ресурсам

// убираем пробелы по краям и приводим к нижнему регистру
export function normalizeQuery(query) {
  return String(query ?? "").trim().toLowerCase();
}

export function searchResources(resources, query) {
  const normalized = normalizeQuery(query);

  // пустой запрос: показываем все (копия, чтобы не отдавать исходный массив)
  if (normalized === "") {
    return [...resources];
  }

  // ищем в названии и в категории, сами названия не трогаем
  return resources.filter(
    ({ title, category }) =>
      title.toLowerCase().includes(normalized) ||
      category.toLowerCase().includes(normalized),
  );
}
