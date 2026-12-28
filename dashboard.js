
/* =====================================
   KRYNT TRACK - DASHBOARD
===================================== */

// No-login local workspace. Keep the existing storage namespace for saved records.
const username = "Admin";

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
    support: "Support the Creator",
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
   PROFILE NAME & REQUIRED WALKTHROUGH
===================================== */
(function initializeFirstVisitExperience() {
    const nameKey = "kryntTrackProfileName";
    const tutorialDisabledKey = "kryntTrackTutorialDisabled";
    const nameOverlay = $("ktNameSetup");
    const nameForm = $("ktNameForm");
    const nameInput = $("ktNameInput");
    const tutorial = $("ktTutorial");
    const tutorialTitle = $("ktTutorialTitle");
    const tutorialText = $("ktTutorialText");
    const tutorialStep = $("ktTutorialStep");
    const tutorialProgress = $("ktTutorialProgress");
    const nextButton = $("ktTutorialNext");
    const skipButton = $("ktTutorialSkip");
    const tutorialToggle = $("ktTutorialEnabled");
    const greeting = $("welcomeName");
    let spotlight = null;
    let highlighted = null;
    const steps = [
        { page: "overview", target: "#overview .stats-grid", title: "Your Overview", text: "This is your financial snapshot. Check your total balance, income, expenses, savings goals, and debt summaries here." },
        { page: "banks", target: '.nav-item[data-page="banks"]', title: "Digital Banks", text: "Open Digital Banks to manage your wallets and accounts. Select an account to view its activity and record transactions.", sidebar: true },
        { page: "history", target: '.nav-item[data-page="history"]', title: "Transaction History", text: "Review your recorded income and expenses here. Use this section to keep track of where your money goes.", sidebar: true },
        { page: "goals", target: '.nav-item[data-page="goals"]', title: "Savings Goals", text: "Create a savings target, add money as you save, and monitor your progress and remaining amount.", sidebar: true },
        { page: "debts", target: '.nav-item[data-page="debts"]', title: "Debt Tracker", text: "Record money you owe or money owed to you, then track payments and remaining balances.", sidebar: true },
        { page: "settings", target: '.nav-item[data-page="settings"]', title: "Settings & Backups", text: "Customize your theme and profile picture, manage the Quick Tutorial, and back up or restore your Personal Mode data.", sidebar: true }
    ];
    let currentStep = 0;
    function showGreeting(name) {
        if (greeting) greeting.textContent = "Welcome, " + name + "!";
    }
    function tutorialIsEnabled() {
        try { return localStorage.getItem(tutorialDisabledKey) !== "true"; } catch (error) { return true; }
    }
    function syncTutorialToggle() {
        if (tutorialToggle) tutorialToggle.checked = tutorialIsEnabled();
    }
    function clearHighlight() {
        if (highlighted) highlighted.classList.remove("kt-tour-target");
        highlighted = null;
        if (spotlight) spotlight.remove();
        spotlight = null;
    }
    function closeTutorial() {
        if (window.visualViewport) {
            window.visualViewport.removeEventListener("resize", positionHighlight);
            window.visualViewport.removeEventListener("scroll", positionHighlight);
        }
        clearHighlight();
        if (tutorial) { tutorial.hidden = true; tutorial.style.display = "none"; }
        if (sidebar) sidebar.classList.remove("open");
        document.body.classList.remove("kt-tour-active");
    }
    function positionHighlight() {
        if (!highlighted || !spotlight) return;
        const rect = highlighted.getBoundingClientRect();
        const pad = 8;
        const left = Math.max(8, Math.min(window.innerWidth - 8, rect.left - pad));
        const top = Math.max(8, Math.min(window.innerHeight - 8, rect.top - pad));
        const right = Math.max(left + 1, Math.min(window.innerWidth - 8, rect.right + pad));
        const bottom = Math.max(top + 1, Math.min(window.innerHeight - 8, rect.bottom + pad));
        spotlight.style.left = left + "px";
        spotlight.style.top = top + "px";
        spotlight.style.width = (right - left) + "px";
        spotlight.style.height = (bottom - top) + "px";
    }
    function highlightCurrentStep() {
        clearHighlight();
        const step = steps[currentStep];
        if (typeof showPage === "function") showPage(step.page);
        const touchLayout = window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 900;
        if (step.sidebar && sidebar && touchLayout) sidebar.classList.add("open");
        const target = document.querySelector(step.target);
        if (!target) return;
        highlighted = target;
        target.classList.add("kt-tour-target");
        spotlight = document.createElement("div");
        spotlight.className = "kt-tour-spotlight";
        spotlight.setAttribute("aria-hidden", "true");
        document.body.append(spotlight);
        positionHighlight();
        window.setTimeout(positionHighlight, 100);
        window.setTimeout(positionHighlight, 280);
        window.setTimeout(positionHighlight, 560);
        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", positionHighlight);
            window.visualViewport.addEventListener("scroll", positionHighlight);
        }
    }
    function startTutorial() {
        if (!tutorial || !tutorialIsEnabled()) return;
        currentStep = 0;
        document.body.classList.add("kt-tour-active");
        renderStep();
        tutorial.hidden = false;
        tutorial.style.display = "flex";
        if (nextButton) nextButton.focus();
    }
    function renderStep() {
        const step = steps[currentStep];
        tutorialTitle.textContent = step.title;
        tutorialText.textContent = step.text;
        tutorialStep.textContent = "QUICK TUTORIAL · " + (currentStep + 1) + " OF " + steps.length;
        tutorialProgress.style.width = ((currentStep + 1) / steps.length * 100) + "%";
        nextButton.textContent = currentStep === steps.length - 1 ? "Finish tutorial" : "Next";
        highlightCurrentStep();
    }
    if (tutorialToggle) {
        tutorialToggle.addEventListener("change", () => {
            try {
                if (tutorialToggle.checked) localStorage.removeItem(tutorialDisabledKey);
                else localStorage.setItem(tutorialDisabledKey, "true");
            } catch (error) {
                alert("Unable to save this preference in your browser.");
                syncTutorialToggle();
                return;
            }
            if (!tutorialToggle.checked) closeTutorial();
        });
    }
    syncTutorialToggle();
    let savedName = "";
    try { savedName = (localStorage.getItem(nameKey) || "").trim(); } catch (error) {}
    if (savedName) {
        showGreeting(savedName);
        startTutorial();
    } else if (nameOverlay && nameForm && nameInput) {
        nameOverlay.hidden = false;
        nameOverlay.style.display = "flex";
        nameInput.focus();
        nameForm.addEventListener("submit", event => {
            event.preventDefault();
            const name = nameInput.value.trim().replace(/\s+/g, " ");
            if (!name) { nameInput.focus(); return; }
            try { localStorage.setItem(nameKey, name); } catch (error) {
                alert("Unable to save your username in this browser. Please check your browser storage settings.");
                return;
            }
            showGreeting(name);
            nameOverlay.hidden = true;
            nameOverlay.style.display = "none";
            startTutorial();
        });
    }
    window.addEventListener("resize", positionHighlight);
    window.addEventListener("scroll", positionHighlight, true);
    if (nextButton) nextButton.addEventListener("click", () => {
        if (currentStep < steps.length - 1) {
            currentStep++;
            renderStep();
        } else closeTutorial();
    });
    if (skipButton) skipButton.addEventListener("click", closeTutorial);
})();


