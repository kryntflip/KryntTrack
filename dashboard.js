
/* =====================================
   KRYNT TRACK - DASHBOARD
===================================== */

// Protect the dashboard
if (sessionStorage.getItem("kryntTrackLoggedIn") !== "true") {
    window.location.replace("index.html");
}

const username = sessionStorage.getItem("kryntTrackUsername") || "Admin";

const $ = (id) => document.getElementById(id);

const money = (amount) =>
    "₱" + Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

function readStorage(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function saveStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

let transactions = readStorage("kryntTrackTransactions");
let goals = readStorage("kryntTrackGoals");


/* =====================================
   ACCOUNT DISPLAY
===================================== */

if ($("displayUsername")) $("displayUsername").textContent = username;
if ($("settingsUsername")) $("settingsUsername").textContent = username;
if ($("user-avatar")) $("user-avatar").textContent = username.charAt(0).toUpperCase();

const avatar = document.querySelector(".user-avatar");
if (avatar) avatar.textContent = username.charAt(0).toUpperCase();

if ($("currentDate")) {
    $("currentDate").textContent = new Date().toLocaleDateString("en-PH", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}


/* =====================================
   SIDEBAR NAVIGATION
===================================== */

const sidebar = $("sidebar");
const menuButton = $("menuButton");
const pageTitle = $("pageTitle");

const pageNames = {
    overview: "Overview",
    banks: "Digital Banks",
    rates: "Interest Rates",
    products: "Financial Products",
    calculators: "Calculators",
    transactions: "Income & Expenses",
    goals: "Savings Goals",
    settings: "Settings"
};

function showPage(page) {
    if (!pageNames[page]) return;

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === page);
    });

    document.querySelectorAll(".nav-item[data-page]").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });

    if (pageTitle) pageTitle.textContent = pageNames[page];

    if (sidebar) sidebar.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

if (menuButton && sidebar) {
    menuButton.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}

document.addEventListener("click", event => {
    if (
        window.innerWidth <= 900 &&
        sidebar &&
        !sidebar.contains(event.target) &&
        menuButton &&
        !menuButton.contains(event.target)
    ) {
        sidebar.classList.remove("open");
    }
});


/* =====================================
   LOG OUT
===================================== */

function logout() {
    sessionStorage.removeItem("kryntTrackLoggedIn");
    sessionStorage.removeItem("kryntTrackUsername");
    window.location.replace("index.html");
}

if ($("logoutButton")) {
    $("logoutButton").addEventListener("click", logout);
}

if ($("settingsLogoutButton")) {
    $("settingsLogoutButton").addEventListener("click", logout);
}


/* =====================================
   TRANSACTION MANAGEMENT
===================================== */

const transactionForm = $("transactionForm");

if (transactionForm) {
    transactionForm.addEventListener("submit", event => {
        event.preventDefault();

        const type = $("transactionType").value;
        const description = $("transactionDescription").value.trim();
        const amount = Number($("transactionAmount").value);

        if (!description || !Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid description and amount.");
            return;
        }

        transactions.unshift({
            id: Date.now(),
            type,
            description,
            amount,
            date: new Date().toISOString()
        });

        saveStorage("kryntTrackTransactions", transactions);

        transactionForm.reset();
        renderDashboard();
    });
}

function deleteTransaction(id) {
    if (!confirm("Delete this transaction?")) return;

    transactions = transactions.filter(item => item.id !== id);
    saveStorage("kryntTrackTransactions", transactions);
    renderDashboard();
}

function renderTransactions() {
    const history = $("transactionHistory");
    const recent = $("recentTransactions");

    const createItem = (item, showDelete = false) => {
        const row = document.createElement("div");
        row.className = "record-item";

        const main = document.createElement("div");
        main.className = "record-main";

        const title = document.createElement("strong");
        title.textContent = item.description;

        const date = document.createElement("small");
        date.textContent = new Date(item.date).toLocaleString("en-PH");

        main.append(title, date);

        const actions = document.createElement("div");
        actions.className = "record-actions";

        const amount = document.createElement("span");
        const isIncome = item.type === "income";

        amount.className = "record-amount " +
            (isIncome ? "income-amount" : "expense-amount");

        amount.textContent = (isIncome ? "+" : "-") + money(item.amount);

        actions.appendChild(amount);

        if (showDelete) {
            const remove = document.createElement("button");
            remove.className = "delete-button";
            remove.textContent = "Delete";
            remove.addEventListener("click", () => deleteTransaction(item.id));
            actions.appendChild(remove);
        }

        row.append(main, actions);
        return row;
    };

    if (history) {
        history.replaceChildren();

        if (!transactions.length) {
            history.className = "empty-state";
            history.textContent = "No transactions recorded yet.";
        } else {
            history.className = "record-list";
            transactions.forEach(item => history.appendChild(createItem(item, true)));
        }
    }

    if (recent) {
        recent.replaceChildren();

        if (!transactions.length) {
            recent.className = "empty-state";
            recent.textContent = "No transactions recorded yet.";
        } else {
            recent.className = "record-list";
            transactions.slice(0, 5).forEach(item => {
                recent.appendChild(createItem(item));
            });
        }
    }
}


