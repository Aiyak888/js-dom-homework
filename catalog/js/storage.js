// работа с localStorage и sessionStorage
// у всех ключей общий префикс, чтобы чистить только свои данные
import { isValidResource } from "./model.js";

const APP_PREFIX = "catalog:";
const RESOURCES_KEY = `${APP_PREFIX}resources`; // localStorage, живет всегда
const FILTERS_KEY = `${APP_PREFIX}filters`; // sessionStorage, живет пока открыта вкладка

export const DEFAULT_FILTERS = { query: "", category: "all", sort: "asc" };

// status: ok, empty (ключа еще нет), broken (битый JSON), unavailable (хранилище недоступно)
export function loadResources(defaults) {
  let raw;
  try {
    raw = localStorage.getItem(RESOURCES_KEY);
  } catch {
    return { resources: defaults, status: "unavailable" };
  }

  // null значит, что ничего не сохраняли. Пустой массив "[]" это уже сохраненный выбор
  if (raw === null) {
    return { resources: defaults, status: "empty" };
  }

  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      throw new Error("ожидали массив");
    }
    return { resources: data.filter(isValidResource), status: "ok" };
  } catch {
    try {
      localStorage.removeItem(RESOURCES_KEY);
    } catch {
      // если не получилось удалить, не страшно
    }
    return { resources: defaults, status: "broken" };
  }
}

export function saveResources(resources) {
  try {
    localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources));
    return true;
  } catch {
    return false;
  }
}

export function loadFilters() {
  try {
    const raw = sessionStorage.getItem(FILTERS_KEY);
    if (raw === null) return { ...DEFAULT_FILTERS };
    const data = JSON.parse(raw);
    return {
      query: typeof data.query === "string" ? data.query : DEFAULT_FILTERS.query,
      category: typeof data.category === "string" ? data.category : DEFAULT_FILTERS.category,
      sort: data.sort === "desc" ? "desc" : "asc",
    };
  } catch {
    return { ...DEFAULT_FILTERS };
  }
}

export function saveFilters(filters) {
  try {
    sessionStorage.setItem(FILTERS_KEY, JSON.stringify(filters));
  } catch {
    // без sessionStorage фильтр просто не запомнится
  }
}

// удаляем только ключи с нашим префиксом, а не storage.clear()
function removeByPrefix(storage) {
  const keys = [];
  // сначала собираем ключи, потому что при удалении индексы сдвигаются
  for (let i = 0; i < storage.length; i++) {
    keys.push(storage.key(i));
  }
  for (const key of keys) {
    if (key.startsWith(APP_PREFIX)) storage.removeItem(key);
  }
}

export function clearAppData() {
  try {
    removeByPrefix(localStorage);
    removeByPrefix(sessionStorage);
    return true;
  } catch {
    return false;
  }
}
