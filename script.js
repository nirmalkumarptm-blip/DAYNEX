import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    onAuthStateChanged,
    signOut,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
    getFirestore,
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyC1wFANjD_3ltLPjTo0nsBVqfkSfVlG1lE",
    authDomain: "daynex-4697e.firebaseapp.com",
    projectId: "daynex-4697e",
    storageBucket: "daynex-4697e.firebasestorage.app",
    messagingSenderId: "796270003987",
    appId: "1:796270003987:web:7aa117418c3a41c8a17ce6",
    measurementId: "G-ZD2YZW1MKV"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// APPLICATION STATE
let currentUser = null;
let authMode = "login";
let goals = [];
let habits = [];
let reminders = [];
let streak = 0;
let todayKey = "";

const authScreen = document.getElementById("authScreen");
const app = document.getElementById("app");
const authMessage = document.getElementById("authMessage");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const nameField = document.getElementById("nameField");
const authNameInput = document.getElementById("authName");
const authEmailInput = document.getElementById("authEmail");
const authPasswordInput = document.getElementById("authPassword");
const authSubmitButton = document.getElementById("authSubmitButton");
const forgotPasswordButton = document.getElementById("forgotPasswordButton");
const toggleAuthModeButton = document.getElementById("toggleAuthModeButton");
const logoutButton = document.getElementById("logoutButton");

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

// DATE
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

// EMAIL + PASSWORD AUTHENTICATION
function showAuthMessage(message, type = "") {
    authMessage.textContent = message;
    authMessage.className = "auth-message " + type;
}

function setAuthMode(mode) {
    authMode = mode;
    const isRegister = mode === "register";

    authTitle.textContent = isRegister
        ? "Create your DAYNEX account"
        : "Welcome to DAYNEX";

    authDescription.textContent = isRegister
        ? "Create an account to start building better daily habits."
        : "Build your day. Improve your life. Sign in to continue.";

    nameField.classList.toggle("hidden", !isRegister);
    authSubmitButton.textContent = isRegister ? "Create Account" : "Login";

    toggleAuthModeButton.textContent = isRegister
        ? "Already have an account? Login"
        : "Create New Account";

    forgotPasswordButton.classList.toggle("hidden", isRegister);
    authPasswordInput.autocomplete = isRegister
        ? "new-password"
        : "current-password";

    showAuthMessage("");
}

toggleAuthModeButton.addEventListener("click", () => {
    setAuthMode(authMode === "login" ? "register" : "login");
});

authSubmitButton.addEventListener("click", async () => {
    const email = authEmailInput.value.trim().toLowerCase();
    const password = authPasswordInput.value;
    const fullName = authNameInput.value.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAuthMessage("Enter a valid email address.", "error");
        return;
    }

    if (password.length < 6) {
        showAuthMessage("Password must contain at least 6 characters.", "error");
        return;
    }

    if (authMode === "register" && !fullName) {
        showAuthMessage("Enter your full name.", "error");
        return;
    }

    authSubmitButton.disabled = true;
    authSubmitButton.textContent = authMode === "register"
        ? "Creating account..."
        : "Logging in...";

    try {
        if (authMode === "register") {
            const credential = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            await updateProfile(credential.user, {
                displayName: fullName
            });

            showAuthMessage("Account created successfully.", "success");
        } else {
            await signInWithEmailAndPassword(auth, email, password);
            showAuthMessage("Login successful.", "success");
        }
    } catch (error) {
        console.error("Authentication error:", error);

        const messages = {
            "auth/email-already-in-use": "This email is already registered. Please login.",
            "auth/invalid-email": "Enter a valid email address.",
            "auth/weak-password": "Choose a stronger password with at least 6 characters.",
            "auth/user-not-found": "No account found with this email. Please sign up.",
            "auth/wrong-password": "Incorrect password. Please try again.",
            "auth/invalid-credential": "Email or password is incorrect.",
            "auth/too-many-requests": "Too many attempts. Please wait and try again.",
            "auth/network-request-failed": "Network error. Check your internet connection."
        };

        showAuthMessage(
            messages[error.code] || error.message || "Authentication failed. Please try again.",
            "error"
        );
    } finally {
        authSubmitButton.disabled = false;
        authSubmitButton.textContent = authMode === "register"
            ? "Create Account"
            : "Login";
    }
});