/* =====================================
   SAVINGS GOALS
===================================== */

const goalForm = $("goalForm");

if (goalForm) {
    goalForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("goalName").value.trim();
        const target = Number($("goalTarget").value);
        const saved = Number($("goalSaved").value);

        if (
            !name ||
            !Number.isFinite(target) ||
            !Number.isFinite(saved) ||
            target <= 0 ||
            saved < 0 ||
            saved > target
        ) {
            alert("Enter a valid goal. Initial savings cannot exceed the target.");
            return;
        }

        goals.unshift({
            id: Date.now(),
            name,
            target,
            saved
        });

        saveStorage("kryntTrackGoals", goals);

        goalForm.reset();
        $("goalSaved").value = "0";

        renderDashboard();
    });
}

function updateGoal(id) {
    const goal = goals.find(item => item.id === id);
    if (!goal) return;

    const answer = prompt(
        "Enter your new total savings for " + goal.name + ":",
        String(goal.saved)
    );

    if (answer === null) return;

    const amount = Number(answer);

    if (!Number.isFinite(amount) || amount < 0 || amount > goal.target) {
        alert("Enter an amount between ₱0 and " + money(goal.target) + ".");
        return;
    }

    goal.saved = amount;
    saveStorage("kryntTrackGoals", goals);
    renderDashboard();
}

function deleteGoal(id) {
    if (!confirm("Delete this savings goal?")) return;

    goals = goals.filter(item => item.id !== id);
    saveStorage("kryntTrackGoals", goals);
    renderDashboard();
}

function renderGoals() {
    const list = $("goalsList");
    const overview = $("overviewGoals");

    function createGoalItem(goal, allowActions = true) {
        const percentage = Math.min(
            100,
            Math.round((goal.saved / goal.target) * 100)
        );

        const item = document.createElement("div");
        item.className = "record-item";

        const content = document.createElement("div");
        content.className = "record-main";

        const title = document.createElement("strong");
        title.textContent = goal.name;

        const detail = document.createElement("small");
        detail.textContent = money(goal.saved) + " saved of " + money(goal.target);

        const progress = document.createElement("div");
        progress.className = "goal-progress";

        const bar = document.createElement("span");
        bar.style.width = percentage + "%";
        progress.appendChild(bar);

        const percent = document.createElement("div");
        percent.className = "goal-percentage";
        percent.textContent = percentage + "% completed";

        content.append(title, detail, progress, percent);
        item.appendChild(content);

        if (allowActions) {
            const actions = document.createElement("div");
            actions.className = "record-actions";

            const update = document.createElement("button");
            update.className = "delete-button";
            update.textContent = "Update";
            update.addEventListener("click", () => updateGoal(goal.id));

            const remove = document.createElement("button");
            remove.className = "delete-button";
            remove.textContent = "Delete";
            remove.addEventListener("click", () => deleteGoal(goal.id));

            actions.append(update, remove);
            item.appendChild(actions);
        }

        return item;
    }

    if (list) {
        list.replaceChildren();

        if (!goals.length) {
            list.className = "empty-state";
            list.textContent = "No savings goals created yet.";
        } else {
            list.className = "record-list";
            goals.forEach(goal => list.appendChild(createGoalItem(goal)));
        }
    }

    if (overview) {
        overview.replaceChildren();

        if (!goals.length) {
            overview.className = "empty-state";
            overview.textContent = "No savings goals yet.";
        } else {
            overview.className = "record-list";
            goals.slice(0, 3).forEach(goal => {
                overview.appendChild(createGoalItem(goal, false));
            });
        }
    }
}


/* =====================================
   DASHBOARD TOTALS
===================================== */

function renderDashboard() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + Number(item.amount), 0);

    const balance = income - expenses;

    if ($("totalBalance")) $("totalBalance").textContent = money(balance);
    const accountKey = "kryntTrackAccounts_" + username;
    let accountTotal = 0;
    try {
        const storedAccounts = JSON.parse(localStorage.getItem(accountKey)) || [];
        accountTotal = storedAccounts.reduce((sum, item) => sum + Number(item.balance || 0), 0);
    } catch (_) {}
    if ($("overviewTotalBalance")) $("overviewTotalBalance").textContent = money(accountTotal);
    if ($("totalIncome")) $("totalIncome").textContent = money(income);
    if ($("totalExpenses")) $("totalExpenses").textContent = money(expenses);
    if ($("totalGoals")) $("totalGoals").textContent = goals.length;

    renderTransactions();
    renderGoals();
}


/* =====================================
   INITIALIZE
===================================== */

const flipInner = $("overviewFlipInner");
if ($("flipToBalance") && flipInner) {
    $("flipToBalance").addEventListener("click", () => flipInner.classList.add("is-flipped"));
}
if ($("flipToAccounts") && flipInner) {
    $("flipToAccounts").addEventListener("click", () => flipInner.classList.remove("is-flipped"));
}

renderDashboard();
showPage("overview");
