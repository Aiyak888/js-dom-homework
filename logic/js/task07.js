// задание 7: логика каталога без DOM
// порядок: 1) поиск, 2) категория, 3) сортировка, 4) подпись для вывода
import { searchResources } from "./task06.js";

export function filterByCategory(resources, category) {
  if (!category || category === "all") {
    return [...resources];
  }
  return resources.filter((item) => item.category === category);
}

// sort меняет массив, поэтому сначала делаем копию
export function sortByTitle(resources, direction = "asc") {
  const sorted = [...resources].sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return direction === "desc" ? sorted.reverse() : sorted;
}

export function formatLabel({ title, category, duration, free }) {
  return `${title} (${category}, ${duration} мин, ${free ? "бесплатно" : "платно"})`;
}

export function buildCatalog(resources, { query = "", category = "all", sort = "asc" } = {}) {
  const found = searchResources(resources, query);
  const inCategory = filterByCategory(found, category);
  return sortByTitle(inCategory, sort);
}
