"use strict";

/* =====================================================
   FocusBoard: vanilla JavaScript task manager

   Pattern used in this file:
   1. Keep all data in one `state` object.
   2. Change the state with small functions (addTask, toggleTask...).
   3. Call render() to redraw the page from the state.
   ===================================================== */

/* ---------- Storage helpers ---------- */

const TASKS_KEY = "focusboard-tasks";
const THEME_KEY = "focusboard-theme";

function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored !== null ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be full or blocked (private mode). The app still works.
  }
}

/* ---------- State ---------- */

const STARTER_TASKS = [
  { id: "starter-1", text: "Push my portfolio project to GitHub", priority: "high", done: false },
  { id: "starter-2", text: "Practice DOM manipulation", priority: "medium", done: false },
  { id: "starter-3", text: "Style the app with CSS Grid", priority: "low", done: true },
];

const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

const state = {
  tasks: loadFromStorage(TASKS_KEY, STARTER_TASKS),
  theme: loadFromStorage(THEME_KEY, prefersDark ? "dark" : "light"),
  filter: "all", // "all" | "active" | "done"
  search: "",
};

/* ---------- DOM references ---------- */

const form = document.getElementById("task-form");
const textInput = document.getElementById("task-text");
const prioritySelect = document.getElementById("task-priority");
const errorMessage = document.getElementById("task-error");
const list = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const template = document.getElementById("task-template");
const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll("[data-filter]");
const clearButton = document.getElementById("clear-completed");
const themeButton = document.getElementById("theme-toggle");
const statsDone = document.getElementById("stats-done");
const statsTotal = document.getElementById("stats-total");
const progress = document.getElementById("progress");
const progressBar = document.getElementById("progress-bar");

/* ---------- State changes ---------- */

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function persistTasks() {
  saveToStorage(TASKS_KEY, state.tasks);
}

function addTask(text, priority) {
  state.tasks.unshift({ id: createId(), text, priority, done: false });
  persistTasks();
  render();
}

function toggleTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  task.done = !task.done;
  persistTasks();
  render();
}

function editTask(id, text) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  task.text = text;
  persistTasks();
  render();
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((t) => t.id !== id);
  persistTasks();
  render();
}

function clearCompleted() {
  state.tasks = state.tasks.filter((t) => !t.done);
  persistTasks();
  render();
}

/* ---------- Derived data ---------- */

function getVisibleTasks() {
  const query = state.search.trim().toLowerCase();

  return state.tasks.filter((task) => {
    const matchesFilter =
      state.filter === "all" ||
      (state.filter === "done" ? task.done : !task.done);
    const matchesSearch = task.text.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });
}

/* ---------- Rendering ---------- */

function createTaskElement(task) {
  // Clone the <template> from index.html.
  const item = template.content.firstElementChild.cloneNode(true);

  item.dataset.id = task.id;
  item.classList.toggle("task--done", task.done);

  const checkbox = item.querySelector(".task__check");
  checkbox.checked = task.done;
  checkbox.setAttribute(
    "aria-label",
    `Mark "${task.text}" as ${task.done ? "not done" : "done"}`
  );

  // textContent (not innerHTML) so user text can never inject HTML.
  item.querySelector(".task__text").textContent = task.text;

  const badge = item.querySelector(".badge");
  badge.textContent = task.priority;
  badge.classList.add(`badge--${task.priority}`);

  item
    .querySelector('[data-action="edit"]')
    .setAttribute("aria-label", `Edit "${task.text}"`);
  item
    .querySelector('[data-action="delete"]')
    .setAttribute("aria-label", `Delete "${task.text}"`);

  return item;
}

function renderTasks() {
  const visible = getVisibleTasks();

  list.replaceChildren(...visible.map(createTaskElement));

  emptyMessage.hidden = visible.length > 0;
  emptyMessage.textContent =
    state.tasks.length === 0
      ? "No tasks yet. Add one above!"
      : "No tasks match your filters.";
}

function renderStats() {
  const total = state.tasks.length;
  const done = state.tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  statsDone.textContent = done;
  statsTotal.textContent = total;
  progress.setAttribute("aria-valuenow", percent);
  progressBar.style.width = `${percent}%`;

  clearButton.hidden = done === 0;
}

function renderFilters() {
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.filter === state.filter);
  });
}

function renderTheme() {
  document.documentElement.dataset.theme = state.theme;
  const next = state.theme === "light" ? "dark" : "light";
  themeButton.textContent = state.theme === "light" ? "Dark mode" : "Light mode";
  themeButton.setAttribute("aria-label", `Switch to ${next} mode`);
}

function render() {
  renderTasks();
  renderStats();
  renderFilters();
  renderTheme();
}

/* ---------- Inline editing ---------- */

function startEditing(item) {
  const id = item.dataset.id;
  const task = state.tasks.find((t) => t.id === id);
  const textSpan = item.querySelector(".task__text");
  if (!task || !textSpan) return; // already editing

  const input = document.createElement("input");
  input.type = "text";
  input.className = "task__edit";
  input.value = task.text;
  input.maxLength = 120;
  input.setAttribute("aria-label", "Edit task text");

  textSpan.replaceWith(input);
  input.focus();
  input.select();

  // Guard so Enter/Escape followed by the blur event only finishes once.
  let finished = false;

  function finish(save) {
    if (finished) return;
    finished = true;

    const newText = input.value.trim();
    if (save && newText) {
      editTask(id, newText); // saves and re-renders
    } else {
      render(); // restores the original text
    }
  }

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") finish(true);
    if (event.key === "Escape") finish(false);
  });
  input.addEventListener("blur", () => finish(true));
}

/* ---------- Event listeners ---------- */

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textInput.value.trim();

  if (!text) {
    errorMessage.textContent = "Please write a task first.";
    errorMessage.hidden = false;
    textInput.setAttribute("aria-invalid", "true");
    textInput.focus();
    return;
  }

  errorMessage.hidden = true;
  textInput.removeAttribute("aria-invalid");
  addTask(text, prioritySelect.value);
  textInput.value = "";
  textInput.focus();
});

// Event delegation: one listener on the list handles every task.
list.addEventListener("change", (event) => {
  if (!event.target.matches(".task__check")) return;
  toggleTask(event.target.closest(".task").dataset.id);
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = button.closest(".task");
  if (button.dataset.action === "delete") deleteTask(item.dataset.id);
  if (button.dataset.action === "edit") startEditing(item);
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    render();
  });
});

searchInput.addEventListener("input", () => {
  state.search = searchInput.value;
  renderTasks();
});

clearButton.addEventListener("click", clearCompleted);

themeButton.addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  saveToStorage(THEME_KEY, state.theme);
  renderTheme();
});

/* ---------- Start the app ---------- */

render();
