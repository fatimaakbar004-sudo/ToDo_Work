document.addEventListener("DOMContentLoaded", () => {
  // DOM elements
  const form = document.getElementById("task-form");
  const titleInput = document.getElementById("task-title");
  const dateInput = document.getElementById("due-date");
  const priorityInput = document.getElementById("priority");
  const taskList = document.getElementById("task-list");
  const addButton = document.querySelector(".add-button");
  const formNote = document.getElementById("form-note");

  const filterButtons = document.querySelectorAll(".filter");

  const totalCount = document.getElementById("total-count");
  const allCount = document.getElementById("all-count");
  const activeCount = document.getElementById("active-count");
  const completedCount = document.getElementById("completed-count");

  // Current date
  const todayDate = document.getElementById("today-date");

  todayDate.textContent = new Date()
    .toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();

  // Default tasks
  const defaultTasks = [
    {
      id: 1,
      title: "Review project requirements",
      date: "2026-12-31",
      priority: "High",
      completed: true,
    },
    {
      id: 2,
      title: "Create homepage wireframe",
      date: "2027-01-01",
      priority: "Medium",
      completed: false,
    },
    {
      id: 3,
      title: "Complete HTML structure",
      date: "2027-01-01",
      priority: "High",
      completed: false,
    },
    {
      id: 4,
      title: "Organize study notes",
      date: "2027-01-02",
      priority: "Low",
      completed: true,
    },
    {
      id: 5,
      title: "Test responsive layout",
      date: "2027-01-02",
      priority: "Medium",
      completed: false,
    },
  ];

  // Load tasks from LocalStorage
  function loadTasks() {
    try {
      const savedTasks = localStorage.getItem("dailyTasks");

      if (savedTasks === null) {
        return defaultTasks;
      }

      const parsedTasks = JSON.parse(savedTasks);

      if (!Array.isArray(parsedTasks)) {
        return defaultTasks;
      }

      return parsedTasks.filter(
        (task) =>
          task &&
          Number.isFinite(task.id) &&
          typeof task.title === "string" &&
          ["Low", "Medium", "High"].includes(task.priority) &&
          typeof task.completed === "boolean",
      );
    } catch (error) {
      console.error("Could not load tasks:", error);
      return defaultTasks;
    }
  }

  let tasks = loadTasks();
  let currentFilter = "All";
  let editingId = null;

  // Save tasks
  function saveTasks() {
    try {
      localStorage.setItem("dailyTasks", JSON.stringify(tasks));
    } catch (error) {
      console.error("Could not save tasks:", error);
      alert(
        "Your browser could not save the tasks. Please check storage settings.",
      );
    }
  }

  // Format date
  function formatDate(date) {
    if (!date) {
      return "No due date";
    }

    const [year, month, day] = date.split("-");

    const monthName = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
    ).toLocaleString("en-US", {
      month: "short",
    });

    return `Due: ${day} ${monthName} ${year}`;
  }

  // Update task counts
  function updateCounts() {
    const active = tasks.filter((task) => !task.completed).length;

    const completed = tasks.filter((task) => task.completed).length;

    totalCount.textContent = tasks.length;
    allCount.textContent = tasks.length;
    activeCount.textContent = active;
    completedCount.textContent = completed;
  }

  // Create task element
  function createTaskElement(task) {
    const item = document.createElement("li");
    item.className = "task-item";

    // Checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Complete ${task.title}`);

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;

      saveTasks();
      renderTasks();
    });

    // Task information
    const info = document.createElement("div");
    info.className = "task-info";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.title;

    if (task.completed) {
      name.classList.add("completed");
    }

    const date = document.createElement("span");
    date.className = "task-date";
    date.textContent = formatDate(task.date);

    info.appendChild(name);
    info.appendChild(date);

    // Priority
    const priority = document.createElement("span");

    priority.className = `priority ${task.priority.toLowerCase()}`;
    priority.textContent = task.priority;

    // Action buttons
    const actions = document.createElement("div");
    actions.className = "actions";

    // Edit button
    const editButton = document.createElement("button");

    editButton.type = "button";
    editButton.className = "edit";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      titleInput.value = task.title;
      dateInput.value = task.date || "";
      priorityInput.value = task.priority;

      editingId = task.id;

      addButton.textContent = "Save Changes";

      formNote.textContent = "You are editing this task.";

      titleInput.focus();

      form.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });

    // Delete button
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "delete";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      const confirmed = confirm(
        `Are you sure you want to delete "${task.title}"?`,
      );

      if (!confirmed) {
        return;
      }

      tasks = tasks.filter((item) => item.id !== task.id);

      if (editingId === task.id) {
        resetForm();
      }

      saveTasks();
      renderTasks();
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    item.appendChild(checkbox);
    item.appendChild(info);
    item.appendChild(priority);
    item.appendChild(actions);

    return item;
  }

  // Display tasks
  function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "Active") {
      filteredTasks = tasks.filter((task) => !task.completed);
    }

    if (currentFilter === "Completed") {
      filteredTasks = tasks.filter((task) => task.completed);
    }

    if (filteredTasks.length === 0) {
      const emptyMessage = document.createElement("li");

      emptyMessage.className = "empty-message";
      emptyMessage.textContent = "No tasks found. Add a new task!";

      taskList.appendChild(emptyMessage);
    } else {
      filteredTasks.forEach((task) => {
        taskList.appendChild(createTaskElement(task));
      });
    }

    updateCounts();
  }

  // Reset form
  function resetForm() {
    form.reset();

    editingId = null;

    addButton.textContent = "＋ Add Task";

    formNote.textContent = "Your tasks are saved automatically.";
  }

  // Add and update tasks
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const date = dateInput.value;
    const priority = priorityInput.value;

    if (!title) {
      alert("Please enter a task title.");
      titleInput.focus();
      return;
    }

    if (!priority) {
      alert("Please select a priority.");
      priorityInput.focus();
      return;
    }

    if (editingId !== null) {
      const task = tasks.find((item) => item.id === editingId);

      if (task) {
        task.title = title;
        task.date = date;
        task.priority = priority;
      }
    } else {
      tasks.push({
        id: Date.now(),
        title: title,
        date: date,
        priority: priority,
        completed: false,
      });
    }

    saveTasks();
    resetForm();

    // Show all tasks after adding or editing
    currentFilter = "All";

    filterButtons.forEach((button) => {
      button.classList.toggle("active", button.dataset.filter === "All");
    });

    renderTasks();
  });

  // Filter functionality
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;

      filterButtons.forEach((filter) => {
        filter.classList.remove("active");
      });

      button.classList.add("active");

      renderTasks();
    });
  });

  // Initial display
  renderTasks();
});
