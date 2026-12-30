const NOTES_KEY = "quickNotes.notes";
const THEME_KEY = "quickNotes.theme";
const COLORS = ["yellow", "pink", "green", "blue"];

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function loadNotes() {
  try {
    const saved = JSON.parse(readStorage(NOTES_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (n) => n && typeof n.id === "string" && typeof n.text === "string" && COLORS.includes(n.color)
    );
  } catch {
    return [];
  }
}

let theme = readStorage(THEME_KEY) === "dark" ? "dark" : "light";
document.documentElement.dataset.theme = theme;

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("note-form");
  const input = document.getElementById("note-input");
  const error = document.getElementById("error");
  const list = document.getElementById("notes");
  const empty = document.getElementById("empty");
  const toggle = document.getElementById("theme-toggle");

  let notes = loadNotes();

  function saveNotes() {
    const ok = writeStorage(NOTES_KEY, JSON.stringify(notes));
    error.textContent = ok ? "" : "Couldn’t save. Changes will be lost on reload.";
  }

  function render(newId) {
    list.replaceChildren(
      ...notes.map((note) => {
        const item = document.createElement("li");
        item.className = `note ${note.color}`;
        if (note.id === newId) item.classList.add("entering");
        const seed = [...note.id].reduce((sum, c) => sum + c.charCodeAt(0), 0);
        item.style.setProperty("--tilt", `${(seed % 7) - 3}deg`);

        const text = document.createElement("p");
        text.textContent = note.text;

        const del = document.createElement("button");
        del.type = "button";
        del.textContent = "Delete";
        del.setAttribute("aria-label", `Delete note: ${note.text.slice(0, 30)}`);
        del.addEventListener("click", () => {
          notes = notes.filter((n) => n.id !== note.id);
          saveNotes();
          del.disabled = true;
          item.classList.add("leaving");
          setTimeout(render, 250);
        });

        item.append(text, del);
        return item;
      })
    );
    empty.hidden = notes.length > 0;
  }

  function updateToggle() {
    toggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) {
      error.textContent = "Type something before adding a note.";
      input.focus();
      return;
    }
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    notes.unshift({ id, text, color: form.elements.color.value });
    saveNotes();
    render(id);
    input.value = "";
    input.focus();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) form.requestSubmit();
  });

  input.addEventListener("input", () => (error.textContent = ""));

  toggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    writeStorage(THEME_KEY, theme);
    updateToggle();
  });

  updateToggle();
  render();
});
