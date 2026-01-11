// Improved script.js
const input = document.querySelector('.tex');
const addBtn = document.querySelector('.btn-add');
const div = document.querySelector('.innerbox');
const spantag = document.querySelector('h2 span');
const ul =document.querySelector(".task-list");
const filterBtn =document.querySelector(".btn-filter");
const filterSelect = document.querySelector(".filter-select");
const maxTasks = 10;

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

//FEATURE: button recorder function
function recorderButtons(li,doneBtn,btnGroup,span){
  //remove only if already exists 
  doneBtn.remove();
  span.remove();
  btnGroup.remove();
  if(window.innerWidth < 680){
    //Mobile: done btn last   
    btnGroup.prepend(doneBtn);
    li.append(span,btnGroup);

  }
  else{
    //desktop: done btn first
    li.append(doneBtn,span,btnGroup);
  }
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

    const doneBtn = document.createElement('button');
    doneBtn.classList.add("done");
    const icon = document.createElement("i");
    icon.className="fa fa-check";
    if(todo.done){icon.classList.add("done-icon-green")}
    doneBtn.append(icon);

    const editBtn = document.createElement('button');
    editBtn.classList.add("edit");
    const editicon = document.createElement("i");
    editicon.className="fa fa-pencil";
    editBtn.append(editicon)

    const delBtn = document.createElement('button'); 
    delBtn.classList.add("del");
    const deleteicon = document.createElement("i");
    deleteicon.className="fa fa-trash";
    delBtn.append(deleteicon)

    doneBtn.addEventListener('click', () => {
      todos[index].done = !todos[index].done;
      save();
     
      render(filterSelect.value || 'all');
    });

    // --- Replace existing editBtn.addEventListener with this ---
editBtn.addEventListener('click', () => {
  const currentInput = li.querySelector('input');

  // If input exists -> we're in "edit mode", so Save
  if (currentInput) {
    const newVal = currentInput.value.trim();
    // if empty, keep old text
    todos[index].text = newVal || todo.text;
    save();
    render(filterSelect.value || 'all'); // re-render to restore buttons
    return;
  }

  // Otherwise -> enter edit mode
  const inputEl = document.createElement('input');
  inputEl.type = 'text';
  inputEl.value = todo.text;
  // replace span with input
  li.replaceChild(inputEl, span);
  inputEl.focus();

  // change icon to save icon
  editBtn.innerHTML = ''; // clear current (pencil) icon
  const saveIcon = document.createElement('i');
  saveIcon.className = 'fa fa-save';
  editBtn.append(saveIcon);

  // Optional: save on Enter key
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const newVal = inputEl.value.trim();
      todos[index].text = newVal || todo.text;
      save();
      render(filterSelect.value || 'all');
    }
    if (e.key === 'Escape') {
      // Cancel edit: restore original text without saving
      render(filterSelect.value || 'all');
    }
  });
});

    delBtn.addEventListener('click', () => {
      todos.splice(index, 1);
      save();
      render(filterSelect.value || 'all');
      if (todos.length === 0 && div.contains(clearBtn)) clearBtn.remove();
    });
     
    btnGroup.append(editBtn,delBtn)
    li.append(doneBtn,span,btnGroup);
    recorderButtons(li,doneBtn,btnGroup,span);
    ul.append(li);
  });
  updateCounter();
}

// add new todo
addBtn.addEventListener('click', () => {
  const value = input.value.trim();
  if (!value) return;

  //duplicate check
  const exist = todos.some(t=> t.text.toLowerCase()=== value.toLowerCase());
  if(exist){
    alert("Task already exists!");
    input.value="";
    return;
  }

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

let lastView = window.innerWidth < 680 ? "mobile" : "desktop";

window.addEventListener("resize", () => {
  const currentView = window.innerWidth < 680 ? "mobile" : "desktop";

  if (currentView !== lastView) {
    lastView = currentView;
    render(filterSelect.value || 'all');
  }
});