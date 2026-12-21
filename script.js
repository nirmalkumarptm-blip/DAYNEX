
"use strict";

// ==========================================
// DAYNEX - LOCAL STORAGE VERSION
// No Firebase / No Login / No Authentication
// ==========================================

// APPLICATION DATA
let goals = [];
let habits = [];
let reminders = [];
let streak = 0;
let todayKey = "";

// LOCAL STORAGE KEYS
const STORAGE_KEYS = {
    goals: "daynex-goals",
    habits: "daynex-habits",
    reminders: "daynex-reminders",
    theme: "daynex-theme"
};

// HTML ELEMENTS
const app = document.getElementById("app");
const sidebar = document.getElementById("sidebar");
const menuButton = document.getElementById("menuButton");
const themeButton = document.getElementById("themeButton");
const pageTitle = document.getElementById("pageTitle");
const currentDate = document.getElementById("currentDate");
const welcomeDate = document.getElementById("welcomeDate");
const dashboardPage = document.getElementById("dashboardPage");
const otherPage = document.getElementById("otherPage");
const otherPageTitle = document.getElementById("otherPageTitle");
const todayGoals = document.getElementById("todayGoals");
const todayHabits = document.getElementById("todayHabits");
const reminderList = document.getElementById("reminderList");

// ==========================================
// LOCAL STORAGE FUNCTIONS
// ==========================================

function readLocalData(key) {
    try {
        const saved = localStorage.getItem(key);
        const parsed = saved ? JSON.parse(saved) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Storage read error:", error);
        return [];
    }
}

function saveLocalData() {
    try {
        localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
        localStorage.setItem(STORAGE_KEYS.habits, JSON.stringify(habits));
        localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
        return true;
    } catch (error) {
        console.error("Storage save error:", error);
        alert("Unable to save data. Your browser storage may be full or disabled.");
        return false;
    }
}

function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function loadLocalData() {
    goals = readLocalData(STORAGE_KEYS.goals);
    habits = readLocalData(STORAGE_KEYS.habits);
    reminders = readLocalData(STORAGE_KEYS.reminders);
}

// ==========================================
// DATE AND WELCOME
// ==========================================

function updateDate() {
    const today = new Date();

    todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    currentDate.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    welcomeDate.textContent = today.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const hour = today.getHours();
    let greeting = "Good evening";

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 17) {
        greeting = "Good afternoon";
    }

    document.getElementById("welcomeTitle").textContent =
        greeting + ", welcome back!";
}

// ==========================================
// STREAK CALCULATION
// ==========================================

function calculateStreak() {
    const activityDates = new Set();

    goals.forEach(goal => {
        if (goal.completedDate) {
            activityDates.add(goal.completedDate);
        }
    });

    habits.forEach(habit => {
        if (habit.completedDate) {
            activityDates.add(habit.completedDate);
        }
    });

    let date = new Date();

    if (!activityDates.has(todayKey)) {
        date.setDate(date.getDate() - 1);
    }

    streak = 0;

    while (true) {
        const key = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        if (!activityDates.has(key)) {
            break;
        }

        streak++;
        date.setDate(date.getDate() - 1);
    }
}

// ==========================================
// MOBILE SIDEBAR
// ==========================================

menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("show");
});

// ==========================================
// NAVIGATION
// ==========================================

const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        navLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

        const page = link.dataset.page;
        const title = link.textContent.trim();

        pageTitle.textContent = title;

        if (page === "dashboard") {
            dashboardPage.classList.remove("hidden");
            otherPage.classList.add("hidden");
        } else {
            dashboardPage.classList.add("hidden");
            otherPage.classList.remove("hidden");
            otherPageTitle.textContent = title;
        }

        sidebar.classList.remove("show");
    });
});

// ==========================================
// THEME SETTINGS
// ==========================================

function updateTheme() {
    const isDark = document.body.classList.contains("dark-theme");

    themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";
}

const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);

if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
}

updateTheme();

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    const isDark = document.body.classList.contains("dark-theme");

    localStorage.setItem(
        STORAGE_KEYS.theme,
        isDark ? "dark" : "light"
    );

    updateTheme();
});

