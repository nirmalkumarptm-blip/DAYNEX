
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const themeButton = document.getElementById("themeButton");

    const pageTitle = document.getElementById("pageTitle");
    const currentDate = document.getElementById("currentDate");
    const welcomeDate = document.getElementById("welcomeDate");

    const dashboardPage = document.getElementById("dashboardPage");
    const otherPage = document.getElementById("otherPage");
    const otherPageTitle = document.getElementById("otherPageTitle");

    // DATE
    const today = new Date();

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

    // WELCOME GREETING
    const hour = today.getHours();
    let greeting = "Good evening";

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 17) {
        greeting = "Good afternoon";
    }

    document.getElementById("welcomeTitle").textContent =
        greeting + ", welcome back!";

    // MOBILE SIDEBAR
    menuButton.addEventListener("click", () => {
        sidebar.classList.toggle("show");
    });

    // NAVIGATION
    const navLinks = document.querySelectorAll(".nav-link");

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            navLinks.forEach(item => item.classList.remove("active"));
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

    // THEME
    function updateTheme() {
        const isDark = document.body.classList.contains("dark-theme");
        themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";
    }

    const savedTheme = localStorage.getItem("daynex-theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-theme");
    }

    updateTheme();

    themeButton.addEventListener("click", () => {
        document.body.classList.toggle("dark-theme");

        const isDark = document.body.classList.contains("dark-theme");

        localStorage.setItem("daynex-theme", isDark ? "dark" : "light");

        updateTheme();
    });

    // LOCAL DEMO DATA
    // These records are stored in this browser only.

    function loadData(key, fallback) {
        try {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    let goals = loadData("daynex-goals", []);
    let habits = loadData("daynex-habits", []);
    let reminders = loadData("daynex-reminders", []);
    let streak = Number(localStorage.getItem("daynex-streak")) || 0;

    const todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    function saveData() {
        localStorage.setItem("daynex-goals", JSON.stringify(goals));
        localStorage.setItem("daynex-habits", JSON.stringify(habits));
        localStorage.setItem("daynex-reminders", JSON.stringify(reminders));
        localStorage.setItem("daynex-streak", String(streak));
    }

    // ELEMENTS
    const todayGoals = document.getElementById("todayGoals");
    const todayHabits = document.getElementById("todayHabits");
    const reminderList = document.getElementById("reminderList");

    // DAILY PROGRESS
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

        document.getElementById("activeGoals").textContent =
            goals.length;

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

    // RENDER GOALS
    function renderGoals() {

        if (goals.length === 0) {
            todayGoals.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">G</div>
                    <h4>No goals yet</h4>
                    <p>Create your first goal to start tracking your progress.</p>
                </div>
            `;
            return;
        }

        todayGoals.innerHTML = "";

        goals.forEach((goal, index) => {

            const completed = goal.completedDate === todayKey;

            const item = document.createElement("div");
            item.className = "goal-item" + (completed ? " completed" : "");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "goal-check";
            checkbox.checked = completed;

            checkbox.addEventListener("change", () => {

                goal.completedDate = checkbox.checked ? todayKey : null;

                saveData();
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
                if (confirm("Delete this goal?")) {
                    goals.splice(index, 1);
                    saveData();
                    renderAll();
                }
            });

            item.append(checkbox, info, status, remove);
            todayGoals.appendChild(item);
        });
    }

    // RENDER HABITS
    function renderHabits() {

        if (habits.length === 0) {
            todayHabits.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">H</div>
                    <h4>No habits yet</h4>
                    <p>Add a habit and start building consistency.</p>
                </div>
            `;
            return;
        }

        todayHabits.innerHTML = "";

        habits.forEach((habit, index) => {

            const completed = habit.completedDate === todayKey;

            const item = document.createElement("div");
            item.className = "habit-item" + (completed ? " completed" : "");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "habit-check";
            checkbox.checked = completed;

            checkbox.addEventListener("change", () => {

                habit.completedDate = checkbox.checked ? todayKey : null;

                saveData();
                renderAll();

            });

            const info = document.createElement("div");
            info.className = "habit-info";

            const heading = document.createElement("h4");
            heading.textContent = habit.name;

            const description = document.createElement("p");
            description.textContent = completed ? "Completed today" : "Daily habit";

            info.append(heading, description);

            const remove = document.createElement("button");
            remove.className = "item-delete";
            remove.textContent = "×";
            remove.title = "Delete habit";

            remove.addEventListener("click", () => {
                if (confirm("Delete this habit?")) {
                    habits.splice(index, 1);
                    saveData();
                    renderAll();
                }
            });

            item.append(checkbox, info, remove);
            todayHabits.appendChild(item);
        });
    }

    // RENDER REMINDERS
    function renderReminders() {

        if (reminders.length === 0) {
            reminderList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">R</div>
                    <h4>No upcoming reminders</h4>
                    <p>Your scheduled reminders will appear here.</p>
                </div>
            `;
            return;
        }

        reminderList.innerHTML = "";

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
                if (confirm("Delete this reminder?")) {
                    reminders = reminders.filter(item => item !== reminder);
                    saveData();
                    renderAll();
                }
            });

            item.append(time, info, remove);
            reminderList.appendChild(item);
        });
    }

    // ADD GOAL
    document.getElementById("addGoalButton").addEventListener("click", () => {

        const name = prompt("Enter your goal name:");

        if (!name || !name.trim()) return;

        const category = prompt(
            "Enter goal category:",
            "Personal"
        );

        goals.push({
            name: name.trim(),
            category: category ? category.trim() : "Personal",
            completedDate: null
        });

        saveData();
        renderAll();
    });

    // ADD HABIT
    document.getElementById("addHabitButton").addEventListener("click", () => {

        const name = prompt("Enter your new habit:");

        if (!name || !name.trim()) return;

        habits.push({
            name: name.trim(),
            completedDate: null
        });

        saveData();
        renderAll();
    });

    // ADD REMINDER
    document.getElementById("addReminderButton").addEventListener("click", () => {

        const name = prompt("Enter reminder name:");

        if (!name || !name.trim()) return;

        const time = prompt("Enter reminder time (HH:MM):", "09:00");

        if (!time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time.trim())) {
            alert("Please enter a valid time in HH:MM format.");
            return;
        }

        reminders.push({
            name: name.trim(),
            time: time.trim()
        });

        saveData();
        renderAll();
    });

    // RENDER EVERYTHING
    function renderAll() {
        renderGoals();
        renderHabits();
        renderReminders();
        updateDashboard();
    }

    // INITIAL LOAD
    renderAll();

});