forgotPasswordButton.addEventListener("click", async () => {
    const email = authEmailInput.value.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showAuthMessage("Enter your registered email address first.", "error");
        authEmailInput.focus();
        return;
    }

    forgotPasswordButton.disabled = true;
    forgotPasswordButton.textContent = "Sending...";

    try {
        await sendPasswordResetEmail(auth, email);
        showAuthMessage(
            "Password reset email sent. Check your inbox and spam folder.",
            "success"
        );
    } catch (error) {
        console.error("Password reset error:", error);
        showAuthMessage(
            error.message || "Unable to send password reset email.",
            "error"
        );
    } finally {
        forgotPasswordButton.disabled = false;
        forgotPasswordButton.textContent = "Forgot Password?";
    }
});

// LOGOUT
logoutButton.addEventListener("click", async () => {
    const confirmed = confirm("Are you sure you want to logout?");
    if (!confirmed) return;

    try {
        await signOut(auth);
    } catch (error) {
        console.error("Logout error:", error);
        alert("Unable to logout. Please try again.");
    }
});

// USER-SPECIFIC FIRESTORE PATH
function userCollection(name) {
    if (!currentUser) {
        throw new Error("Please login first.");
    }

    return collection(db, "users", currentUser.uid, name);
}

// LOAD FIRESTORE DATA
async function readCollection(name) {
    const snapshot = await getDocs(userCollection(name));

    return snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
    }));
}

async function migrateOldBrowserData() {
    const oldGoals = readLocalData("daynex-goals");
    const oldHabits = readLocalData("daynex-habits");
    const oldReminders = readLocalData("daynex-reminders");

    const collections = [
        { name: "goals", records: oldGoals },
        { name: "habits", records: oldHabits },
        { name: "reminders", records: oldReminders }
    ];

    for (const group of collections) {
        const existing = await getDocs(userCollection(group.name));

        if (existing.empty && group.records.length > 0) {
            for (const record of group.records) {
                const { id, ...data } = record;

                await addDoc(userCollection(group.name), data);
            }
        }
    }
}

function readLocalData(key) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
}

async function loadCloudData() {
    await migrateOldBrowserData();

    const results = await Promise.all([
        readCollection("goals"),
        readCollection("habits"),
        readCollection("reminders")
    ]);

    goals = results[0];
    habits = results[1];
    reminders = results[2];

    renderAll();
}

// SAVE / UPDATE / DELETE FIRESTORE RECORDS
async function addCloudRecord(name, data) {
    return await addDoc(userCollection(name), data);
}

async function updateCloudRecord(name, id, data) {
    const reference = doc(
        db,
        "users",
        currentUser.uid,
        name,
        id
    );

    await updateDoc(reference, data);
}

async function deleteCloudRecord(name, id) {
    const reference = doc(
        db,
        "users",
        currentUser.uid,
        name,
        id
    );

    await deleteDoc(reference);
}

// AUTH STATE
onAuthStateChanged(auth, async user => {
    currentUser = user;

    if (!user) {
        authScreen.classList.remove("hidden");
        app.classList.add("hidden");

        goals = [];
        habits = [];
        reminders = [];

        authEmailInput.value = "";
        authPasswordInput.value = "";
        authNameInput.value = "";

        setAuthMode("login");
        showAuthMessage("");
        return;
    }

    authScreen.classList.add("hidden");
    app.classList.remove("hidden");

    const displayName = user.displayName ||
        (user.email ? user.email.split("@")[0] : "User");

    document.getElementById("userName").textContent = displayName;

    document.querySelector(".avatar").textContent =
        displayName.trim().charAt(0).toUpperCase() || "U";

    updateDate();

    try {
        await loadCloudData();
    } catch (error) {
        console.error("Cloud loading error:", error);

        alert(
            "Unable to load DAYNEX cloud data. Please check Firestore Security Rules and your internet connection."
        );
    }
});

// MOBILE SIDEBAR
menuButton.addEventListener("click", () => {
    sidebar.classList.toggle("show");
});

// NAVIGATION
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

    localStorage.setItem(
        "daynex-theme",
        isDark ? "dark" : "light"
    );

    updateTheme();
});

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

