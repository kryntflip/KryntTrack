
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
    history: "Transaction History",
    goals: "Savings Goals",
    debts: "Debt Tracker",
    faq: "Frequently Asked Questions",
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
   RESET PERSONAL MODE DATA
===================================== */
const resetPersonalButton = $("resetPersonalDataButton");
if (resetPersonalButton) {
    resetPersonalButton.addEventListener("click", () => {
        const first = confirm("Reset ALL Personal Mode data? This permanently deletes your wallets, wallet transactions, and savings goals. Business Mode data will stay untouched.");
        if (!first) return;
        const second = prompt('To confirm, type RESET PERSONAL');
        if (second !== "RESET PERSONAL") {
            if (second !== null) alert("Reset cancelled. The confirmation text did not match.");
            return;
        }

        const accountKey = "kryntTrackAccounts_" + username;
        localStorage.removeItem(accountKey);
        localStorage.removeItem("kryntTrackTransactions");
        localStorage.removeItem("kryntTrackGoals");
        localStorage.removeItem("kryntTrackDebts");
        alert("Personal Mode data has been reset. Business Mode data was not changed.");
        window.location.reload();
    });
}

/* Wallet transactions are managed exclusively by accounts.js.
   Keeping a second form handler here caused duplicate/unassigned history entries. */

/* =====================================
   SAVINGS GOALS
===================================== */

const goalForm = $("goalForm");

// Give older goals a one-time opening entry so their existing saved balance
// remains intact while all future changes are recorded individually.
goals.forEach(goal => {
    if (!Array.isArray(goal.history)) {
        goal.history = [];
        if (Number(goal.saved) > 0) {
            goal.history.push({
                id: "opening-" + goal.id,
                type: "initial",
                amount: Number(goal.saved),
                date: new Date().toISOString(),
                description: "Existing savings balance"
            });
        }
    }
});

function persistGoals() {
    saveStorage("kryntTrackGoals", goals);
}

persistGoals();

if (goalForm) {
    goalForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("goalName").value.trim();
        const target = Number($("goalTarget").value);
        const saved = Number($("goalSaved").value);
        const targetDate = $("goalTargetDate").value;
        const targetDay = targetDate ? new Date(targetDate + "T00:00:00") : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (
            !name ||
            !Number.isFinite(target) ||
            !Number.isFinite(saved) ||
            target <= 0 ||
            saved < 0 ||
            saved > target ||
            !targetDay || Number.isNaN(targetDay.getTime()) || targetDay <= today
        ) {
            alert("Enter a valid goal, initial savings, and a target date in the future.");
            return;
        }

        const goal = {
            id: Date.now(),
            name,
            target,
            targetDate,
            saved: 0,
            history: []
        };

        if (saved > 0) {
            goal.history.push({
                id: Date.now() + "-initial",
                type: "initial",
                amount: saved,
                date: new Date().toISOString(),
                description: "Initial savings"
            });
            goal.saved = saved;
        }

        goals.unshift(goal);
        persistGoals();

        goalForm.reset();
        $("goalSaved").value = "0";
        renderDashboard();
    });
}

function recordGoalTransaction(id, type) {
    const goal = goals.find(item => String(item.id) === String(id));
    if (!goal) return;

    const label = type === "deposit" ? "Add savings" : "Withdraw savings";
    const answer = prompt(label + " for " + goal.name + ". Enter amount (₱):");
    if (answer === null) return;

    const amount = Number(answer);
    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount greater than ₱0.");
        return;
    }

    if (type === "deposit" && goal.saved + amount > goal.target) {
        alert("That amount exceeds your remaining goal target of " + money(goal.target - goal.saved) + ".");
        return;
    }

    if (type === "withdraw" && amount > goal.saved) {
        alert("You cannot withdraw more than the amount saved in this goal.");
        return;
    }

    const description = prompt("Add a note for this transaction (optional):", "") || "";

    if (!Array.isArray(goal.history)) goal.history = [];

    goal.history.unshift({
        id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        type,
        amount,
        description: description.trim(),
        date: new Date().toISOString()
    });

    goal.saved += type === "deposit" ? amount : -amount;
    persistGoals();
    renderDashboard();
}

function deleteGoal(id) {
    if (!confirm("Delete this savings goal and its transaction history?")) return;

    goals = goals.filter(item => String(item.id) !== String(id));
    persistGoals();
    renderDashboard();
}

