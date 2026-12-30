// данные и логика каталога, без DOM
// поиск, категория и сортировка берутся из заданий 6 и 7
import { normalizeQuery, searchResources } from "../../logic/js/task06.js";
import { buildCatalog, filterByCategory, sortByTitle, formatLabel } from "../../logic/js/task07.js";

export { normalizeQuery, searchResources, filterByCategory, sortByTitle, formatLabel };

// все фильтры сразу: поиск, категория, сортировка
export function applyFilters(resources, filters) {
  return buildCatalog(resources, filters);
}

export function getCategories(resources) {
  const unique = new Set(resources.map((item) => item.category));
  return [...unique].sort((a, b) => a.localeCompare(b, "ru"));
}

// подпись под названием карточки
export function formatMeta({ category, duration, free }) {
  return `${category} · ${duration} мин · ${free ? "бесплатно" : "платно"}`;
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// проверка записи, которая пришла из localStorage
export function isValidResource(item) {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    item.title.trim() !== "" &&
    typeof item.category === "string" &&
    typeof item.free === "boolean" &&
    typeof item.duration === "number" &&
    typeof item.url === "string" &&
    isHttpUrl(item.url)
  );
}

export function makeId() {
  if (globalThis.crypto?.randomUUID) {
    return `user-${crypto.randomUUID()}`;
  }
  return `user-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

// проверка формы, возвращает ошибки по полям и очищенные значения
export function validateNewResource(input, existing) {
  const errors = {};

  const title = String(input.title ?? "").trim();
  if (title === "") {
    errors.title = "Введите название";
  }

  let category = String(input.category ?? "").trim();
  if (category === "") {
    errors.category = "Укажите категорию";
  } else {
    // "html" и "HTML" считаем одной категорией, берем написание из каталога
    const same = existing.find((item) => item.category.toLowerCase() === category.toLowerCase());
    if (same) category = same.category;
  }

  const url = String(input.url ?? "").trim();
  if (!isHttpUrl(url)) {
    errors.url = "Введите корректный адрес, например https://example.com";
  } else if (existing.some((item) => item.url.toLowerCase() === url.toLowerCase())) {
    errors.url = "Ресурс с таким адресом уже есть";
  }

  const duration = Number(input.duration);
  if (!Number.isInteger(duration) || duration < 1) {
    errors.duration = "Длительность должна быть целым числом больше 0";
  }

  const free = Boolean(input.free);

  return {
    ok: Object.keys(errors).length === 0,
    errors,
    value: { title, category, url, duration, free },
  };
}

export function createResource(value) {
  return { id: makeId(), ...value, favorite: false };
}

// возвращаем новый массив, старый не трогаем
export function toggleFavorite(resources, id) {
  return resources.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item));
}

export function removeResource(resources, id) {
  return resources.filter((item) => item.id !== id);
}
