(function () {
  'use strict';

  const STORAGE_KEY = 'todo-items-v1';
  const addForm = document.getElementById('addForm');
  const newTodo = document.getElementById('newTodo');
  const todoList = document.getElementById('todoList');
  const countEl = document.getElementById('count');
  const filters = document.querySelectorAll('[data-filter]');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const fileInput = document.getElementById('fileInput');
  const sortBtn = document.getElementById('sortBtn');

  let todos = loadTodos();
  let currentFilter = 'all';
  let sortAsc = true;

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function render() {
    let list = todos.slice();
    if (currentFilter === 'active') list = list.filter(t => !t.done);
    if (currentFilter === 'completed') list = list.filter(t => t.done);
    list.sort((a, b) => sortAsc
      ? a.title.localeCompare(b.title)
      : b.title.localeCompare(a.title));

    todoList.innerHTML = '';
    if (list.length === 0) {
      todoList.innerHTML = '<div style="padding:18px;color:#94a3b8">No tasks yet — add one!</div>';
    } else {
      for (const t of list) {
        const li = document.createElement('li');
        li.className = 'item' + (t.done ? ' completed' : '');
        li.dataset.id = t.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = t.done;
        checkbox.addEventListener('change', () => toggleDone(t.id));

        const title = document.createElement('div');
        title.className = 'title';
        title.textContent = t.title;

        const actions = document.createElement('div');
        actions.className = 'actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'icon-btn';
        editBtn.textContent = '✏️';
        editBtn.addEventListener('click', () => startEdit(t.id, title));

        const delBtn = document.createElement('button');
        delBtn.className = 'icon-btn';
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', () => {
          if (confirm('Delete this task?')) removeTodo(t.id);
        });

        actions.append(editBtn, delBtn);
        li.append(checkbox, title, actions);
        todoList.appendChild(li);
      }
    }
    countEl.textContent = todos.length;
  }

  function addTodo(title) {
    const trimmed = title.trim();
    if (!trimmed) return false;
    todos.push({ id: uid(), title: trimmed, done: false });
    saveTodos();
    render();
    return true;
  }

  function removeTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    render();
  }

  function toggleDone(id) {
    const t = todos.find(x => x.id === id);
    if (t) t.done = !t.done;
    saveTodos();
    render();
  }

  function startEdit(id, titleEl) {
    const t = todos.find(x => x.id === id);
    if (!t) return;
    const input = document.createElement('input');
    input.value = t.title;
    titleEl.replaceWith(input);
    input.focus();
    input.select();

    function finish(ok) {
      const newVal = input.value.trim();
      if (ok && newVal) t.title = newVal;
      saveTodos();
      render();
    }
    input.addEventListener('blur', () => finish(true));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
  }

  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  }));

  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(t => !t.done);
    saveTodos();
    render();
  });

  addForm.addEventListener('submit', e => {
    e.preventDefault();
    if (addTodo(newTodo.value)) newTodo.value = '';
  });

  exportBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(todos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'todo.json'; a.click();
    URL.revokeObjectURL(url);
  });

  importBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (Array.isArray(parsed)) {
          todos = parsed;
          saveTodos();
          render();
        }
      } catch {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  });

  sortBtn.addEventListener('click', () => {
    sortAsc = !sortAsc;
    sortBtn.textContent = sortAsc ? 'Sort A→Z' : 'Sort Z→A';
    render();
  });

  render();
})();
