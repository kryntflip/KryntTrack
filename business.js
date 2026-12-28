/* =====================================
   KRYNTTRACK - BUSINESS MODE
===================================== */
if (sessionStorage.getItem("kryntTrackLoggedIn") !== "true") {
    window.location.replace("index.html");
}
const $ = id => document.getElementById(id);
const username = sessionStorage.getItem("kryntTrackUsername") || "User";
if ($("displayUsername")) $("displayUsername").textContent = username;
if ($("userAvatar")) $("userAvatar").textContent = username.charAt(0).toUpperCase();
const pageNames = {
    businessOverview: "Business Overview",
    inventory: "Inventory",
    sales: "Sales",
    purchases: "Purchases",
    reports: "Business Reports",
    businessSettings: "Business Settings"
};
function showPage(page) {
    if (!pageNames[page]) return;
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === page);
    });
    document.querySelectorAll(".nav-item[data-page]").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });
    if ($("pageTitle")) $("pageTitle").textContent = pageNames[page];
    $("sidebar")?.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
});
$("menuButton")?.addEventListener("click", () => $("sidebar")?.classList.toggle("open"));
document.addEventListener("click", event => {
    if (window.innerWidth <= 900 && $("sidebar") &&
        !$("sidebar").contains(event.target) && !$("menuButton")?.contains(event.target)) {
        $("sidebar").classList.remove("open");
    }
});
function logout() {
    sessionStorage.removeItem("kryntTrackLoggedIn");
    sessionStorage.removeItem("kryntTrackUsername");
    window.location.replace("index.html");
}
$("logoutButton")?.addEventListener("click", logout);

/* =====================================
   RESET BUSINESS MODE DATA
===================================== */
$("resetBusinessDataButton")?.addEventListener("click", () => {
    const first = confirm("Reset ALL Business Mode data? This permanently deletes Business Mode records only. Personal Mode data will stay untouched.");
    if (!first) return;
    const second = prompt('To confirm, type RESET BUSINESS');
    if (second !== "RESET BUSINESS") {
        if (second !== null) alert("Reset cancelled. The confirmation text did not match.");
        return;
    }

    const businessKeys = [];
    for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (key && (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_"))) {
            businessKeys.push(key);
        }
    }
    businessKeys.forEach(key => localStorage.removeItem(key));
    alert("Business Mode data has been reset. Personal Mode data was not changed.");
    window.location.reload();
});
