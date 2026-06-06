const STORAGE_KEY = "todo-list-tasks";
const THEME_KEY = "todo-list-theme";

const addForm = document.getElementById("add-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const footer = document.getElementById("footer");
const taskCount = document.getElementById("task-count");
const headerDate = document.getElementById("header-date");
const subtitle = document.getElementById("subtitle");
const themeToggle = document.getElementById("theme-toggle");
const themeSwitchLabel = document.getElementById("theme-switch-label");

const isPtBr = [navigator.language, ...(navigator.languages || [])].some((lang) =>
  lang.toLowerCase().startsWith("pt-br")
);

const locale = isPtBr ? "pt-BR" : "en";

const strings = isPtBr
  ? {
      subtitle: "Organize suas tarefas",
      placeholder: "Nova tarefa...",
      addTask: "Adicionar tarefa",
      taskList: "Lista de tarefas",
      empty: "✨ Nenhuma tarefa ainda.",
      completeTask: (text) => `Concluir "${text}"`,
      deleteTask: (text) => `Excluir "${text}"`,
      taskCount: (n) => (n === 1 ? "📋 1 tarefa" : `📋 ${n} tarefas`),
      themeLight: "Ativar modo claro",
      themeDark: "Ativar modo escuro",
    }
  : {
      subtitle: "Organize your tasks",
      placeholder: "New task...",
      addTask: "Add task",
      taskList: "Task list",
      empty: "✨ No tasks yet.",
      completeTask: (text) => `Complete "${text}"`,
      deleteTask: (text) => `Delete "${text}"`,
      taskCount: (n) => (n === 1 ? "📋 1 task" : `📋 ${n} tasks`),
      themeLight: "Enable light mode",
      themeDark: "Enable dark mode",
    };

let tasks = loadTasks();
let draggedId = null;

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatHeaderDate() {
  const now = new Date();
  const weekday = capitalize(
    new Intl.DateTimeFormat(locale, { weekday: "long" }).format(now)
  );

  if (isPtBr) {
    const day = new Intl.DateTimeFormat(locale, { day: "2-digit" }).format(now);
    const month = new Intl.DateTimeFormat(locale, { month: "2-digit" }).format(now);
    const shortWeekday = weekday.split("-")[0];
    return `📅 ${shortWeekday}, ${day}/${month}`;
  }

  const datePart = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "numeric",
  }).format(now);

  return `📅 ${weekday}, ${datePart}`;
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === "light" ? "light" : "dark";
}

function updateThemeLabel(theme) {
  themeSwitchLabel.title =
    theme === "dark" ? strings.themeLight : strings.themeDark;
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? strings.themeLight : strings.themeDark
  );
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.checked = theme === "light";
  localStorage.setItem(THEME_KEY, theme);
  updateThemeLabel(theme);
}

function applyLocale() {
  document.documentElement.lang = locale;
  headerDate.textContent = formatHeaderDate();
  subtitle.textContent = strings.subtitle;
  taskInput.placeholder = strings.placeholder;
  taskInput.setAttribute("aria-label", strings.placeholder);
  addForm.querySelector(".btn-add").setAttribute("aria-label", strings.addTask);
  taskList.setAttribute("aria-label", strings.taskList);
  emptyState.textContent = strings.empty;
  updateThemeLabel(loadTheme());
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((task) => task && typeof task.text === "string")
      .map(({ id, text }) => ({ id, text }));
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  tasks.push({
    id: generateId(),
    text: trimmed,
  });

  saveTasks();
  render();
  taskInput.value = "";
  taskInput.focus();
}

function completeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function reorderTasks(fromId, toId) {
  if (fromId === toId) return;

  const fromIndex = tasks.findIndex((t) => t.id === fromId);
  const toIndex = tasks.findIndex((t) => t.id === toId);

  if (fromIndex === -1 || toIndex === -1) return;

  const [moved] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, moved);
  saveTasks();
  render();
}

function updateFooter() {
  const total = tasks.length;

  emptyState.hidden = total > 0;
  footer.hidden = total === 0;
  taskCount.textContent = strings.taskCount(total);
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  li.dataset.id = task.id;
  li.draggable = true;

  const handle = document.createElement("span");
  handle.className = "drag-handle";
  handle.textContent = "⠿";
  handle.setAttribute("aria-hidden", "true");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.setAttribute("aria-label", strings.completeTask(task.text));
  checkbox.addEventListener("change", () => {
    const li = checkbox.closest(".task-item");
    if (!li) { completeTask(task.id); return; }

    // Phase 1: strikethrough (260ms)
    li.classList.add("completing");

    setTimeout(() => {
      // Phase 2: slide + fade out (320ms)
      li.classList.remove("completing");
      li.classList.add("completing-out");

      li.addEventListener("animationend", () => completeTask(task.id), { once: true });
    }, 260);
  });

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-delete";
  deleteBtn.textContent = "×";
  deleteBtn.setAttribute("aria-label", strings.deleteTask(task.text));
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  li.append(handle, checkbox, text, deleteBtn);

  li.addEventListener("dragstart", (e) => {
    draggedId = task.id;
    li.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", task.id);
  });

  li.addEventListener("dragend", () => {
    draggedId = null;
    li.classList.remove("dragging");
    document.querySelectorAll(".task-item.drag-over").forEach((el) => {
      el.classList.remove("drag-over");
    });
  });

  li.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";

    if (draggedId && draggedId !== task.id) {
      li.classList.add("drag-over");
    }
  });

  li.addEventListener("dragleave", () => {
    li.classList.remove("drag-over");
  });

  li.addEventListener("drop", (e) => {
    e.preventDefault();
    li.classList.remove("drag-over");

    const fromId = e.dataTransfer.getData("text/plain") || draggedId;
    if (fromId) {
      reorderTasks(fromId, task.id);
    }
  });

  checkbox.addEventListener("mousedown", (e) => e.stopPropagation());
  deleteBtn.addEventListener("mousedown", (e) => e.stopPropagation());

  return li;
}

function render() {
  taskList.replaceChildren(...tasks.map(createTaskElement));
  updateFooter();
}

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(taskInput.value);
});

themeToggle.addEventListener("change", () => {
  applyTheme(themeToggle.checked ? "light" : "dark");
});

applyTheme(loadTheme());
applyLocale();
render();
taskInput.focus();
