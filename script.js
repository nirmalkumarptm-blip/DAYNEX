
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const sidebar = document.getElementById("sidebar");
    const menuButton = document.getElementById("menuButton");
    const themeButton = document.getElementById("themeButton");

    const pageTitle = document.getElementById("pageTitle");
    const currentDate = document.getElementById("currentDate");

    // CURRENT DATE
    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    // MOBILE SIDEBAR
    menuButton.addEventListener("click", () => {
        sidebar.classList.toggle("show");
    });

    // NAVIGATION
    const navLinks = document.querySelectorAll(".nav-link");

    const dashboardPage = document.getElementById("dashboardPage");
    const otherPage = document.getElementById("otherPage");
    const otherPageTitle = document.getElementById("otherPageTitle");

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

    // LIGHT / DARK THEME
    themeButton.addEventListener("click", () => {

        document.body.classList.toggle("dark-theme");

        const isDark = document.body.classList.contains("dark-theme");

        themeButton.textContent = isDark ? "Light Mode" : "Dark Mode";

        localStorage.setItem("daynex-theme", isDark ? "dark" : "light");

    });

    // RESTORE SAVED THEME
    const savedTheme = localStorage.getItem("daynex-theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-theme");
        themeButton.textContent = "Light Mode";

    } else {

        themeButton.textContent = "Dark Mode";

    }

    // ADD GOAL BUTTON
    const addGoalButton = document.getElementById("addGoalButton");

    addGoalButton.addEventListener("click", () => {

        alert("Goal creation feature will be added in the next development stage.");

    });

});
