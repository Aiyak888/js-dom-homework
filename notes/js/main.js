// события и состояние страницы
import {
  loadNotes,
  saveNotes,
  validateText,
  hasNote,
  addNote,
  updateNote,
  removeNote,
} from "./store.js";
import { renderNotes, showError, setFormMode, showNotice } from "./view.js";

const els = {
  form: document.querySelector("#note-form"),
  input: document.querySelector("#note-text"),
  error: document.querySelector("#note-error"),
  submitButton: document.querySelector("#submit-btn"),
  cancelButton: document.querySelector("#cancel-btn"),
  list: document.querySelector("#notes"),
  empty: document.querySelector("#empty"),
  notice: document.querySelector("#notice"),
};

const state = {
  notes: [],
  editingId: null,
};

function render() {
  renderNotes(state.notes, els.list, els.empty, state.editingId);
}

function commit() {
  if (!saveNotes(state.notes)) {
    showNotice(els.notice, "Не удалось сохранить заметки в браузере", true);
  }
  render();
}

function stopEditing() {
  state.editingId = null;
  els.form.reset();
  showError(els.error, els.input, "");
  setFormMode(els, false);
}

function startEditing(id) {
  const note = state.notes.find((item) => item.id === id);
  if (!note) return;
  state.editingId = id;
  els.input.value = note.text;
  setFormMode(els, true);
  els.input.focus();
  render();
}

// обработчики вешаем один раз при запуске
els.list.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = button.closest("[data-id]").dataset.id;

  if (button.dataset.action === "delete") {
    state.notes = removeNote(state.notes, id);
    // исправление 1: если удалили заметку, которую редактировали, выходим из режима изменения
    if (state.editingId === id) stopEditing();
    commit();
  } else if (button.dataset.action === "edit") {
    startEditing(id);
  }
});

els.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const result = validateText(els.input.value);
  if (!result.ok) {
    showError(els.error, els.input, result.error);
    els.input.focus();
    return;
  }

  if (state.editingId !== null) {
    // запасная проверка: заметки уже может не быть
    if (!hasNote(state.notes, state.editingId)) {
      stopEditing();
      showError(els.error, els.input, "Эту заметку уже удалили");
      render();
      return;
    }
    state.notes = updateNote(state.notes, state.editingId, result.text);
  } else {
    state.notes = addNote(state.notes, result.text);
  }

  stopEditing();
  commit();
});

els.cancelButton.addEventListener("click", () => {
  stopEditing();
  render();
});

// запуск
const loaded = loadNotes();
state.notes = loaded.notes;

// исправление 2: битые данные не ломают страницу, а показывают сообщение
if (loaded.status === "broken") {
  showNotice(els.notice, "Сохраненные заметки были повреждены, список начат заново", true);
} else if (loaded.status === "unavailable") {
  showNotice(els.notice, "Хранилище браузера недоступно, заметки не сохранятся", true);
}

render();
