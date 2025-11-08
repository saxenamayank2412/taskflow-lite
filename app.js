// app.js (entry point)
import { loadTasks, saveTasks } from './modules/storage.js';
import { renderTaskList } from './modules/render.js';
import { validateTaskInput } from './modules/validation.js';

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskListEl = document.getElementById('task-list');
const statsEl = document.getElementById('task-stats');
const filterButtons = Array.from(document.querySelectorAll('.filter'));
const loadingEl = document.getElementById('loading');

// Show loading state
loadingEl.classList.add('active');

// Simulate network delay for demo purposes
setTimeout(() => {
  let tasks = loadTasks(); // load persisted tasks
  loadingEl.classList.remove('active');
}, 800);

let tasks = [];
let currentFilter = 'all';

function createTask(text) {
  return {
    id: Date.now(),
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  statsEl.textContent = `${total} task${total !== 1 ? 's' : ''} • ${completed} completed`;
}

function persistAndRender() {
  saveTasks(tasks);
  renderTaskList(taskListEl, tasks, currentFilter);
  updateStats();
}

function addTaskFromInput() {
  const value = taskInput.value;
  if (!validateTaskInput(value)) return;
  tasks.push(createTask(value));
  taskInput.value = '';
  persistAndRender();
  taskInput.focus();
}

// initial render
persistAndRender();

/* ---------- Event: Add Task ---------- */
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTaskFromInput();
});

/* allow Enter key to add even when input focused (form submit handles it) */

/* ---------- Event delegation: task list actions (checkbox, edit, delete) ---------- */
taskListEl.addEventListener('click', (e) => {
  const taskEl = e.target.closest('.task');
  if (!taskEl) return;
  const id = Number(taskEl.dataset.id);
  const taskIndex = tasks.findIndex(t => t.id === id);
  if (taskIndex === -1) return;

  // Delete
  if (e.target.classList.contains('delete-btn')) {
    const confirmed = confirm('Delete this task?');
    if (!confirmed) return;
    tasks.splice(taskIndex, 1);
    persistAndRender();
    return;
  }

  // Edit
  if (e.target.classList.contains('edit-btn')) {
    enterEditMode(taskEl, tasks[taskIndex]);
    return;
  }
});

/* checkbox toggle (separate because checkbox is inside label) */
taskListEl.addEventListener('change', (e) => {
  if (e.target && e.target.type === 'checkbox') {
    const taskEl = e.target.closest('.task');
    if (!taskEl) return;
    const id = Number(taskEl.dataset.id);
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return;
    tasks[idx].completed = e.target.checked;
    saveTasks(tasks);
    taskEl.classList.toggle('completed', e.target.checked);
    updateStats();
  }
});

/* ---------- Filter buttons ---------- */
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter || 'all';
    renderTaskList(taskListEl, tasks, currentFilter);
  });
});

/* ---------- Edit mode helper ---------- */
function enterEditMode(taskEl, task) {
  // Replace text span with input & show Save/Cancel inline
  const left = taskEl.querySelector('.task-left');
  const originalTextSpan = left.querySelector('.task-text');
  const actions = taskEl.querySelector('.task-actions');

  // if already editing, do nothing
  if (left.querySelector('.edit-input')) return;

  const input = document.createElement('input');
  input.className = 'edit-input';
  input.type = 'text';
  input.value = task.text;
  input.setAttribute('aria-label','Edit task text');

  // replace span with input
  originalTextSpan.replaceWith(input);
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);

  // change actions to Save / Cancel
  const saveBtn = document.createElement('button');
  saveBtn.className = 'icon-btn save-btn';
  saveBtn.textContent = '💾';
  saveBtn.title = 'Save';

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'icon-btn cancel-btn';
  cancelBtn.textContent = '✖';
  cancelBtn.title = 'Cancel';

  // temporarily hide existing action buttons
  const prevActions = Array.from(actions.children);
  actions.innerHTML = '';
  actions.appendChild(saveBtn);
  actions.appendChild(cancelBtn);

  function exitEditMode(replaceWithText = true) {
    // restore actions
    actions.innerHTML = '';
    prevActions.forEach(a => actions.appendChild(a));
    // restore span
    if (replaceWithText) {
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;
      input.replaceWith(span);
    } else {
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.text;
      input.replaceWith(span);
    }
  }

  saveBtn.addEventListener('click', () => {
    const newText = input.value;
    if (!validateTaskInput(newText)) {
      input.focus();
      return;
    }
    task.text = newText.trim();
    saveTasks(tasks);
    exitEditMode(true);
    persistAndRender(); // re-render to update safely
  });

  cancelBtn.addEventListener('click', () => {
    exitEditMode(false);
    persistAndRender();
  });

  // keyboard shortcuts inside edit input
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      saveBtn.click();
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      cancelBtn.click();
    }
  });
}

/* ---------- Utility: quick add with Ctrl+Enter anywhere ---------- */
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    addTaskFromInput();
  }
});
