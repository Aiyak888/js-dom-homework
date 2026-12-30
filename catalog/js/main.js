// события и состояние страницы
import { resources as initialData } from "../../shared/resources.js";
import {
  applyFilters,
  getCategories,
  validateNewResource,
  createResource,
  toggleFavorite,
  removeResource,
} from "./model.js";
import {
  loadResources,
  saveResources,
  loadFilters,
  saveFilters,
  clearAppData,
  DEFAULT_FILTERS,
} from "./storage.js";
import { renderResources, renderCategoryOptions, renderDatalist } from "./view.js";

const els = {
  list: document.querySelector("#list"),
  search: document.querySelector("#search"),
  category: document.querySelector("#category"),
  sort: document.querySelector("#sort"),
  counter: document.querySelector("#counter"),
  notice: document.querySelector("#notice"),
  clickInfo: document.querySelector("#click-info"),
  form: document.querySelector("#add-form"),
  datalist: document.querySelector("#category-list"),
  reset: document.querySelector("#reset"),
};

const defaults = () => initialData.map((item) => ({ ...item, favorite: false }));

const state = {
  resources: [],
  filters: loadFilters(),
};

function showNotice(text, isError = false) {
  els.notice.hidden = text === "";
  els.notice.textContent = text;
  els.notice.classList.toggle("notice--error", isError);
}

function renderList() {
  const visible = applyFilters(state.resources, state.filters);
  const emptyText =
    state.resources.length === 0
      ? "Каталог пуст. Добавьте первый ресурс в форме ниже."
      : "По этим фильтрам ничего не найдено. Измените запрос или категорию.";

  renderResources(visible, els.list, emptyText);
  els.counter.textContent = `Показано ${visible.length} из ${state.resources.length}`;
}

// категории зависят от данных, поэтому обновляем их только когда данные менялись
function renderCategories() {
  const categories = getCategories(state.resources);

  // если сохраненной категории больше нет, возвращаемся на "все"
  if (state.filters.category !== "all" && !categories.includes(state.filters.category)) {
    state.filters.category = "all";
    saveFilters(state.filters);
  }

  renderCategoryOptions(els.category, categories, state.filters.category);
  renderDatalist(els.datalist, categories);
}

function syncControls() {
  els.search.value = state.filters.query;
  els.sort.value = state.filters.sort;
}

// модель обновили, теперь сохраняем и рисуем
function commitResources() {
  if (!saveResources(state.resources)) {
    showNotice("Не удалось сохранить данные в браузере. После перезагрузки изменения пропадут.", true);
  }
  renderCategories();
  renderList();
}

// ---------- фильтры ----------

function updateFilters(patch) {
  state.filters = { ...state.filters, ...patch };
  saveFilters(state.filters);
  renderList();
}

els.search.addEventListener("input", (event) => updateFilters({ query: event.target.value }));
els.category.addEventListener("change", (event) => updateFilters({ category: event.target.value }));
els.sort.addEventListener("change", (event) => updateFilters({ sort: event.target.value }));

// ---------- один обработчик на весь список ----------

els.list.addEventListener("click", (event) => {
  // target это то, по чему кликнули (кнопка или иконка внутри),
  // currentTarget это сам список, на котором висит обработчик
  els.clickInfo.textContent = `Последний клик: target ${event.target.tagName}, currentTarget ${event.currentTarget.tagName}`;

  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = button.closest("[data-id]").dataset.id;

  if (button.dataset.action === "favorite") {
    state.resources = toggleFavorite(state.resources, id);
  } else if (button.dataset.action === "delete") {
    state.resources = removeResource(state.resources, id);
  }
  commitResources();
});

// ---------- форма ----------

function readForm(form) {
  const data = new FormData(form);
  return {
    title: data.get("title"),
    category: data.get("category"),
    url: data.get("url"),
    duration: data.get("duration"),
    free: data.get("free") === "on",
  };
}

function showErrors(errors) {
  for (const name of ["title", "category", "url", "duration"]) {
    const message = errors[name] ?? "";
    els.form.querySelector(`[data-error-for="${name}"]`).textContent = message;
    els.form.elements[name].setAttribute("aria-invalid", String(message !== ""));
  }
  const firstInvalid = ["title", "category", "url", "duration"].find((name) => errors[name]);
  if (firstInvalid) els.form.elements[firstInvalid].focus();
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault(); // без перезагрузки страницы

  const result = validateNewResource(readForm(els.form), state.resources);
  showErrors(result.errors);
  if (!result.ok) return; // при ошибке форму не очищаем

  const created = createResource(result.value);
  state.resources = [...state.resources, created];
  els.form.reset(); // очищаем только после успеха
  commitResources();

  const isVisible = applyFilters(state.resources, state.filters).some((item) => item.id === created.id);
  showNotice(
    isVisible
      ? "Ресурс добавлен"
      : "Ресурс добавлен, но его не видно из-за текущих фильтров",
  );
});

// ---------- сброс данных приложения ----------

els.reset.addEventListener("click", () => {
  clearAppData();
  state.resources = defaults();
  state.filters = { ...DEFAULT_FILTERS };
  syncControls();
  renderCategories();
  renderList();
  showNotice("Данные каталога сброшены, ключи других приложений не тронуты");
});

// ---------- запуск ----------

const loaded = loadResources(defaults());
state.resources = loaded.resources;

if (loaded.status === "broken") {
  showNotice("Сохраненные данные были повреждены, показан стандартный список", true);
} else if (loaded.status === "unavailable") {
  showNotice("Хранилище браузера недоступно, данные не будут сохраняться", true);
}

syncControls();
renderCategories();
renderList();
