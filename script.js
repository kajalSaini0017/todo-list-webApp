// Improved script.js
const input = document.querySelector('.tex');
const addBtn = document.querySelector('.btn-add');
const div = document.querySelector('.innerbox');
const spantag = document.querySelector('h2 span');
const ul =document.querySelector(".task-list");
const filterBtn =document.querySelector(".btn-filter");
const filterSelect = document.querySelector(".filter-select");
const maxTasks = 6;

// load from localStorage or start empty
let todos = JSON.parse(localStorage.getItem('todos') || '[]');

// UI elements (create once)
const clearBtn = document.createElement('button');
clearBtn.classList.add("cle-btn")
clearBtn.textContent = 'Clear All';

// append base controls
if (todos.length > 0) div.append(clearBtn);

// helpers   
function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}
function updateCounter() {
  const remaining = Math.max(0, maxTasks - todos.length);
  spantag.textContent = remaining === maxTasks ? `${maxTasks} task` : `${remaining} pending`;
}
function render(filter = 'all') {
  ul.innerHTML = '';
  todos.forEach((todo, index) => {
    if (filter === 'Completed' && !todo.done) return;
    if (filter === 'pending' && todo.done) return;

    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = todo.text;
    if (todo.done) span.classList.add('done-text'); // add CSS: .done { text-decoration: line-through; }
    
    const btnGroup = document.createElement("div");
    btnGroup.classList.add("button-group");

    const doneBtn = document.createElement('button'); doneBtn.textContent = 'Done';
    doneBtn.classList.add("done");

    const editBtn = document.createElement('button'); editBtn.textContent = 'Edit';
    editBtn.classList.add("edit");

    const delBtn = document.createElement('button'); delBtn.textContent = 'Delete';
    delBtn.classList.add("del")

    doneBtn.addEventListener('click', () => {
      todos[index].done = !todos[index].done;
      save();
      render(filterSelect.value || 'all');
    });

    editBtn.addEventListener('click', () => {
      if (editBtn.textContent === 'Edit') {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = todo.text;
        li.replaceChild(input, span);
        input.focus();
        editBtn.textContent = 'Save';
      } else {
        const input = li.querySelector('input');
        todos[index].text = input.value.trim() || todo.text;
        save();
        render(filterSelect.value || 'all');
      }
    });

    delBtn.addEventListener('click', () => {
      todos.splice(index, 1);
      save();
      render(filterSelect.value || 'all');
      if (todos.length === 0 && div.contains(clearBtn)) clearBtn.remove();
    });
     
    btnGroup.append(doneBtn,editBtn,delBtn)
    li.append(span,btnGroup);
    ul.append(li);
  });
  updateCounter();
}

// add new todo
addBtn.addEventListener('click', () => {
  const value = input.value.trim();
  if (!value) return;
  if (todos.length >= maxTasks) {
    alert('Maximum tasks reached');
    input.value = '';
    input.focus();
    return;
  }
  todos.push({ text: value, done: false });
  save();
  if (!div.contains(clearBtn)) div.append(clearBtn);
  render(filterSelect.value || 'all');
  input.value = '';
  input.focus();
});

// clear all
clearBtn.addEventListener('click', () => {
  if (!confirm('Clear all tasks?')) return;
  todos = [];
  save();
  render();
  clearBtn.remove();
});

// filter UI (append select only once)
filterBtn.addEventListener('click', () => {
  filterSelect.style.display = filterSelect.style.display === "none" ? "block" : "none" ;
});
filterSelect.addEventListener('change', () => {
  render(filterSelect.value);
});

// initial render on page load
render();