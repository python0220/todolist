// Daylist - simple task list using basic JavaScript

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDate");
const priorityInput = document.getElementById("priority");
const categoryInput = document.getElementById("category");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

let tasks = [];
let currentFilter = "all";

// Load saved tasks from the browser
const savedTasks = localStorage.getItem("daylistTasks");
if (savedTasks) {
  tasks = JSON.parse(savedTasks);
}

// Show today's date
document.getElementById("dateText").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).toUpperCase();

// Add a task
taskForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = taskInput.value.trim();
  if (name === "") return;

  const task = {
    id: Date.now(),
    name: name,
    dueDate: dueDateInput.value,
    priority: priorityInput.value,
    category: categoryInput.value,
    completed: false
  };

  tasks.push(task);
  saveTasks();
  taskForm.reset();
  priorityInput.value = "Medium";
  showTasks();
});

// Save tasks in local storage
function saveTasks() {
  localStorage.setItem("daylistTasks", JSON.stringify(tasks));
}

// Show tasks and update the dashboard
function showTasks() {
  taskList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();
  let visibleTasks = tasks.filter(function(task) {
    const matchesSearch = task.name.toLowerCase().includes(searchText);

    if (currentFilter === "today") {
      return matchesSearch && task.dueDate === new Date().toISOString().slice(0, 10);
    }
    if (currentFilter === "active") {
      return matchesSearch && !task.completed;
    }
    if (currentFilter === "completed") {
      return matchesSearch && task.completed;
    }
    return matchesSearch;
  });

  // Sort tasks
  if (sortSelect.value === "priority") {
    const order = { High: 1, Medium: 2, Low: 3 };
    visibleTasks.sort(function(a, b) {
      return order[a.priority] - order[b.priority];
    });
  } else if (sortSelect.value === "date") {
    visibleTasks.sort(function(a, b) {
      return (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99");
    });
  } else {
    visibleTasks.sort(function(a, b) {
      return b.id - a.id;
    });
  }

  visibleTasks.forEach(function(task) {
    const row = document.createElement("div");
    row.className = "task-row";
    if (task.completed) row.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", function() {
      task.completed = checkbox.checked;
      saveTasks();
      showTasks();
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priorityTag = document.createElement("span");
    priorityTag.className = "tag priority-" + task.priority.toLowerCase();
    priorityTag.textContent = task.priority + " priority";

    const categoryTag = document.createElement("span");
    categoryTag.className = "tag";
    categoryTag.textContent = task.category;

    meta.appendChild(priorityTag);
    meta.appendChild(categoryTag);

    if (task.dueDate) {
      const dateTag = document.createElement("span");
      dateTag.className = "tag due-tag";
      dateTag.textContent = "Due: " + task.dueDate;
      meta.appendChild(dateTag);
    }

    info.appendChild(name);
    info.appendChild(meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.textContent = "×";
    deleteButton.title = "Delete task";
    deleteButton.addEventListener("click", function() {
      tasks = tasks.filter(function(item) {
        return item.id !== task.id;
      });
      saveTasks();
      showTasks();
    });

    row.appendChild(checkbox);
    row.appendChild(info);
    row.appendChild(deleteButton);
    taskList.appendChild(row);
  });

  // Update task totals
  const completed = tasks.filter(function(task) {
    return task.completed;
  }).length;
  const active = tasks.length - completed;
  const progress = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  document.getElementById("allCount").textContent = tasks.length;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("doneCount").textContent = completed;
  document.getElementById("progressNumber").textContent = progress + "%";
  document.getElementById("progressBar").style.width = progress + "%";
  document.getElementById("taskCountLabel").innerHTML =
    "YOUR TASKS <span>" + visibleTasks.length + "</span>";

  emptyState.style.display = visibleTasks.length === 0 ? "block" : "none";
}

// Sidebar filters
const navItems = document.querySelectorAll(".nav-item");
navItems.forEach(function(button) {
  button.addEventListener("click", function() {
    navItems.forEach(function(item) {
      item.classList.remove("active");
    });
    button.classList.add("active");
    currentFilter = button.dataset.filter;

    const titles = {
      all: "All tasks",
      today: "Today's tasks",
      active: "In progress",
      completed: "Completed tasks"
    };
    document.getElementById("listTitle").textContent = titles[currentFilter];
    showTasks();
  });
});

// Search and sorting
searchInput.addEventListener("input", showTasks);
sortSelect.addEventListener("change", showTasks);

// Light and dark mode
const themeButton = document.getElementById("themeButton");
themeButton.addEventListener("click", function() {
  document.body.classList.toggle("dark");
  themeButton.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
});

// Display saved tasks when the page opens
showTasks();
