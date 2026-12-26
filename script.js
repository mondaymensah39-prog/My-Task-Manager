const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const countText = document.getElementById("task-count");
const emptyMessage = document.getElementById("empty-message");
const STORAGE_KEY = "tasks";

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let editingId = null;

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function makeButton(label, action, className) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.dataset.action = action;
  btn.className = `btn ${className}`;
  return btn;
}

function render() {
  list.innerHTML = "";

  tasks.forEach(task => {
    const isEditing = task.id === editingId;

    const li = document.createElement("li");
    li.className = "task-item";
    li.dataset.id = task.id;
    if (task.completed) li.classList.add("completed");
    if (isEditing) li.classList.add("editing");

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    li.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (isEditing) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = task.text;
      editInput.maxLength = 120;
      li.appendChild(editInput);

      actions.append(
        makeButton("Save", "save", "btn-save"),
        makeButton("Cancel", "cancel", "btn-ghost")
      );
    } else {
      actions.append(
        makeButton(task.completed ? "Undo" : "Complete", "complete", "btn-complete"),
        makeButton("Edit", "edit", "btn-edit"),
        makeButton("Delete", "delete", "btn-delete")
      );
    }

    li.appendChild(actions);
    list.appendChild(li);
  });

  const done = tasks.filter(t => t.completed).length;
  const left = tasks.length - done;
  countText.textContent = tasks.length ? `${left} left to do · ${done} completed` : "";
  emptyMessage.hidden = tasks.length > 0;

  // Put the cursor in the edit box automatically
  const editBox = list.querySelector(".edit-input");
  if (editBox) {
    editBox.focus();
    editBox.select();
  }
}

function getTaskFromItem(li) {
  const id = Number(li.dataset.id);
  return { id, task: tasks.find(t => t.id === id) };
}

function saveEdit(li) {
  const { task } = getTaskFromItem(li);
  const newText = li.querySelector(".edit-input").value.trim();
  if (newText !== "") task.text = newText;
  editingId = null;
  saveTasks();
  render();
}

// ADD
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ id: Date.now(), text, completed: false });
  input.value = "";
  saveTasks();
  render();
  input.focus();
});

// EDIT, SAVE, CANCEL, COMPLETE, DELETE
list.addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button) return;

  const li = button.closest("li");
  const { id, task } = getTaskFromItem(li);

  switch (button.dataset.action) {
    case "edit":
      editingId = id;
      render();
      break;
    case "save":
      saveEdit(li);
      break;
    case "cancel":
      editingId = null;
      render();
      break;
    case "complete":
      task.completed = !task.completed;
      saveTasks();
      render();
      break;
    case "delete":
      tasks = tasks.filter(t => t.id !== id);
      if (editingId === id) editingId = null;
      saveTasks();
      render();
      break;
  }
});

// Press Enter to save, Escape to cancel while editing
list.addEventListener("keydown", e => {
  if (!e.target.classList.contains("edit-input")) return;
  const li = e.target.closest("li");

  if (e.key === "Enter") {
    saveEdit(li);
  } else if (e.key === "Escape") {
    editingId = null;
    render();
  }
});

render();

// Update the footer year automatically
document.getElementById("year").textContent = new Date().getFullYear();