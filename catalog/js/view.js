// отрисовка, только DOM, без хранения данных
import { formatMeta } from "./model.js";

function createButton(action, iconText, labelText) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;

  const icon = document.createElement("span");
  icon.className = "icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = iconText;

  const label = document.createElement("span");
  label.textContent = labelText;

  button.append(icon, label);
  return button;
}

export function createCard(item) {
  const card = document.createElement("li");
  card.className = "card";
  card.dataset.id = item.id;
  if (item.favorite) card.classList.add("card--favorite");

  const title = document.createElement("h3");
  title.className = "card__title";
  title.textContent = item.title; // только textContent, innerHTML не используем

  const meta = document.createElement("p");
  meta.className = "card__meta";
  meta.textContent = formatMeta(item);

  const link = document.createElement("a");
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Открыть материал";

  const actions = document.createElement("div");
  actions.className = "card__actions";

  const favorite = createButton(
    "favorite",
    item.favorite ? "★" : "☆",
    item.favorite ? "В избранном" : "В избранное",
  );
  favorite.setAttribute("aria-pressed", String(Boolean(item.favorite)));

  const remove = createButton("delete", "✕", "Удалить");
  remove.setAttribute("aria-label", `Удалить: ${item.title}`);

  actions.append(favorite, remove);
  card.append(title, meta, link, actions);
  return card;
}

// заменяет содержимое списка, поэтому повторный вызов не дублирует карточки
export function renderResources(items, container, emptyText = "Список пуст") {
  container.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = emptyText;
    container.append(empty);
    return;
  }

  container.append(...items.map(createCard));
}

export function renderCategoryOptions(select, categories, current) {
  const all = new Option("Все категории", "all");
  const options = categories.map((name) => new Option(name, name));
  select.replaceChildren(all, ...options);
  select.value = current;
}

export function renderDatalist(datalist, categories) {
  datalist.replaceChildren(...categories.map((name) => new Option(name)));
}