const goalCheerMessages = [
    "You're doing amazing. Keep going!",
    "Every peso brings you closer!",
    "Small steps, big dreams!",
    "Your future self will thank you.",
    "Stay consistent. You've got this!",
    "Look at you building your dreams!",
    "Progress is progress, no matter how small.",
    "Keep saving. You're stronger than your excuses!",
    "One deposit closer to your goal!",
    "Believe in your goal and keep moving!"
];

let goalCheerTimerStarted = false;

function startGoalCheerRotation() {
    if (goalCheerTimerStarted) return;
    goalCheerTimerStarted = true;

    window.setInterval(() => {
        document.querySelectorAll("[data-goal-cheer]").forEach(element => {
            const current = element.textContent;
            let next = current;
            while (goalCheerMessages.length > 1 && next === current) {
                next = goalCheerMessages[Math.floor(Math.random() * goalCheerMessages.length)];
            }
            element.textContent = next;
        });
    }, 5000);
}

const goalCheerStyle = document.createElement("style");
goalCheerStyle.textContent = `
    .goal-progress-cheer-row {
        display: flex;
        align-items: center;
        gap: 14px;
        width: 100%;
        margin-top: 8px;
        flex-wrap: wrap;
    }
    .goal-progress-group {
        flex: 1 1 220px;
        min-width: 0;
    }
    .goal-progress-group .goal-progress { margin-top: 0; }
    .goal-cheer-message {
        flex: 0 1 220px;
        padding: 10px 13px;
        border: 1px solid rgba(168,85,247,.28);
        border-radius: 12px;
        background: rgba(126,34,206,.12);
        color: #e9d5ff;
        font-size: 12.5px;
        line-height: 1.45;
        text-align: center;
        transition: opacity .2s ease;
    }
    @media (max-width: 600px) {
        .goal-cheer-message { flex-basis: 100%; text-align: left; }
    }
`;
document.head.appendChild(goalCheerStyle);
startGoalCheerRotation();

