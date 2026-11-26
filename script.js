// ===== Student Study Planner - script.js =====
// This file makes the planner interactive: adding tasks, ticking them off,
// deleting them, filtering the list and updating the progress bar.

// The list of tasks. Each task is an object like:
// { id: 1700000000000, subject: "Maths", topic: "Revise chapter 4",
//   date: "2026-12-01", priority: "high", done: false }
let tasks = [];
let currentFilter = "all";

// Get references to the HTML elements we need
const form = document.getElementById("task-form");
const subjectInput = document.getElementById("subject-input");
const topicInput = document.getElementById("topic-input");
const dateInput = document.getElementById("date-input");
const priorityInput = document.getElementById("priority-input");
const taskList = document.getElementById("task-list");
const progressFill = document.getElementById("progress-fill");
const progressMessage = document.getElementById("progress-message");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearDoneButton = document.getElementById("clear-done");

// ----- Saving and loading (uses the browser's localStorage) -----
function saveTasks() {
  try {
    localStorage.setItem("studyPlannerTasks", JSON.stringify(tasks));
  } catch (error) {
    // If the browser blocks storage, the planner still works for this visit
  }
}

function loadTasks() {
  try {
    const saved = localStorage.getItem("studyPlannerTasks");
    if (saved) {
      tasks = JSON.parse(saved);
    }
  } catch (error) {
    tasks = [];
  }
}

// ===== PROGRESS MESSAGE (start) =====
// Returns the text shown under the progress bar.
function getProgressMessage(done, total) {
  if (total === 0) {
    return "No tasks yet. Add your first study task above.";
  }
  return done + " of " + total + " tasks completed.";
}
// ===== PROGRESS MESSAGE (end) =====

// ----- Update the "at a glance" numbers in the hero section -----
// The numbers only appear if the hero section contains the stat boxes.
function updateHeroStats(done, total) {
  const totalBox = document.getElementById("stat-total");
  if (!totalBox) {
    return;
  }
  totalBox.textContent = total;
  document.getElementById("stat-pending").textContent = total - done;
  document.getElementById("stat-done").textContent = done;
}

// ----- Update the progress bar and message -----
function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(function (task) {
    return task.done;
  }).length;

  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  progressFill.style.width = percent + "%";
  progressMessage.textContent = getProgressMessage(done, total);
  updateHeroStats(done, total);
}

// ----- Show the tasks on the page -----
function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter(function (task) {
    if (currentFilter === "pending") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  if (visibleTasks.length === 0) {
    const note = document.createElement("li");
    note.className = "empty-note";
    note.textContent = "Nothing to show here.";
    taskList.appendChild(note);
  }

  visibleTasks.forEach(function (task) {
    const item = document.createElement("li");
    item.className = "task-item " + task.priority + (task.done ? " done" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", function () {
      toggleTask(task.id);
    });

    const info = document.createElement("div");
    info.className = "task-info";

    const subject = document.createElement("div");
    subject.className = "task-subject";
    subject.textContent = task.subject;

    const topic = document.createElement("div");
    topic.className = "task-topic";
    topic.textContent = task.topic;

    const meta = document.createElement("div");
    meta.className = "task-meta";
    const dueText = task.date ? "Due: " + task.date : "No due date";
    meta.textContent = dueText + " | Priority: " + task.priority;

    info.appendChild(subject);
    info.appendChild(topic);
    info.appendChild(meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    item.appendChild(checkbox);
    item.appendChild(info);
    item.appendChild(deleteButton);
    taskList.appendChild(item);
  });

  updateProgress();
}

// ----- Task actions -----
function addTask(subject, topic, date, priority) {
  tasks.push({
    id: Date.now(),
    subject: subject,
    topic: topic,
    date: date,
    priority: priority,
    done: false
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks.forEach(function (task) {
    if (task.id === id) {
      task.done = !task.done;
    }
  });
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks();
  renderTasks();
}

// ----- Event listeners -----
form.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from reloading
  addTask(
    subjectInput.value.trim(),
    topicInput.value.trim(),
    dateInput.value,
    priorityInput.value
  );
  form.reset();
  priorityInput.value = "medium";
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(function (b) {
      b.classList.remove("active");
    });
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

clearDoneButton.addEventListener("click", function () {
  tasks = tasks.filter(function (task) {
    return !task.done;
  });
  saveTasks();
  renderTasks();
});

// ----- Start the app -----
loadTasks();
renderTasks();