/* SUPPORT THE CREATOR */
const copyGcashButton = $("copyGcashNumber");
if (copyGcashButton) {
    copyGcashButton.addEventListener("click", async () => {
        const number = "09939891747";
        try {
            await navigator.clipboard.writeText(number);
            copyGcashButton.textContent = "Copied!";
            window.setTimeout(() => { copyGcashButton.textContent = "Copy GCash Number"; }, 1800);
        } catch (error) {
            window.prompt("Copy this GCash number:", number);
        }
    });
}

/* =====================================
   RESET ALL KRYNTTRACK DATA
===================================== */
const resetPersonalButton = $("resetPersonalDataButton");
if (resetPersonalButton) {
    resetPersonalButton.addEventListener("click", () => {
        const first = confirm("RESET ALL KRYNTTRACK DATA? This permanently deletes ALL Personal Mode and Business Mode records, your profile picture, username, theme preference, and saved Terms acceptance. You will be returned to the Welcome page and must set up your username and complete the tutorial again.");
        if (!first) return;
        const second = prompt('To confirm, type RESET ALL');
        if (second !== "RESET ALL") {
            if (second !== null) alert("Reset cancelled. The confirmation text did not match.");
            return;
        }

        try {
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith("kryntTrack")) keysToRemove.push(key);
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));
        } catch (error) {
            alert("The reset could not be completed because browser storage is unavailable.");
            return;
        }

        alert("All KryntTrack data has been reset. You will now return to the Welcome page.");
        window.location.replace("index.html");
    });
}

