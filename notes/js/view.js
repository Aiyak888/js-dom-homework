// отображение заметок, только DOM
function createNoteItem(note, isEditing) {
  const item = document.createElement("li");
  item.className = "note";
  item.dataset.id = note.id;
  if (isEditing) item.classList.add("note--editing");

  const text = document.createElement("p");
  text.className = "note__text";
  text.textContent = note.text; // текст всегда как текст, теги не разбираются

  const actions = document.createElement("div");
  actions.className = "actions";

  const edit = document.createElement("button");
  edit.type = "button";
  edit.dataset.action = "edit";
  edit.textContent = "Изменить";

  const remove = document.createElement("button");
  remove.type = "button";
  remove.dataset.action = "delete";
  remove.className = "button--danger";
  remove.textContent = "Удалить";

  actions.append(edit, remove);
  item.append(text, actions);
  return item;
}

// список целиком заменяется, поэтому обработчики на карточки не вешаем
export function renderNotes(notes, list, emptyElement, editingId = null) {
  emptyElement.hidden = notes.length > 0;
  list.replaceChildren(...notes.map((note) => createNoteItem(note, note.id === editingId)));
}

export function showError(errorElement, input, message) {
  errorElement.textContent = message;
  input.setAttribute("aria-invalid", String(message !== ""));
}

export function setFormMode(elements, isEditing) {
  elements.submitButton.textContent = isEditing ? "Сохранить" : "Добавить";
  elements.cancelButton.hidden = !isEditing;
}

export function showNotice(element, text, isError = false) {
  element.hidden = text === "";
  element.textContent = text;
  element.classList.toggle("notice--error", isError);
}
