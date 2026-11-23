const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const prioritySelect = document.querySelector("#priority-select");
const formFeedback = document.querySelector("#form-feedback");
const taskList = document.querySelector("#task-list");
const taskCounter = document.querySelector("#task-counter");
const filterGroup = document.querySelector(".filter-group");

let tasks = [
  { id: 1, title: "Inspect DOM tree and event bubbling in DevTools", priority: "High", completed: false },
  { id: 2, title: "Replace innerHTML with createElement and textContent", priority: "Normal", completed: true }
];

let activeFilter = "all";

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  li.dataset.id = String(task.id);
  if (task.completed) {
    li.classList.add("completed");
  }

  const mainWrapper = document.createElement("div");
  mainWrapper.className = "task-main";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.title}" as completed`);

  const titleSpan = document.createElement("span");
  titleSpan.className = "task-title";
  titleSpan.textContent = task.title;

  const badge = document.createElement("span");
  badge.className = "priority-pill";
  if (task.priority === "High") {
    badge.classList.add("high");
  }
  badge.textContent = task.priority;

  mainWrapper.append(checkbox, titleSpan, badge);

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.setAttribute("aria-label", `Delete task "${task.title}"`);

  li.append(mainWrapper, deleteBtn);
  return li;
}

function renderTasks() {
  taskList.replaceChildren();

  const filteredTasks = tasks.filter(task => {
    if (activeFilter === "pending") return !task.completed;
    if (activeFilter === "completed") return task.completed;
    return true;
  });

  if (filteredTasks.length === 0) {
    const emptyMsg = document.createElement("li");
    emptyMsg.textContent = "No tasks match the selected filter.";
    emptyMsg.style.color = "#64748b";
    emptyMsg.style.padding = "0.5rem 0";
    taskList.appendChild(emptyMsg);
  } else {
    for (const task of filteredTasks) {
      taskList.appendChild(createTaskElement(task));
    }
  }

  const remainingCount = tasks.filter(t => !t.completed).length;
  taskCounter.textContent = `${remainingCount} ${remainingCount === 1 ? "task" : "tasks"} remaining`;
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const rawTitle = taskInput.value.trim();

  if (rawTitle.length < 3) {
    formFeedback.textContent = "Please enter at least 3 characters for the task.";
    taskInput.focus();
    return;
  }

  formFeedback.textContent = "";

  const nextId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
  tasks = [
    ...tasks,
    {
      id: nextId,
      title: rawTitle,
      priority: prioritySelect.value,
      completed: false
    }
  ];

  taskForm.reset();
  taskInput.focus();
  renderTasks();
});

taskList.addEventListener("click", event => {
  const itemEl = event.target.closest(".task-item");
  if (!itemEl) return;

  const taskId = Number(itemEl.dataset.id);

  if (event.target.matches(".delete-btn")) {
    tasks = tasks.filter(task => task.id !== taskId);
    renderTasks();
    return;
  }

  if (event.target.matches(".task-checkbox")) {
    tasks = tasks.map(task =>
      task.id === taskId ? { ...task, completed: event.target.checked } : task
    );
    renderTasks();
  }
});

filterGroup.addEventListener("click", event => {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;

  activeFilter = btn.dataset.filter;

  const allFilterBtns = filterGroup.querySelectorAll(".filter-btn");
  for (const button of allFilterBtns) {
    button.classList.toggle("active", button === btn);
  }

  renderTasks();
});

renderTasks();