// ==========================================
// DAILY PROGRESS
// ==========================================

function updateDashboard() {
    const completedGoals = goals.filter(goal =>
        goal.completedDate === todayKey
    ).length;

    const completedHabits = habits.filter(habit =>
        habit.completedDate === todayKey
    ).length;

    const totalTasks = goals.length + habits.length;
    const completedTasks = completedGoals + completedHabits;

    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    document.getElementById("dailyProgress").textContent =
        percentage + "%";

    document.getElementById("progressPercentage").textContent =
        percentage + "%";

    document.getElementById("progressRing").style.background =
        `conic-gradient(#2563eb ${percentage}%, #e8edf5 ${percentage}%)`;

    document.getElementById("activeGoals").textContent = goals.length;

    document.getElementById("completedHabits").textContent =
        `${completedHabits}/${habits.length}`;

    document.getElementById("currentStreak").textContent = streak;
    document.getElementById("streakNumber").textContent = streak;

    document.getElementById("progressGoalText").textContent =
        `${completedGoals} / ${goals.length}`;

    document.getElementById("progressHabitText").textContent =
        `${completedHabits} / ${habits.length}`;

    document.getElementById("streakMessage").textContent =
        streak > 0 ? "Keep it going!" : "Start today";
}

// ==========================================
// EMPTY STATE
// ==========================================

function emptyState(letter, heading, description) {
    const container = document.createElement("div");
    container.className = "empty-state";

    const icon = document.createElement("div");
    icon.className = "empty-icon";
    icon.textContent = letter;

    const title = document.createElement("h4");
    title.textContent = heading;

    const message = document.createElement("p");
    message.textContent = description;

    container.append(icon, title, message);

    return container;
}

// ==========================================
// RENDER GOALS
// ==========================================

