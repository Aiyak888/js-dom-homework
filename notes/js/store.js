// данные заметок: хранение и чистые функции, без DOM
const STORAGE_KEY = "notes:items";

// функция makeId осталась из первой версии
export function makeId() {
  return "note-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function isValidNote(note) {
  return (
    typeof note === "object" &&
    note !== null &&
    typeof note.id === "string" &&
    typeof note.text === "string"
  );
}

// status: ok, empty, broken, unavailable
export function loadNotes() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { notes: [], status: "unavailable" };
  }
  if (raw === null) {
    return { notes: [], status: "empty" };
  }

  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) {
      throw new Error("ожидали массив");
    }
    return { notes: data.filter(isValidNote), status: "ok" };
  } catch {
    // битые данные удаляем, чтобы не спотыкаться о них при каждой загрузке
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ничего не делаем
    }
    return { notes: [], status: "broken" };
  }
}

export function saveNotes(notes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

// проверка текста: пробелы по краям убираем, пустое не пускаем
export function validateText(value) {
  const text = String(value ?? "").trim();
  if (text === "") {
    return { ok: false, error: "Введите текст заметки" };
  }
  return { ok: true, text };
}

export function hasNote(notes, id) {
  return notes.some((note) => note.id === id);
}

export function addNote(notes, text) {
  return [...notes, { id: makeId(), text }];
}

export function updateNote(notes, id, text) {
  return notes.map((note) => (note.id === id ? { ...note, text } : note));
}

export function removeNote(notes, id) {
  return notes.filter((note) => note.id !== id);
}