function renderGoals() {
    const list = $("goalsList");
    const overview = $("overviewGoals");

    function createGoalItem(goal, allowActions = true) {
        const percentage = Math.min(
            100,
            Math.round((Number(goal.saved || 0) / Number(goal.target || 1)) * 100)
        );

        const item = document.createElement("div");
        item.className = "record-item";
        item.style.alignItems = "flex-start";

        const content = document.createElement("div");
        content.className = "record-main";
        content.style.width = "100%";

        const title = document.createElement("strong");
        title.textContent = goal.name;

        const detail = document.createElement("small");
        const remaining = Math.max(0, Number(goal.target || 0) - Number(goal.saved || 0));
        detail.textContent = money(goal.saved) + " saved of " + money(goal.target);

        const targetPlan = document.createElement("div");
        targetPlan.className = "goal-target-plan";
        if (goal.targetDate) {
            const deadline = new Date(goal.targetDate + "T00:00:00");
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const daysLeft = Math.ceil((deadline.getTime() - today.getTime()) / 86400000);
            const dateLabel = deadline.toLocaleDateString("en-PH", { year:"numeric", month:"short", day:"numeric" });
            if (remaining <= 0) {
                targetPlan.textContent = "Target date: " + dateLabel + " • Goal achieved!";
            } else if (daysLeft <= 0) {
                targetPlan.textContent = "Target date: " + dateLabel + " • Deadline reached. " + money(remaining) + " still needed.";
            } else {
                const daily = remaining / daysLeft;
                const weekly = daily * 7;
                const monthly = daily * (365.2425 / 12);
                targetPlan.textContent = "Target date: " + dateLabel + " (" + daysLeft + " days left) • Save " +
                    money(daily) + " / day • " + money(weekly) + " / week • " + money(monthly) + " / month";
            }
        } else {
            targetPlan.textContent = "No target date set. Edit this goal's target date to see a savings plan.";
        }

        const progress = document.createElement("div");
        progress.className = "goal-progress";

        const bar = document.createElement("span");
        bar.style.width = percentage + "%";
        progress.appendChild(bar);

        const percent = document.createElement("div");
        percent.className = "goal-percentage";
        percent.textContent = percentage + "% completed";

        const progressAndCheer = document.createElement("div");
        progressAndCheer.className = "goal-progress-cheer-row";

        const progressGroup = document.createElement("div");
        progressGroup.className = "goal-progress-group";
        progressGroup.append(progress, percent);

        const cheer = document.createElement("div");
        cheer.className = "goal-cheer-message";
        cheer.dataset.goalCheer = String(goal.id);
        cheer.textContent = goalCheerMessages[Math.floor(Math.random() * goalCheerMessages.length)];

        progressAndCheer.append(progressGroup, cheer);
        content.append(title, detail, targetPlan, progressAndCheer);

        if (allowActions) {
            const controls = document.createElement("div");
            controls.className = "record-actions";
            controls.style.flexWrap = "wrap";

            const add = document.createElement("button");
            add.className = "primary-button";
            add.type = "button";
            add.textContent = "Add Savings";
            add.addEventListener("click", () => recordGoalTransaction(goal.id, "deposit"));

            const withdraw = document.createElement("button");
            withdraw.className = "delete-button";
            withdraw.type = "button";
            withdraw.textContent = "Withdraw";
            withdraw.disabled = Number(goal.saved || 0) <= 0;
            withdraw.addEventListener("click", () => recordGoalTransaction(goal.id, "withdraw"));

            const remove = document.createElement("button");
            remove.className = "delete-button";
            remove.type = "button";
            remove.textContent = "Delete Goal";
            remove.addEventListener("click", () => deleteGoal(goal.id));

            controls.append(add, withdraw, remove);
            content.appendChild(controls);

            const historyHeading = document.createElement("strong");
            historyHeading.textContent = "Savings Transaction History";
            historyHeading.style.display = "block";
            historyHeading.style.marginTop = "18px";
            content.appendChild(historyHeading);

            const history = document.createElement("div");
            history.className = "record-list";
            history.style.marginTop = "8px";

            const entries = Array.isArray(goal.history) ? goal.history : [];
            if (!entries.length) {
                const empty = document.createElement("small");
                empty.textContent = "No savings transactions yet. Add savings to start the history.";
                history.appendChild(empty);
            } else {
                entries.forEach(entry => {
                    const row = document.createElement("div");
                    row.className = "record-item";

                    const main = document.createElement("div");
                    main.className = "record-main";

                    const entryTitle = document.createElement("strong");
                    entryTitle.textContent =
                        entry.type === "deposit" ? "Savings Added" :
                        entry.type === "withdraw" ? "Withdrawal" : "Initial Savings";

                    const entryDate = document.createElement("small");
                    entryDate.textContent = new Date(entry.date).toLocaleString("en-PH") +
                        (entry.description ? " • " + entry.description : "");

                    main.append(entryTitle, entryDate);

                    const entryAmount = document.createElement("span");
                    entryAmount.className = "record-amount " +
                        (entry.type === "withdraw" ? "expense-amount" : "income-amount");
                    entryAmount.textContent =
                        (entry.type === "withdraw" ? "-" : "+") + money(entry.amount);

                    row.append(main, entryAmount);
                    history.appendChild(row);
                });
            }

            content.appendChild(history);
        }

        item.appendChild(content);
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
   PERSONAL DEBT TRACKER
===================================== */
let debts = readStorage("kryntTrackDebts");

function saveDebts() {
    saveStorage("kryntTrackDebts", debts);
}

function debtRemaining(debt) {
    const paid = (Array.isArray(debt.payments) ? debt.payments : [])
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    return Math.max(0, Number(debt.amount || 0) - paid);
}

const debtForm = $("debtForm");
const debtProvider = $("debtProvider");
const debtOtherGroup = $("debtOtherGroup");
const debtPaymentType = $("debtPaymentType");
const debtInstallmentMonthsGroup = $("debtInstallmentMonthsGroup");
const debtMonthlyPaymentGroup = $("debtMonthlyPaymentGroup");
function updateDebtPaymentFields() {
    const installment = debtPaymentType && debtPaymentType.value === "installment";
    if (debtInstallmentMonthsGroup) debtInstallmentMonthsGroup.hidden = !installment;
    if (debtMonthlyPaymentGroup) debtMonthlyPaymentGroup.hidden = !installment;
    if ($("debtInstallmentMonths")) $("debtInstallmentMonths").required = !!installment;
    if ($("debtMonthlyPayment")) $("debtMonthlyPayment").required = !!installment;
}
if (debtPaymentType) {
    debtPaymentType.addEventListener("change", updateDebtPaymentFields);
    updateDebtPaymentFields();
}
if (debtProvider && debtOtherGroup) {
    debtProvider.addEventListener("change", () => {
        const isOther = debtProvider.value === "Other";
        debtOtherGroup.hidden = !isOther;
        const customName = $("debtPerson");
        if (customName) customName.required = isOther;
        if (!isOther && customName) customName.value = "";
    });
}
if (debtForm) {
    debtForm.addEventListener("submit", event => {
        event.preventDefault();
        const direction = $("debtDirection").value;
        const provider = debtProvider ? debtProvider.value : "";
        const customName = $("debtPerson") ? $("debtPerson").value.trim() : "";
        const person = provider === "Other" ? customName : provider;
        const amount = Number($("debtAmount").value);
        const dueDate = $("debtDueDate").value;
        const note = $("debtNote").value.trim();
        const paymentType = debtPaymentType ? debtPaymentType.value : "one-time";
        const installmentMonths = paymentType === "installment" ? Number($("debtInstallmentMonths").value) : null;
        const monthlyPayment = paymentType === "installment" ? Number($("debtMonthlyPayment").value) : null;
        if (!provider || (provider === "Other" && !customName) || !Number.isFinite(amount) || amount <= 0) {
            alert("Choose a lender or platform, enter a name for Other / Personal, and provide a valid amount.");
            return;
        }
        if (paymentType === "installment" && (!Number.isInteger(installmentMonths) || installmentMonths < 1 || !Number.isFinite(monthlyPayment) || monthlyPayment <= 0)) {
            alert("Enter a valid number of months and a monthly payment greater than ₱0.");
            return;
        }
        debts.unshift({
            id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
            direction, provider, person, amount, dueDate, note, paymentType,
            installmentMonths, monthlyPayment,
            createdAt: new Date().toISOString(),
            payments: []
        });
        saveDebts();
        debtForm.reset();
        if (debtOtherGroup) debtOtherGroup.hidden = true;
        updateDebtPaymentFields();
        if ($("debtPerson")) $("debtPerson").required = false;
        renderDebts();
    });
}

function recordDebtPayment(id) {
    const debt = debts.find(item => String(item.id) === String(id));
    if (!debt) return;
    const remaining = debtRemaining(debt);
    if (remaining <= 0) return;
    const amountText = prompt("Enter payment amount (₱). Remaining balance: " + money(remaining));
    if (amountText === null) return;
    const amount = Number(amountText);
    if (!Number.isFinite(amount) || amount <= 0 || amount > remaining) {
        alert("Enter an amount greater than ₱0 and no more than the remaining balance.");
        return;
    }
    const note = prompt("Payment note (optional):", "") || "";
    if (!Array.isArray(debt.payments)) debt.payments = [];
    debt.payments.unshift({
        id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        amount, note: note.trim(), date: new Date().toISOString()
    });
    saveDebts();
    renderDebts();
}

function deleteDebt(id) {
    if (!confirm("Delete this debt record and its payment history?")) return;
    debts = debts.filter(item => String(item.id) !== String(id));
    saveDebts();
    renderDebts();
}

function renderDebts() {
    const list = $("debtsList");
    const owedTotal = debts.filter(item => item.direction === "owe")
        .reduce((sum, item) => sum + debtRemaining(item), 0);
    const receivableTotal = debts.filter(item => item.direction === "owed")
        .reduce((sum, item) => sum + debtRemaining(item), 0);
    if ($("debtOwedTotal")) $("debtOwedTotal").textContent = money(owedTotal);
    if ($("debtReceivableTotal")) $("debtReceivableTotal").textContent = money(receivableTotal);
    if ($("overviewDebtOwed")) $("overviewDebtOwed").textContent = money(owedTotal);
    if ($("overviewDebtReceivable")) $("overviewDebtReceivable").textContent = money(receivableTotal);
    if (!list) return;
    list.replaceChildren();
    if (!debts.length) {
        list.className = "empty-state";
        list.textContent = "No debt records yet. Add a record above to get started.";
        return;
    }
    list.className = "record-list";
    debts.forEach(debt => {
        const remaining = debtRemaining(debt);
        const paid = Number(debt.amount) - remaining;
        const card = document.createElement("article");
        card.className = "debt-card";
        const top = document.createElement("div");
        top.className = "debt-card-top";
        const info = document.createElement("div");
        info.className = "record-main";
        const title = document.createElement("strong");
        title.textContent = debt.person;
        const meta = document.createElement("small");
        meta.textContent = (debt.direction === "owe" ? "You owe" : "Owed to you") +
            (debt.dueDate ? " • Due " + new Date(debt.dueDate + "T00:00:00").toLocaleDateString("en-PH") : "") +
            (debt.paymentType === "installment" ? " • Installment plan" : " • One-time payment");
        info.append(title, meta);
        const status = document.createElement("span");
        status.className = "debt-status " + (remaining <= 0 ? "settled" : "pending");
        status.textContent = remaining <= 0 ? "Settled" : "Outstanding";
        top.append(info, status);
        const amounts = document.createElement("div");
        amounts.className = "debt-amounts";
        amounts.textContent = "Remaining: " + money(remaining) + " • Paid: " + money(paid) + " • Total: " + money(debt.amount);
        card.append(top, amounts);
        if (debt.paymentType === "installment") {
            const plan = document.createElement("small");
            plan.className = "debt-note debt-installment-plan";
            plan.textContent = "Installment plan: " + Number(debt.installmentMonths || 0) +
                " months × " + money(debt.monthlyPayment || 0) + " per month" +
                " • Planned total: " + money(Number(debt.installmentMonths || 0) * Number(debt.monthlyPayment || 0));
            card.appendChild(plan);
        }
        if (debt.note) {
            const note = document.createElement("small");
            note.className = "debt-note";
            note.textContent = debt.note;
            card.appendChild(note);
        }
        const actions = document.createElement("div");
        actions.className = "record-actions debt-actions";
        if (remaining > 0) {
            const pay = document.createElement("button");
            pay.type = "button";
            pay.className = "primary-button";
            pay.textContent = debt.direction === "owe" ? "Record Payment" : "Record Collection";
            pay.addEventListener("click", () => recordDebtPayment(debt.id));
            actions.appendChild(pay);
        }
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete-button";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteDebt(debt.id));
        actions.appendChild(remove);
        card.appendChild(actions);
        const payments = Array.isArray(debt.payments) ? debt.payments : [];
        if (payments.length) {
            const heading = document.createElement("strong");
            heading.className = "debt-history-title";
            heading.textContent = "Payment History";
            card.appendChild(heading);
            const history = document.createElement("div");
            history.className = "record-list debt-payment-list";
            payments.forEach(payment => {
                const item = document.createElement("div");
                item.className = "record-item";
                const paymentInfo = document.createElement("div");
                paymentInfo.className = "record-main";
                const paymentTitle = document.createElement("strong");
                paymentTitle.textContent = debt.direction === "owe" ? "Payment made" : "Payment collected";
                const date = document.createElement("small");
                date.textContent = new Date(payment.date).toLocaleString("en-PH") +
                    (payment.note ? " • " + payment.note : "");
                paymentInfo.append(paymentTitle, date);
                const value = document.createElement("span");
                value.className = "record-amount income-amount";
                value.textContent = money(payment.amount);
                item.append(paymentInfo, value);
                history.appendChild(item);
            });
            card.appendChild(history);
        }
        list.appendChild(card);
    });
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
    if ($("totalIncome")) $("totalIncome").textContent = money(income);
    if ($("totalExpenses")) $("totalExpenses").textContent = money(expenses);
    if ($("totalGoals")) $("totalGoals").textContent = goals.length;

    const overviewOwed = debts.filter(item => item.direction === "owe")
        .reduce((sum, item) => sum + debtRemaining(item), 0);
    const overviewReceivable = debts.filter(item => item.direction === "owed")
        .reduce((sum, item) => sum + debtRemaining(item), 0);
    if ($("overviewDebtOwed")) $("overviewDebtOwed").textContent = money(overviewOwed);
    if ($("overviewDebtReceivable")) $("overviewDebtReceivable").textContent = money(overviewReceivable);

    renderTransactions();
    renderGoals();
}



/* =====================================
   DASHBOARD THEME
===================================== */
function initializeDashboardTheme() {
    const storageKey = "kryntTrackTheme";
    const storedTheme = localStorage.getItem(storageKey);
    const savedTheme = storedTheme === "pink" ? "pink" : "default";
    const choices = document.querySelectorAll('input[name="dashboardTheme"]');

    function finishThemeChange(selected, save) {
        document.body.dataset.theme = selected;
        const logo = document.querySelector(".sidebar-logo img");
        if (logo) {
            logo.src = selected === "pink" ? "assets/logos/krynttrack-pink.svg" : "assets/logos/krynttrack.svg";
            logo.alt = selected === "pink" ? "KryntTrack pink logo" : "KryntTrack logo";
        }
        choices.forEach(choice => { choice.checked = choice.value === selected; });
        if (save) {
            try { localStorage.setItem(storageKey, selected); } catch (error) {}
        }
    }

    function applyTheme(theme, save = true) {
        const selected = theme === "pink" ? "pink" : "default";
        if (selected === "pink" && document.body.dataset.theme !== "pink" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const bloom = document.createElement("div");
            bloom.id = "pinkBloomTransition";
            bloom.setAttribute("aria-hidden", "true");
            const particleCount = 110;
            for (let index = 0; index < particleCount; index += 1) {
                const particle = document.createElement("span");
                const angle = (Math.PI * 2 * index / particleCount) + (Math.random() - 0.5) * 0.34;
                const distance = 36 + Math.random() * Math.hypot(window.innerWidth, window.innerHeight) * 0.88;
                const size = 2 + Math.random() * 3.5;
                particle.className = "krynt-pink-particle";
                particle.style.setProperty("--particle-x", Math.cos(angle) * distance + "px");
                particle.style.setProperty("--particle-y", Math.sin(angle) * distance + "px");
                particle.style.setProperty("--particle-size", size + "px");
                particle.style.setProperty("--particle-delay", (Math.random() * 0.08) + "s");
                particle.style.setProperty("--particle-rotate", (Math.random() * 240 - 120) + "deg");
                particle.style.setProperty("--particle-radius", Math.random() > 0.25 ? "50%" : "2px");
                particle.style.setProperty("--particle-color", ["rgba(235,112,163,.76)", "rgba(255,190,214,.88)", "rgba(208,91,145,.66)"][index % 3]);
                bloom.appendChild(particle);
            }
            const magicWash = document.createElement("div");
            magicWash.id = "pinkMagicWash";
            magicWash.setAttribute("aria-hidden", "true");
            document.body.appendChild(magicWash);
            document.body.appendChild(bloom);
            /* Apply the pink palette immediately beneath the moving purple-pink magic veil. */
            finishThemeChange(selected, save);
            choices.forEach(choice => { choice.checked = choice.value === selected; });
            bloom.addEventListener("animationend", event => {
                if (event.target !== bloom || event.animationName !== "kryntParticleReveal") return;
                bloom.remove();
            });
            magicWash.addEventListener("animationend", event => {
                if (event.target === magicWash && event.animationName === "kryntMagicBlend") magicWash.remove();
            });
            return;
        }
        finishThemeChange(selected, save);
    }

    choices.forEach(choice => {
        choice.addEventListener("change", () => {
            if (choice.checked) applyTheme(choice.value);
        });
    });

    applyTheme(savedTheme, false);
}

initializeDashboardTheme();

/* =====================================
   INITIALIZE
===================================== */

renderDashboard();
showPage("overview");


/* =====================================
   KRYNT BOT FINANCIAL CHEERS + INTERACTIONS
===================================== */
(function initializeKryntBot() {
    const messageElement = $("kryntBotMessage");
    const botCard = $("kryntBotCard");
    if (!messageElement || !botCard) return;

    const cheers = [
        "Small steps today build a stronger financial future.",
        "Every peso you save is a win. Keep going!",
        "A budget gives every peso a purpose.",
        "Track it today, thank yourself tomorrow.",
        "You are in control of your money, one choice at a time.",
        "Saving a little consistently can grow into something big.",
        "Before you spend, ask: does this support my goals?",
        "Your future self will appreciate today's smart choices.",
        "Progress matters more than perfection. Keep showing up!",
        "Know where your money goes, and tell it where to grow.",
        "A thoughtful plan can make payday last longer.",
        "Celebrate every debt payment. You're moving forward!",
        "Needs first, wants planned, goals protected.",
        "A little emergency fund can bring a lot of peace.",
        "Compare prices. Give your hard-earned money more value.",
        "Review your transactions and stay one step ahead.",
        "You don't need to save big. You need to start.",
        "Make your money choices match what matters most.",
        "One less impulse purchase can mean one step closer to a goal.",
        "Keep your goals visible and your progress steady!"
    ];

    let lastIndex = -1;
    let talkingTimer;
    function showNextCheer() {
        let nextIndex = Math.floor(Math.random() * cheers.length);
        while (cheers.length > 1 && nextIndex === lastIndex) {
            nextIndex = Math.floor(Math.random() * cheers.length);
        }
        lastIndex = nextIndex;
        messageElement.textContent = cheers[nextIndex];
        botCard.classList.remove("is-talking");
        void botCard.offsetWidth;
        botCard.classList.add("is-talking");
        window.clearTimeout(talkingTimer);
        talkingTimer = window.setTimeout(() => botCard.classList.remove("is-talking"), 1500);
    }

    botCard.addEventListener("click", showNextCheer);
    botCard.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showNextCheer();
        }
    });

    showNextCheer();
    window.setInterval(showNextCheer, 10000);
})();