// EMPTY STATE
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

// RENDER GOALS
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

        checkbox.addEventListener("change", async () => {
            checkbox.disabled = true;

            try {
                const completedDate = checkbox.checked ? todayKey : null;

                await updateCloudRecord(
                    "goals",
                    goal.id,
                    { completedDate }
                );

                goal.completedDate = completedDate;
                renderAll();
            } catch (error) {
                console.error(error);
                alert("Unable to update goal. Please try again.");
                renderAll();
            }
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

        remove.addEventListener("click", async () => {
            if (!confirm("Delete this goal?")) return;

            try {
                await deleteCloudRecord("goals", goal.id);

                goals = goals.filter(item => item.id !== goal.id);
                renderAll();
            } catch (error) {
                console.error(error);
                alert("Unable to delete goal.");
            }
        });

        item.append(checkbox, info, status, remove);
        todayGoals.appendChild(item);
    });
}

// RENDER HABITS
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

        checkbox.addEventListener("change", async () => {
            checkbox.disabled = true;

            try {
                const completedDate = checkbox.checked ? todayKey : null;

                await updateCloudRecord(
                    "habits",
                    habit.id,
                    { completedDate }
                );

                habit.completedDate = completedDate;
                renderAll();
            } catch (error) {
                console.error(error);
                alert("Unable to update habit.");
                renderAll();
            }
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

        remove.addEventListener("click", async () => {
            if (!confirm("Delete this habit?")) return;

            try {
                await deleteCloudRecord("habits", habit.id);

                habits = habits.filter(item => item.id !== habit.id);
                renderAll();
            } catch (error) {
                console.error(error);
                alert("Unable to delete habit.");
            }
        });

        item.append(checkbox, info, remove);
        todayHabits.appendChild(item);
    });
}

// RENDER REMINDERS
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

        remove.addEventListener("click", async () => {
            if (!confirm("Delete this reminder?")) return;

            try {
                await deleteCloudRecord("reminders", reminder.id);

                reminders = reminders.filter(
                    item => item.id !== reminder.id
                );

                renderAll();
            } catch (error) {
                console.error(error);
                alert("Unable to delete reminder.");
            }
        });

        item.append(time, info, remove);
        reminderList.appendChild(item);
    });
}

// ADD GOAL
document.getElementById("addGoalButton").addEventListener(
    "click",
    async () => {
        const name = prompt("Enter your goal name:");

        if (!name || !name.trim()) return;

        const category = prompt(
            "Enter goal category:",
            "Personal"
        );

        try {
            const reference = await addCloudRecord("goals", {
                name: name.trim(),
                category: category ? category.trim() : "Personal",
                completedDate: null,
                createdAt: new Date().toISOString()
            });

            goals.push({
                id: reference.id,
                name: name.trim(),
                category: category ? category.trim() : "Personal",
                completedDate: null
            });

            renderAll();
        } catch (error) {
            console.error(error);
            alert("Unable to save goal. Please try again.");
        }
    }
);

// ADD HABIT
document.getElementById("addHabitButton").addEventListener(
    "click",
    async () => {
        const name = prompt("Enter your new habit:");

        if (!name || !name.trim()) return;

        try {
            const reference = await addCloudRecord("habits", {
                name: name.trim(),
                completedDate: null,
                createdAt: new Date().toISOString()
            });

            habits.push({
                id: reference.id,
                name: name.trim(),
                completedDate: null
            });

            renderAll();
        } catch (error) {
            console.error(error);
            alert("Unable to save habit. Please try again.");
        }
    }
);

// ADD REMINDER
document.getElementById("addReminderButton").addEventListener(
    "click",
    async () => {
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

        try {
            const reference = await addCloudRecord("reminders", {
                name: name.trim(),
                time: time.trim(),
                createdAt: new Date().toISOString()
            });

            reminders.push({
                id: reference.id,
                name: name.trim(),
                time: time.trim()
            });

            renderAll();
        } catch (error) {
            console.error(error);
            alert("Unable to save reminder. Please try again.");
        }
    }
);

// RENDER EVERYTHING
function renderAll() {
    renderGoals();
    renderHabits();
    renderReminders();
    updateDashboard();
}