/* Wallet transactions are managed exclusively by accounts.js.
   Keeping a second form handler here caused duplicate/unassigned history entries. */

/* =====================================
   SAVINGS GOALS
===================================== */

const goalForm = $("goalForm");
const goalPhotoInput = $("goalPhoto");
const goalPhotoPreview = $("goalPhotoPreview");
let selectedGoalPhoto = "";

function readGoalPhoto(file) {
    return new Promise((resolve, reject) => {
        if (!file) return resolve("");
        if (!file.type.startsWith("image/")) return reject(new Error("Choose a valid image file."));
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("The selected photo could not be read."));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error("The selected photo could not be opened."));
            image.onload = () => {
                const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.width * scale));
                canvas.height = Math.max(1, Math.round(image.height * scale));
                const context = canvas.getContext("2d");
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.78));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

if (goalPhotoInput) {
    goalPhotoInput.addEventListener("change", async () => {
        const file = goalPhotoInput.files && goalPhotoInput.files[0];
        try {
            selectedGoalPhoto = await readGoalPhoto(file);
            if (goalPhotoPreview) {
                goalPhotoPreview.src = selectedGoalPhoto;
                goalPhotoPreview.hidden = !selectedGoalPhoto;
            }
        } catch (error) {
            selectedGoalPhoto = "";
            goalPhotoInput.value = "";
            if (goalPhotoPreview) goalPhotoPreview.hidden = true;
            alert(error.message || "Unable to use that photo.");
        }
    });
}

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
            photo: selectedGoalPhoto,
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
        selectedGoalPhoto = "";
        if (goalPhotoPreview) {
            goalPhotoPreview.src = "";
            goalPhotoPreview.hidden = true;
        }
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

const compactGoalStyle = document.createElement("style");
compactGoalStyle.textContent = `
.goal-summary-list{display:grid;gap:12px}
.goal-summary-card{display:block;border:1px solid var(--border-color,rgba(255,255,255,.1));border-radius:15px;background:var(--card-bg,rgba(255,255,255,.025));overflow:hidden}
.goal-summary-toggle{display:block;width:100%;padding:16px;text-align:left;color:inherit;background:transparent;border:0;cursor:pointer}
.goal-preview-photo{display:block;width:112px;height:112px;max-width:100%;object-fit:cover;object-position:center;border-radius:10px;margin:0 0 14px}
.goal-summary-heading,.goal-summary-amounts{display:flex;justify-content:space-between;align-items:center;gap:12px}
.goal-summary-heading strong{font-size:15px}
.goal-summary-percent{font-size:12px;font-weight:800;color:var(--accent,#a78bfa)}
.goal-summary-amounts{margin:13px 0;justify-content:flex-start;gap:34px}
.goal-summary-amounts>span{display:grid;gap:4px}
.goal-summary-amounts small{font-size:11px;opacity:.65}
.goal-summary-amounts strong{font-size:14px}
.goal-summary-card .goal-progress{margin:0}
.goal-summary-remaining{margin-top:9px;font-size:12px;font-weight:700}
.goal-summary-arrow{display:block;margin-top:12px;font-size:11px;opacity:.65}
.goal-expanded-details{padding:0 16px 16px}
.goal-expanded-details[hidden]{display:none}
.goal-expanded-details .goal-photo{max-width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin:4px 0 14px}
.goal-expanded-details .record-list{margin-top:8px}
.goal-history-heading{display:block;margin-top:18px}
.goal-summary-card.expanded{border-color:rgba(168,85,247,.4)}
`;
document.head.appendChild(compactGoalStyle);

