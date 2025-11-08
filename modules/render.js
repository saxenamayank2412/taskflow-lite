// modules/render.js
// small rendering utilities and escape function

export function escapeHTML(str = '') {
  return String(str).replace(/[&<>"']/g, tag =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[tag])
  );
}

/**
 * renderTaskList
 * - taskListElement: DOM ul element
 * - tasks: array of task objects
 * - filter: 'all'|'active'|'completed'
 */
export function renderTaskList(taskListElement, tasks = [], filter = 'all') {
  taskListElement.innerHTML = '';

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-state';
    li.innerHTML = `<p><strong>No tasks</strong> — add your first task!</p>`;
    taskListElement.appendChild(li);
    return;
  }

  // create document fragment to minimize reflows
  const frag = document.createDocumentFragment();

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;

    // left side: checkbox + text or edit input
    const left = document.createElement('div');
    left.className = 'task-left';

    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!task.completed;
    checkbox.setAttribute('aria-label', 'Toggle completion');

    const span = document.createElement('span');
    span.className = 'task-text';
    span.innerHTML = escapeHTML(task.text);

    const dateSpan = document.createElement('span');
    dateSpan.className = 'task-date';
    const date = new Date(task.createdAt);
    dateSpan.textContent = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    
    label.appendChild(checkbox);
    label.appendChild(span);
    left.appendChild(label);
    left.appendChild(dateSpan);

    // right side: actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn edit-btn';
    editBtn.title = 'Edit task';
    editBtn.setAttribute('aria-label','Edit task');
    editBtn.textContent = '✏';

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'icon-btn delete-btn';
    deleteBtn.title = 'Delete task';
    deleteBtn.setAttribute('aria-label','Delete task');
    deleteBtn.textContent = '🗑';

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(actions);

    frag.appendChild(li);
  });

  taskListElement.appendChild(frag);
}