function renderGoals() {
    todayGoals.innerHTML = "";

    if (goals.length === 0) {
        todayGoals.appendChild(
            emptyState(
                "G",
                "No goals yet",
                "Create your first goal to start tracking your progress."
            )
        );
        return;
    }

    goals.forEach(goal => {
        const completed = goal.completedDate === todayKey;

        const item = document.createElement("div");
        item.className = "goal-item" + (completed ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "goal-check";
        checkbox.checked = completed;

        checkbox.addEventListener("change", () => {
            goal.completedDate = checkbox.checked ? todayKey : null;

            saveLocalData();
            renderAll();
        });

        const info = document.createElement("div");
        info.className = "goal-info";

        const heading = document.createElement("h4");
        heading.textContent = goal.name;

        const description = document.createElement("p");
        description.textContent = goal.category || "Personal goal";

        info.append(heading, description);

        const status = document.createElement("span");
        status.className = "goal-status";
        status.textContent = completed ? "Completed" : "Pending";

        const remove = document.createElement("button");
        remove.className = "item-delete";
        remove.textContent = "×";
        remove.title = "Delete goal";

        remove.addEventListener("click", () => {
            if (!confirm("Delete this goal?")) return;

            goals = goals.filter(item => item.id !== goal.id);

            saveLocalData();
            renderAll();
        });

        item.append(checkbox, info, status, remove);
        todayGoals.appendChild(item);
    });
}

// ==========================================
// RENDER HABITS
// ==========================================

function renderHabits() {
    todayHabits.innerHTML = "";

    if (habits.length === 0) {
        todayHabits.appendChild(
            emptyState(
                "H",
                "No habits yet",
                "Add a habit and start building consistency."
            )
        );
        return;
    }

    habits.forEach(habit => {
        const completed = habit.completedDate === todayKey;

        const item = document.createElement("div");
        item.className = "habit-item" + (completed ? " completed" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "habit-check";
        checkbox.checked = completed;

        checkbox.addEventListener("change", () => {
            habit.completedDate = checkbox.checked ? todayKey : null;

            saveLocalData();
            renderAll();
        });

        const info = document.createElement("div");
        info.className = "habit-info";

        const heading = document.createElement("h4");
        heading.textContent = habit.name;

        const description = document.createElement("p");
        description.textContent = completed
            ? "Completed today"
            : "Daily habit";

        info.append(heading, description);

        const remove = document.createElement("button");
        remove.className = "item-delete";
        remove.textContent = "×";
        remove.title = "Delete habit";

        remove.addEventListener("click", () => {
            if (!confirm("Delete this habit?")) return;

            habits = habits.filter(item => item.id !== habit.id);

            saveLocalData();
            renderAll();
        });

        item.append(checkbox, info, remove);
        todayHabits.appendChild(item);
    });
}

// ==========================================
// RENDER REMINDERS
// ==========================================

function renderReminders() {
    reminderList.innerHTML = "";

    if (reminders.length === 0) {
        reminderList.appendChild(
            emptyState(
                "R",
                "No upcoming reminders",
                "Your scheduled reminders will appear here."
            )
        );
        return;
    }

    const sortedReminders = [...reminders].sort((a, b) =>
        a.time.localeCompare(b.time)
    );

    sortedReminders.forEach(reminder => {
        const item = document.createElement("div");
        item.className = "reminder-item";

        const time = document.createElement("div");
        time.className = "reminder-time";
        time.textContent = reminder.time;

        const info = document.createElement("div");
        info.className = "reminder-info";

        const heading = document.createElement("h4");
        heading.textContent = reminder.name;

        const description = document.createElement("p");
        description.textContent = "Scheduled reminder";

        info.append(heading, description);

        const remove = document.createElement("button");
        remove.className = "reminder-delete";
        remove.textContent = "×";
        remove.title = "Delete reminder";

        remove.addEventListener("click", () => {
            if (!confirm("Delete this reminder?")) return;

            reminders = reminders.filter(
                item => item.id !== reminder.id
            );

            saveLocalData();
            renderAll();
        });

        item.append(time, info, remove);
        reminderList.appendChild(item);
    });
}

// ==========================================
// ADD GOAL
// ==========================================

document.getElementById("addGoalButton").addEventListener("click", () => {
    const name = prompt("Enter your goal name:");

    if (!name || !name.trim()) return;

    const category = prompt(
        "Enter goal category:",
        "Personal"
    );

    const goal = {
        id: createId(),
        name: name.trim(),
        category: category ? category.trim() : "Personal",
        completedDate: null,
        createdAt: new Date().toISOString()
    };

    goals.push(goal);

    saveLocalData();
    renderAll();
});

// ==========================================
// ADD HABIT
// ==========================================

document.getElementById("addHabitButton").addEventListener("click", () => {
    const name = prompt("Enter your new habit:");

    if (!name || !name.trim()) return;

    const habit = {
        id: createId(),
        name: name.trim(),
        completedDate: null,
        createdAt: new Date().toISOString()
    };

    habits.push(habit);

    saveLocalData();
    renderAll();
});

// ==========================================
// ADD REMINDER
// ==========================================

document.getElementById("addReminderButton").addEventListener("click", () => {
    const name = prompt("Enter reminder name:");

    if (!name || !name.trim()) return;

    const time = prompt(
        "Enter reminder time (HH:MM):",
        "09:00"
    );

    if (!time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) {
        alert("Please enter a valid time in HH:MM format.");
        return;
    }

    const reminder = {
        id: createId(),
        name: name.trim(),
        time: time.trim(),
        createdAt: new Date().toISOString()
    };

    reminders.push(reminder);

    saveLocalData();
    renderAll();
});

// ==========================================
// RENDER EVERYTHING
// ==========================================

function renderAll() {
    calculateStreak();
    renderGoals();
    renderHabits();
    renderReminders();
    updateDashboard();
}

// ==========================================
// APPLICATION START
// ==========================================

function initializeDAYNEX() {
    loadLocalData();

    document.getElementById("userName").textContent = "Guest";
    document.querySelector(".avatar").textContent = "G";

    updateDate();
    renderAll();

    app.classList.remove("hidden");
}

initializeDAYNEX();