function renderGoals() {
    const list = $("goalsList");
    const overview = $("overviewGoals");

    function createGoalItem(goal, allowActions = true) {
        const saved = Math.max(0, Number(goal.saved || 0));
        const target = Math.max(0, Number(goal.target || 0));
        const remaining = Math.max(0, target - saved);
        const percentage = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;

        const item = document.createElement("article");
        item.className = "goal-summary-card";
        item.setAttribute("aria-label", goal.name + " savings goal");

        const summary = document.createElement("button");
        summary.type = "button";
        summary.className = "goal-summary-toggle";
        summary.setAttribute("aria-expanded", "false");

        if (goal.photo) {
            const previewPhoto = document.createElement("img");
            previewPhoto.className = "goal-preview-photo";
            previewPhoto.src = goal.photo;
            previewPhoto.alt = goal.name + " goal preview";
            previewPhoto.loading = "lazy";
            summary.appendChild(previewPhoto);
        }

        const heading = document.createElement("div");
        heading.className = "goal-summary-heading";
        const title = document.createElement("strong");
        title.textContent = goal.name;
        const percent = document.createElement("span");
        percent.className = "goal-summary-percent";
        percent.textContent = percentage + "%";
        heading.append(title, percent);

        const amounts = document.createElement("div");
        amounts.className = "goal-summary-amounts";
        const current = document.createElement("span");
        current.innerHTML = "<small>Current amount</small>";
        const currentValue = document.createElement("strong");
        currentValue.textContent = money(saved);
        current.appendChild(currentValue);

        const targetAmount = document.createElement("span");
        targetAmount.innerHTML = "<small>Goal</small>";
        const targetValue = document.createElement("strong");
        targetValue.textContent = money(target);
        targetAmount.appendChild(targetValue);
        amounts.append(current, targetAmount);

        const progress = document.createElement("div");
        progress.className = "goal-progress";
        const bar = document.createElement("span");
        bar.style.width = percentage + "%";
        progress.appendChild(bar);

        const remainingLine = document.createElement("div");
        remainingLine.className = "goal-summary-remaining";
        remainingLine.textContent = remaining > 0 ? money(remaining) + " left to reach your goal" : "Goal achieved!";

        const arrow = document.createElement("span");
        arrow.className = "goal-summary-arrow";
        arrow.textContent = "View details";
        summary.append(heading, amounts, progress, remainingLine, arrow);

        const details = document.createElement("div");
        details.className = "goal-expanded-details";
        details.hidden = true;

        if (goal.targetDate) {
            const deadline = new Date(goal.targetDate + "T00:00:00");
            const dateLabel = deadline.toLocaleDateString("en-PH", {year:"numeric",month:"short",day:"numeric"});
            const today = new Date();
            today.setHours(0,0,0,0);
            const daysLeft = Math.max(1, Math.ceil((deadline.getTime()-today.getTime())/86400000));
            const daily = remaining / daysLeft;
            const plan = document.createElement("div");
            plan.className = "goal-target-plan";
            [["Daily",daily],["Weekly",daily*7],["Monthly",daily*(365.2425/12)]].forEach(([label,amount])=>{
                const cell=document.createElement("div");
                cell.className="goal-plan-cell";
                const caption=document.createElement("span");
                caption.textContent=label;
                const value=document.createElement("strong");
                value.textContent=money(remaining<=0?0:amount);
                cell.append(caption,value);
                plan.appendChild(cell);
            });
            const deadlineLabel=document.createElement("small");
            deadlineLabel.className="goal-plan-deadline";
            deadlineLabel.textContent=remaining<=0?"Goal achieved • Target date: "+dateLabel:"Suggested savings to reach your goal by "+dateLabel;
            plan.appendChild(deadlineLabel);
            details.appendChild(plan);
        }

        if (allowActions) {
            const controls = document.createElement("div");
            controls.className = "record-actions";
            controls.style.flexWrap = "wrap";
            const add = document.createElement("button");
            add.className = "primary-button";
            add.type = "button";
            add.textContent = "Add Savings";
            add.addEventListener("click", event => { event.stopPropagation(); recordGoalTransaction(goal.id, "deposit"); });
            const withdraw = document.createElement("button");
            withdraw.className = "delete-button";
            withdraw.type = "button";
            withdraw.textContent = "Withdraw";
            withdraw.disabled = saved <= 0;
            withdraw.addEventListener("click", event => { event.stopPropagation(); recordGoalTransaction(goal.id, "withdraw"); });
            const remove = document.createElement("button");
            remove.className = "delete-button";
            remove.type = "button";
            remove.textContent = "Delete Goal";
            remove.addEventListener("click", event => { event.stopPropagation(); deleteGoal(goal.id); });
            controls.append(add,withdraw,remove);
            details.appendChild(controls);

            const historyHeading=document.createElement("strong");
            historyHeading.className="goal-history-heading";
            historyHeading.textContent="Savings Transaction History";
            details.appendChild(historyHeading);
            const history=document.createElement("div");
            history.className="record-list";
            const entries=Array.isArray(goal.history)?goal.history:[];
            if(!entries.length){
                const empty=document.createElement("small");
                empty.textContent="No savings transactions yet.";
                history.appendChild(empty);
            } else {
                entries.forEach(entry=>{
                    const row=document.createElement("div");
                    row.className="record-item";
                    const main=document.createElement("div");
                    main.className="record-main";
                    const entryTitle=document.createElement("strong");
                    entryTitle.textContent=entry.type==="deposit"?"Savings Added":entry.type==="withdraw"?"Withdrawal":"Initial Savings";
                    const entryDate=document.createElement("small");
                    entryDate.textContent=new Date(entry.date).toLocaleString("en-US",{month:"short",day:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:true,timeZone:"Asia/Manila"})+(entry.description?" • "+entry.description:"");
                    main.append(entryTitle,entryDate);
                    const amount=document.createElement("span");
                    amount.className="record-amount "+(entry.type==="withdraw"?"expense-amount":"income-amount");
                    amount.textContent=(entry.type==="withdraw"?"-":"+")+money(entry.amount);
                    row.append(main,amount);
                    history.appendChild(row);
                });
            }
            details.appendChild(history);
        }

        summary.addEventListener("click",()=>{
            const expanded=!item.classList.contains("expanded");
            item.classList.toggle("expanded",expanded);
            details.hidden=!expanded;
            summary.setAttribute("aria-expanded",String(expanded));
            arrow.textContent=expanded?"Hide details":"View details";
        });
        item.append(summary,details);
        return item;
    }

    if (list) {
        list.replaceChildren();
        if (!goals.length) {
            list.className = "empty-state";
            list.textContent = "No savings goals created yet.";
        } else {
            list.className = "goal-summary-list";
            goals.forEach(goal => list.appendChild(createGoalItem(goal)));
        }
    }
    if (overview) {
        overview.replaceChildren();
        if (!goals.length) {
            overview.className = "empty-state";
            overview.textContent = "No savings goals yet.";
        } else {
            overview.className = "goal-summary-list";
            goals.slice(0,3).forEach(goal => overview.appendChild(createGoalItem(goal,false)));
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
                date.textContent = new Date(payment.date).toLocaleString("en-US", { month:"short", day:"numeric", year:"numeric", hour:"2-digit", minute:"2-digit", hour12:true, timeZone:"Asia/Manila" }) +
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
   PERSONAL MODE BACKUP & RESTORE
===================================== */
(function initializeBackupRestore() {
    const accountKey = "kryntTrackAccounts_" + username;
    const keys = {
        accounts: accountKey,
        transactions: "kryntTrackTransactions",
        goals: "kryntTrackGoals",
        debts: "kryntTrackDebts",
        theme: "kryntTrackTheme",
        profilePicture: "kryntTrackProfilePicture"
    };

    const status = $("backupStatus");
    const downloadButton = $("downloadBackupButton");
    const restoreInput = $("restoreBackupInput");

    function readValue(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch {
            return fallback;
        }
    }

    function setStatus(message, isError = false) {
        if (!status) return;
        status.textContent = message;
        status.style.color = isError ? "#ef4444" : "";
    }

    if (downloadButton) {
        downloadButton.addEventListener("click", () => {
            try {
                const backup = {
                    app: "KryntTrack",
                    format: "krynttrack-personal-backup",
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    username,
                    data: {
                        accounts: readValue(keys.accounts, []),
                        transactions: readValue(keys.transactions, []),
                        goals: readValue(keys.goals, []),
                        debts: readValue(keys.debts, []),
                        theme: readValue(keys.theme, "default"),
                        profilePicture: readValue(keys.profilePicture, "")
                    }
                };

                const blob = new Blob([JSON.stringify(backup, null, 2)], {
                    type: "application/json"
                });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                const date = new Date().toISOString().slice(0, 10);
                link.href = url;
                link.download = "KryntTrack-Personal-Backup-" + date + ".json";
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
                setStatus("Backup downloaded successfully.");
            } catch (error) {
                console.error("KryntTrack backup failed:", error);
                setStatus("Unable to create the backup. Please try again.", true);
            }
        });
    }

    if (restoreInput) {
        restoreInput.addEventListener("change", () => {
            const file = restoreInput.files && restoreInput.files[0];
            if (!file) return;

            if (file.size > 25 * 1024 * 1024) {
                setStatus("This backup is too large. The maximum file size is 25 MB.", true);
                restoreInput.value = "";
                return;
            }

            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const backup = JSON.parse(String(reader.result || ""));
                    const data = backup && backup.data;
                    const valid = backup &&
                        backup.app === "KryntTrack" &&
                        backup.format === "krynttrack-personal-backup" &&
                        backup.version === 1 &&
                        data &&
                        Array.isArray(data.accounts) &&
                        Array.isArray(data.transactions) &&
                        Array.isArray(data.goals) &&
                        Array.isArray(data.debts) &&
                        (data.theme === "default" || data.theme === "pink") &&
                        (typeof data.profilePicture === "string" && data.profilePicture.length <= 7000000);

                    if (!valid) {
                        throw new Error("The selected file is not a valid KryntTrack backup.");
                    }

                    const source = backup.username ? " from " + backup.username : "";
                    const confirmed = window.confirm(
                        "Restore this KryntTrack backup" + source + "?\n\n" +
                        "This will replace the current Personal Mode accounts, transactions, " +
                        "savings goals, debts, and theme on this device. Business Mode data " +
                        "will not be changed. Make a backup of your current data first if needed."
                    );
                    if (!confirmed) {
                        setStatus("Restore cancelled.");
                        return;
                    }

                    localStorage.setItem(keys.accounts, JSON.stringify(data.accounts));
                    localStorage.setItem(keys.transactions, JSON.stringify(data.transactions));
                    localStorage.setItem(keys.goals, JSON.stringify(data.goals));
                    localStorage.setItem(keys.debts, JSON.stringify(data.debts));
                    localStorage.setItem(keys.theme, data.theme);
                    if (data.profilePicture) localStorage.setItem(keys.profilePicture, data.profilePicture);
                    else localStorage.removeItem(keys.profilePicture);

                    setStatus("Backup restored. Refreshing your dashboard...");
                    window.setTimeout(() => window.location.reload(), 700);
                } catch (error) {
                    console.error("KryntTrack restore failed:", error);
                    setStatus(error.message || "Could not restore this backup file.", true);
                } finally {
                    restoreInput.value = "";
                }
            };
            reader.onerror = () => {
                setStatus("Could not read the selected file.", true);
                restoreInput.value = "";
            };
            reader.readAsText(file);
        });
    }
})();

/* =====================================
   ACCOUNT PROFILE PICTURE
===================================== */
function initializeProfilePicture() {
    const storageKey = "kryntTrackProfilePicture";
    const input = $("profilePictureInput");
    const image = $("profilePictureImage");
    const initial = $("profilePictureInitial");
    const remove = $("removeProfilePictureButton");
    const status = $("profilePictureStatus");
    if (!input || !image || !initial || !remove) return;

    function render(src) {
        if (src) {
            image.src = src;
            image.hidden = false;
            initial.hidden = true;
        } else {
            image.removeAttribute("src");
            image.hidden = true;
            initial.hidden = false;
        }
    }
    try { render(localStorage.getItem(storageKey) || ""); } catch (error) { render(""); }

    input.addEventListener("change", () => {
        const file = input.files && input.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            if (status) status.textContent = "Please choose an image file.";
            input.value = "";
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            if (status) status.textContent = "Image is too large. Choose a picture under 5 MB.";
            input.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = String(reader.result || "");
            try {
                localStorage.setItem(storageKey, dataUrl);
                render(dataUrl);
                if (status) status.textContent = "Profile picture saved on this device.";
            } catch (error) {
                if (status) status.textContent = "Could not save this picture. Try a smaller image.";
            }
        };
        reader.onerror = () => { if (status) status.textContent = "Could not read that image."; };
        reader.readAsDataURL(file);
        input.value = "";
    });

    remove.addEventListener("click", () => {
        try {
            localStorage.removeItem(storageKey);
            render("");
            if (status) status.textContent = "Profile picture removed.";
        } catch (error) {
            if (status) status.textContent = "Could not remove the picture.";
        }
    });
}

initializeProfilePicture();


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