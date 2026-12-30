// задание 13: заметки, первая версия (все в одном файле)

const STORAGE_KEY = "notes:items";

const form = document.querySelector("#note-form");
const input = document.querySelector("#note-text");
const errorBox = document.querySelector("#note-error");
const submitBtn = document.querySelector("#submit-btn");
const cancelBtn = document.querySelector("#cancel-btn");
const list = document.querySelector("#notes");
const empty = document.querySelector("#empty");

let notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let editingId = null;

function makeId() {
  return "note-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function render() {
  list.innerHTML = "";
  empty.hidden = notes.length > 0;

  notes.forEach((note) => {
    list.innerHTML += `
      <li class="note" data-id="${note.id}">
        <p class="note__text">${note.text}</p>
        <div class="actions">
          <button type="button" data-action="edit">Изменить</button>
          <button type="button" data-action="delete" class="button--danger">Удалить</button>
        </div>
      </li>`;
  });
}

function stopEditing() {
  editingId = null;
  form.reset();
  submitBtn.textContent = "Добавить";
  cancelBtn.hidden = true;
}

// один обработчик на весь список, вешается один раз
list.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return;

  const id = event.target.closest("li").dataset.id;

  if (action === "delete") {
    notes = notes.filter((note) => note.id !== id);
    save();
    render();
  }

  if (action === "edit") {
    editingId = id;
    input.value = notes.find((note) => note.id === id).text;
    submitBtn.textContent = "Сохранить";
    cancelBtn.hidden = false;
    input.focus();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    errorBox.textContent = "Введите текст заметки";
    return;
  }
  errorBox.textContent = "";

  if (editingId) {
    notes = notes.map((note) => (note.id === editingId ? { ...note, text } : note));
  } else {
    notes.push({ id: makeId(), text });
  }

  save();
  render();
  stopEditing();
});

cancelBtn.addEventListener("click", stopEditing);

render();
