
/* =====================================
   KRYNT TRACK - DASHBOARD
===================================== */

// Usernames are display labels only. Authenticated finance data is keyed by UID.
const username = sessionStorage.getItem("kryntTrackUsername") || "Guest";
const accountStorageKey = window.KryntAuthUserId
    ? "kryntTrackAccounts_UID_" + window.KryntAuthUserId
    : "kryntTrackAccounts_" + username;

const $ = (id) => document.getElementById(id);

const currencyCode = () => window.ktGetCurrency ? window.ktGetCurrency() : "PHP";
const money = (amount) =>
    window.ktFormatMoney ? window.ktFormatMoney(amount) : currencyCode()+" " + Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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
let selectedGoalId = null;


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
const sidebarBackdrop = $("sidebarBackdrop");
const pageTitle = $("pageTitle");

function setSidebarOpen(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("open", Boolean(open));
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle("visible", Boolean(open));
    if (menuButton) menuButton.setAttribute("aria-expanded", open ? "true" : "false");
}

const pageNames = {
    overview: "Home",
    newsfeed: "Newsfeed",
    accounts: "Accounts",
    history: "Transaction History",
    subscriptions: "Subscription Tracker",
    "other-tracker": "Other Tracker",
    goals: "Savings Goals",
    debts: "Debt Tracker",
    support: "Premium",
    admin: "Admin Panel",
    reviews: "Rate KryntTrack",
    settings: "Profile",
    customization: "Super Krynt Skins",
    suggestions: "Suggestions",
};

const DASHBOARD_BUILD = "20270101-calculator-referral-removal-1";
const DASHBOARD_PAGE_KEY = "kryntTrackCurrentPage";
const DASHBOARD_BUILD_KEY = "kryntTrackDashboardBuild";
const dashboardHasUpdate = sessionStorage.getItem(DASHBOARD_BUILD_KEY) !== DASHBOARD_BUILD;
if (dashboardHasUpdate) {
    sessionStorage.setItem(DASHBOARD_BUILD_KEY, DASHBOARD_BUILD);
}
function showPage(page) {
    // Feature modules may register their page sections after this script loads.
    const targetSection = document.getElementById(page);
    if (!pageNames[page] && !targetSection) return;
    if (page === "admin" && window.KryntAuthRole !== "Admin") {
        page = "overview";
    }
    sessionStorage.setItem(DASHBOARD_PAGE_KEY, page);

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === page);
    });

    document.querySelectorAll(".nav-item").forEach(button => button.classList.remove("active"));
    document.querySelectorAll(".nav-item[data-page]").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });

    document.querySelectorAll("[data-page]").forEach(button => {
        if (button.dataset.page === page) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    });

    if (pageTitle) {
        pageTitle.textContent = pageNames[page] || page.split("-").map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(" ");
    }

    setSidebarOpen(false);
}

// Delegation supports navigation buttons injected by feature modules after startup.
document.addEventListener("click", event => {
    const button = event.target.closest("[data-page]");
    if (!button || button.disabled) return;
    const page = button.dataset.page;
    if (!page) return;
    event.preventDefault();
    showPage(page);
});

if (menuButton && sidebar) {
    menuButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        setSidebarOpen(!sidebar.classList.contains("open"));
    });
}

if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));
}

 // Touch gestures for the slide-in navigation drawer.
let ktTouchStartX = 0, ktTouchStartY = 0, ktTouchStartedAtEdge = false;
document.addEventListener("touchstart", event => {
    const touch = event.touches && event.touches[0];
    if (!touch) return;
    ktTouchStartX = touch.clientX;
    ktTouchStartY = touch.clientY;
    ktTouchStartedAtEdge = touch.clientX <= 28;
}, { passive: true });
document.addEventListener("touchend", event => {
    const touch = event.changedTouches && event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - ktTouchStartX;
    const dy = touch.clientY - ktTouchStartY;
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    if (dx > 0 && ktTouchStartedAtEdge) setSidebarOpen(true);
    else if (dx < 0 && sidebar?.classList.contains("open")) setSidebarOpen(false);
}, { passive: true });

let ktLastContentTap = 0;
const ktMainContent = document.querySelector(".main-content");
ktMainContent?.addEventListener("click", event => {
    if (!sidebar?.classList.contains("open") || event.target.closest(".menu-button")) return;
    const now = Date.now();
    if (now - ktLastContentTap < 360) setSidebarOpen(false);
    ktLastContentTap = now;
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setSidebarOpen(false);
});


/* PUBLIC WEBSITE RATINGS */
(() => {
    const form = $("websiteRatingForm");
    if (!form) return;
    const starWrap = $("websiteRatingStars");
    const ratingValue = $("websiteRatingValue");
    const commentInput = $("websiteRatingComment");
    const status = $("websiteRatingStatus");
    const list = $("websiteRatingList");
    const summary = $("websiteRatingSummary");
    const submit = $("websiteRatingSubmit");
    const client = window.KryntAuth?.client;
    const guestMode = localStorage.getItem("kryntTrackAccessMode") === "guest";
    let selectedStars = 0;
    let loaded = false;
    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
        "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    })[char]);

    function paintStars() {
        starWrap.querySelectorAll("[data-rating]").forEach(button => {
            const value = Number(button.dataset.rating);
            button.style.color = value <= selectedStars ? "#f5b301" : "var(--muted)";
            button.style.borderColor = value <= selectedStars ? "#f5b301" : "var(--border)";
            button.setAttribute("aria-pressed", value === selectedStars ? "true" : "false");
        });
        ratingValue.value = selectedStars ? String(selectedStars) : "";
    }
    starWrap.addEventListener("click", event => {
        const button = event.target.closest("[data-rating]");
        if (!button) return;
        selectedStars = Number(button.dataset.rating);
        paintStars();
    });

    async function loadReviews() {
        if (!client) {
            summary.textContent = "Public reviews are temporarily unavailable.";
            list.innerHTML = '<p style="color:var(--muted);">Please refresh and try again.</p>';
            return;
        }
        summary.textContent = "Loading public reviews…";
        try {
            const { data, error } = await client.from("kt_website_ratings")
                .select("id,user_id,username,stars,comment,created_at")
                .order("created_at", { ascending: false }).limit(100);
            if (error) throw error;
            const rows = data || [];
            if (!rows.length) {
                summary.textContent = "No reviews yet. Be the first to rate KryntTrack.";
                list.innerHTML = '<p style="color:var(--muted);">No community reviews yet.</p>';
            } else {
                const average = rows.reduce((sum, row) => sum + Number(row.stars), 0) / rows.length;
                summary.textContent = average.toFixed(1) + " out of 5 stars · " + rows.length + (rows.length === 100 ? "+":"") + " recent review" + (rows.length === 1 ? "" : "s");
                list.innerHTML = rows.map(row => {
                    const date = new Date(row.created_at).toLocaleDateString("en-PH", {year:"numeric",month:"short",day:"numeric"});
                    return '<article data-review-id="' + escapeHTML(row.id) + '" data-review-owner="' + (row.user_id ? escapeHTML(row.user_id) : 'guest') + '" style="border:1px solid var(--border);border-radius:12px;padding:14px;">' +
                        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
                        '<strong>' + escapeHTML(row.username || "KryntTrack User") + '</strong>' +
                        '<span style="color:#f5b301;letter-spacing:2px;" aria-label="' + Number(row.stars) + ' out of 5 stars">' + "★".repeat(Number(row.stars)) + "☆".repeat(5-Number(row.stars)) + '</span></div>' +
                        '<p data-review-comment style="white-space:pre-wrap;line-height:1.6;margin:10px 0;">' + escapeHTML(row.comment) + '</p>' +
                        '<small style="color:var(--muted);">' + escapeHTML(date) + '</small></article>';
                }).join("");
            }
            status.textContent = guestMode
                ? "You are rating as " + (sessionStorage.getItem("kryntTrackUsername") || "Guest") + ". You may submit multiple reviews."
                : "You may submit multiple reviews. Star ratings are permanent; you may edit or remove your own comment.";
            submit.disabled = false;
            submit.textContent = "Submit Rating";
            loaded = true;
        } catch (error) {
            summary.textContent = "Could not load public reviews.";
            list.textContent = error.message || "Please refresh and try again.";
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!client) { status.textContent = "Ratings are temporarily unavailable. Please try again later."; return; }
        const stars = selectedStars, comment = commentInput.value.trim();
        if (!stars) { status.textContent = "Please choose a star rating from 1 to 5."; return; }
        if (comment.length < 3 || comment.length > 1000) { status.textContent = "Your comment must be between 3 and 1,000 characters."; return; }
        submit.disabled = true;
        submit.textContent = "Submitting…";
        status.textContent = "Saving your public review…";
        try {
            if (guestMode) {
                const guestUsername = sessionStorage.getItem("kryntTrackUsername") || "Guest";
                let reviewUsername = guestUsername.trim() || "Guest";
                if (reviewUsername.toLowerCase() === "guest") {
                    const { count, error: countError } = await client.from("kt_website_ratings")
                        .select("id", { count: "exact", head: true }).is("user_id", null)
                        .like("username", "Guest (Review#%)");
                    if (countError) throw countError;
                    reviewUsername = "Guest (Review#" + ((count || 0) + 1) + ")";
                }
                const { error } = await client.rpc("kt_submit_guest_website_rating", {
                    p_username: reviewUsername, p_stars: stars, p_comment: comment, p_edit_token: (() => { let token = localStorage.getItem("ktGuestEditToken"); if (!token) { const bytes = new Uint8Array(32); crypto.getRandomValues(bytes); token = Array.from(bytes, value => value.toString(16).padStart(2, "0")).join(""); localStorage.setItem("ktGuestEditToken", token); } return token; })()
                });
                if (error) throw error;
                status.textContent = "Your rating has been published publicly as " + reviewUsername + ".";
            } else {
                const { data: sessionData, error: sessionError } = await client.auth.getSession();
                if (sessionError) throw sessionError;
                const userId = sessionData.session?.user?.id;
                if (!userId) throw new Error("Your session expired. Please sign in again.");
                const { error } = await client.from("kt_website_ratings").insert({ user_id: userId, stars, comment });
                if (error) throw error;
                status.textContent = "Your rating has been published. You can submit another review anytime.";
            }
            selectedStars = 0;
            commentInput.value = "";
            paintStars();
            await loadReviews();
        } catch (error) {
            status.textContent = error.message || "Unable to submit your rating. Please try again.";
        } finally {
            submit.disabled = false;
            submit.textContent = "Submit Rating";
        }
    });
    $("refreshWebsiteRatings")?.addEventListener("click", loadReviews);
    document.querySelector('[data-page="reviews"]')?.addEventListener("click", () => { if (!loaded) loadReviews(); });
    loadReviews();
    paintStars();
})();

/* SUPPORT THE CREATOR — reliable clipboard with a mobile-friendly fallback */
const copyGcashButton = $("copyGcashNumber");
if (copyGcashButton) {
    copyGcashButton.addEventListener("click", async () => {
        const number = "09939891747";
        const status = $("gcashCopyStatus");
        const originalLabel = "Copy GCash Number";
        const legacyCopy = () => {
            const field = document.createElement("textarea");
            field.value = number;
            field.setAttribute("readonly", "");
            field.style.position = "fixed";
            field.style.opacity = "0";
            field.style.pointerEvents = "none";
            document.body.appendChild(field);
            field.select();
            field.setSelectionRange(0, field.value.length);
            let copied = false;
            try { copied = document.execCommand("copy"); } catch (_) {}
            field.remove();
            return copied;
        };
        let copied = false;
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(number);
                copied = true;
            } else {
                copied = legacyCopy();
            }
        } catch (_) {
            copied = legacyCopy();
        }
        const label = copyGcashButton.querySelector("span:last-child");
        if (copied) {
            if (label) label.textContent = "Copied successfully";
            copyGcashButton.classList.add("is-copied");
            if (status) status.textContent = "GCash number copied. You can now paste it into your payment app.";
        } else {
            if (status) status.textContent = "Automatic copy was blocked. Use the prompt to copy the number.";
            window.prompt("Copy this GCash number:", number);
        }
        window.setTimeout(() => {
            if (label) label.textContent = originalLabel;
            copyGcashButton.classList.remove("is-copied");
        }, 2400);
    });
}

/* =====================================
   RESET PERSONAL MODE DATA ONLY
===================================== */
const resetPersonalButton = $("resetPersonalDataButton");
if (resetPersonalButton) {
    resetPersonalButton.addEventListener("click", async () => {
        const first = confirm("RESET PERSONAL MODE DATA? This permanently deletes ALL Personal Mode records from this device and your KryntTrack cloud account, including wallets, transactions, savings goals, debts, and Personal Mode settings. Business Mode data will be preserved.");
        if (!first) return;
        const second = prompt('To confirm, type RESET PERSONAL');
        if (second !== "RESET PERSONAL") {
            if (second !== null) alert("Reset cancelled. The confirmation text did not match.");
            return;
        }

        resetPersonalButton.disabled = true;
        const originalText = resetPersonalButton.textContent;
        resetPersonalButton.textContent = "Resetting...";
        try {
            if (!window.KryntAuth?.resetPersonalModeCloudData) {
                throw new Error("Account reset service is unavailable. Refresh the page and try again.");
            }
            await window.KryntAuth.resetPersonalModeCloudData();
            alert("Personal Mode data has been permanently reset from your device and cloud account. Business Mode data was preserved.");
            window.location.reload();
        } catch (error) {
            console.error("Personal Mode reset failed:", error);
            alert(error.message || "Personal Mode data could not be reset. Your data has not been intentionally changed.");
            resetPersonalButton.disabled = false;
            resetPersonalButton.textContent = originalText;
        }
    });
}

/* Wallet transactions are managed exclusively by accounts.js.
   Keeping a second form handler here caused duplicate/unassigned history entries. */

/* =====================================
   SAVINGS GOALS
===================================== */

const goalForm = $("goalForm");
const goalFormPanel = $("goalFormPanel");
const openGoalFormButton = $("openGoalForm");
const cancelGoalFormButton = $("cancelGoalForm");
function setGoalFormOpen(open) {
    if (goalFormPanel) goalFormPanel.hidden = !open;
    if (open && goalForm) {
        goalForm.scrollIntoView({ behavior: "smooth", block: "start" });
        $("goalName")?.focus({ preventScroll: true });
    }
}
openGoalFormButton?.addEventListener("click", () => setGoalFormOpen(true));
cancelGoalFormButton?.addEventListener("click", () => {
    goalForm?.reset();
    selectedGoalPhoto = "";
    if (goalPhotoPreview) { goalPhotoPreview.src = ""; goalPhotoPreview.hidden = true; }
    setGoalFormOpen(false);
});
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
        setGoalFormOpen(false);
        renderDashboard();
    });
}

function recordGoalTransaction(id, type) {
    const goal = goals.find(item => String(item.id) === String(id));
    if (!goal) return;

    const label = type === "deposit" ? "Add savings" : "Withdraw savings";
    const answer = prompt(label + " for " + goal.name + ". Enter amount (" + currencyCode() + "):");
    if (answer === null) return;

    const amount = Number(answer);
    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid amount greater than 0 (" + currencyCode() + ").");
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
    if (String(selectedGoalId) === String(id)) selectedGoalId = null;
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
.goal-summary-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
.goal-summary-card{box-shadow:0 8px 24px rgba(0,0,0,.10);transition:border-color .18s ease,transform .18s ease}
.goal-summary-card:hover{transform:translateY(-2px)}
.goal-summary-toggle{padding:17px}
.goal-summary-heading strong{font-size:16px;line-height:1.35}
.goal-summary-amounts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.goal-summary-amounts>span{padding:10px 12px;border:1px solid var(--border-color,rgba(255,255,255,.1));border-radius:10px;background:rgba(168,85,247,.045)}
.goal-summary-amounts small{font-size:10px;text-transform:uppercase;letter-spacing:.05em}
.goal-summary-amounts strong{font-size:14px;overflow-wrap:anywhere}
.goal-summary-remaining{font-size:11px;opacity:.8}
.goal-summary-arrow{margin-top:10px}
.goal-expanded-details{padding:0 17px 17px}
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
        details.hidden = !(allowActions && String(selectedGoalId) === String(goal.id));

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

        const isSelected = allowActions && String(selectedGoalId) === String(goal.id);
        if (isSelected) {
            item.classList.add("expanded");
            summary.setAttribute("aria-expanded", "true");
            arrow.textContent = "Goal details";
        }
        summary.addEventListener("click",()=>{
            if (allowActions) {
                selectedGoalId = goal.id;
                renderGoals();
                return;
            }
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
        } else if (selectedGoalId !== null) {
            const selectedGoal = goals.find(goal => String(goal.id) === String(selectedGoalId));
            if (!selectedGoal) {
                selectedGoalId = null;
                renderGoals();
                return;
            }
            list.className = "goal-detail-view";
            const back = document.createElement("button");
            back.type = "button";
            back.className = "secondary-button goal-back-button";
            back.textContent = "← All Savings Goals";
            back.addEventListener("click", () => {
                selectedGoalId = null;
                renderGoals();
            });
            list.append(back, createGoalItem(selectedGoal));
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
let editingDebtId = null;

function saveDebts() {
    saveStorage("kryntTrackDebts", debts);
}


function validDebtDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return false;
    const date = new Date(value + "T00:00:00");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function debtValidationErrors(debt) {
    const errors = [];
    const amount = Number(debt?.amount);
    const payments = Array.isArray(debt?.payments) ? debt.payments : [];
    const paid = payments.reduce((sum, payment) => sum + Number(payment?.amount || 0), 0);
    if (!["owe", "owed"].includes(debt?.direction)) errors.push("Debt direction is missing or invalid.");
    if (!String(debt?.provider || "").trim() || !String(debt?.person || "").trim()) errors.push("Lender or person name is missing.");
    if (!Number.isFinite(amount) || amount <= 0) errors.push("Total debt amount must be greater than 0 (" + currencyCode() + ").");
    if (payments.some(p => !Number.isFinite(Number(p?.amount)) || Number(p.amount) <= 0 || (p.lateFee != null && (!Number.isFinite(Number(p.lateFee)) || Number(p.lateFee) < 0)) || !p.date || Number.isNaN(new Date(p.date).getTime()))) errors.push("One or more payment entries are invalid.");
    if (paid > amount + 0.005) errors.push("Recorded payments exceed the total debt amount.");
    if (debt?.paymentType === "installment") {
        const months = Number(debt.installmentMonths), monthly = Number(debt.monthlyPayment);
        const dates = Array.isArray(debt.installmentDates) ? debt.installmentDates : [];
        if (!Number.isInteger(months) || months < 1 || !Number.isFinite(monthly) || monthly <= 0 || months * monthly + 0.005 < amount) errors.push("Installment amount and duration do not cover the total debt.");
        if (!Number.isInteger(Number(debt.installmentsPaid || 0)) || Number(debt.installmentsPaid || 0) < 0 || Number(debt.installmentsPaid || 0) > months) errors.push("Paid installment count is outside the payment plan.");
        if (dates.length !== months || dates.some((date, index) => !validDebtDate(date) || (index > 0 && date <= dates[index - 1]))) errors.push("Installment due dates are missing, invalid, or not in chronological order.");
        if (Number(debt.installmentsPaid || 0) * monthly > amount + 0.005) errors.push("Paid installments exceed the total debt amount.");
    } else if (debt?.paymentType !== "one-time") errors.push("Payment type is missing or invalid.");
    if (debt?.dueDate && !validDebtDate(debt.dueDate)) errors.push("Due date is invalid.");
    return errors;
}

function debtRemaining(debt) {
    const total = Number(debt?.amount);
    if (!Number.isFinite(total) || total < 0) return 0;
    const paid = (Array.isArray(debt.payments) ? debt.payments : [])
        .reduce((sum, payment) => sum + (Number.isFinite(Number(payment.amount)) ? Number(payment.amount) : 0), 0);
    return Math.max(0, total - paid);
}

const debtForm = $("debtForm");
const debtFormPanel = $("debtFormPanel");
const openDebtFormButton = $("openDebtForm");
const cancelDebtFormButton = $("cancelDebtForm");
function setDebtFormOpen(open) {
    if (debtFormPanel) debtFormPanel.hidden = !open;
    if (open && debtForm) {
        debtForm.scrollIntoView({ behavior: "smooth", block: "start" });
        $("debtDirection")?.focus({ preventScroll: true });
    }
}
openDebtFormButton?.addEventListener("click", () => setDebtFormOpen(true));
cancelDebtFormButton?.addEventListener("click", () => {
    editingDebtId = null;
    const heading = debtFormPanel?.querySelector(".panel-heading h3");
    if (heading) heading.textContent = "New Debt Record";
    const submit = debtForm?.querySelector('[type="submit"]');
    if (submit) submit.textContent = "Save Debt";
    debtForm?.reset();
    if (debtOtherGroup) debtOtherGroup.hidden = true;
    if ($("debtPerson")) $("debtPerson").required = false;
    if ($("debtDateMode")) $("debtDateMode").value = "monthly";
    if ($("debtCustomDatesGroup")) {
        $("debtCustomDatesGroup").hidden = true;
        $("debtCustomDatesGroup").replaceChildren();
    }
    updateDebtPaymentFields();
    setDebtFormOpen(false);
});
const debtProvider = $("debtProvider");
const debtOtherGroup = $("debtOtherGroup");
const debtPaymentType = $("debtPaymentType");
const debtInstallmentMonthsGroup = $("debtInstallmentMonthsGroup");
const debtMonthlyPaymentGroup = $("debtMonthlyPaymentGroup");
function updateDebtPaymentFields() {
    const installment = debtPaymentType && debtPaymentType.value === "installment";
    if (debtInstallmentMonthsGroup) debtInstallmentMonthsGroup.hidden = !installment;
    if (debtMonthlyPaymentGroup) debtMonthlyPaymentGroup.hidden = !installment;
    if ($("debtMonthsPaidGroup")) $("debtMonthsPaidGroup").hidden = !installment;
    if ($("debtPaymentDatesGroup")) $("debtPaymentDatesGroup").hidden = !installment;
    if ($("debtInstallmentMonths")) $("debtInstallmentMonths").required = !!installment;
    if ($("debtMonthlyPayment")) $("debtMonthlyPayment").required = !!installment;
    if ($("debtFirstDueDate")) $("debtFirstDueDate").required = !!installment;
    if ($("debtOneTimeDueDateGroup")) $("debtOneTimeDueDateGroup").hidden = !!installment;
}
function dateOnlyLocal(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}
function monthlyInstallmentDates(firstDate, count) {
    if (!firstDate || !Number.isInteger(count) || count < 1) return [];
    const [year, month, day] = firstDate.split("-").map(Number);
    return Array.from({ length: count }, (_, index) => {
        const monthIndex = month - 1 + index;
        const targetYear = year + Math.floor(monthIndex / 12);
        const targetMonth = monthIndex % 12;
        const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
        return dateOnlyLocal(new Date(targetYear, targetMonth, Math.min(day, lastDay)));
    });
}
function buildCustomInstallmentDateFields() {
    const group = $("debtCustomDatesGroup");
    if (!group) return;
    const count = Number($("debtInstallmentMonths")?.value || 0);
    const first = $("debtFirstDueDate")?.value || "";
    group.replaceChildren();
    if (!Number.isInteger(count) || count < 1 || count > 600 || !first) return;
    monthlyInstallmentDates(first, count).forEach((date, index) => {
        const wrap = document.createElement("div");
        wrap.className = "form-group";
        const label = document.createElement("label");
        label.textContent = "Installment " + (index + 1) + " due date";
        const input = document.createElement("input");
        input.type = "date";
        input.className = "debt-custom-installment-date";
        input.value = date;
        input.required = true;
        wrap.append(label, input);
        group.appendChild(wrap);
    });
}
$("debtDateMode")?.addEventListener("change", () => {
    const custom = $("debtDateMode").value === "custom";
    if ($("debtCustomDatesGroup")) $("debtCustomDatesGroup").hidden = !custom;
    if (custom) buildCustomInstallmentDateFields();
});
$("debtInstallmentMonths")?.addEventListener("input", buildCustomInstallmentDateFields);
$("debtFirstDueDate")?.addEventListener("change", buildCustomInstallmentDateFields);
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
        const paymentType = debtPaymentType ? debtPaymentType.value : "one-time";
        const installmentMonths = paymentType === "installment" ? Number($("debtInstallmentMonths").value) : null;
        const monthlyPayment = paymentType === "installment" ? Number($("debtMonthlyPayment").value) : null;
        const monthsAlreadyPaid = paymentType === "installment" ? Number($("debtMonthsPaid").value || 0) : 0;
        const installmentDates = paymentType === "installment"
            ? ($("debtDateMode")?.value === "custom"
                ? Array.from(document.querySelectorAll(".debt-custom-installment-date")).map(input => input.value.trim())
                : monthlyInstallmentDates($("debtFirstDueDate")?.value || "", installmentMonths))
            : [];
        const candidate = {
            id: editingDebtId || "new-debt", category: $("debtCategory")?.value || "credit", direction, provider, person, amount,
            dueDate: paymentType === "installment" ? (installmentDates[0] || "") : ($("debtDueDate").value || ""),
            note: $("debtNote").value.trim(), paymentType, installmentMonths, monthlyPayment,
            installmentDates, installmentsPaid: monthsAlreadyPaid,
            payments: editingDebtId ? (debts.find(d => String(d.id) === String(editingDebtId))?.payments || []) : []
        };
        const errors = debtValidationErrors(candidate);
        if (provider === "Other" && !customName) errors.unshift("Enter the person or company name.");
        if (errors.length) {
            alert("Invalid debt entry. Please correct these details before saving:

• " + errors.join("
• "));
            return;
        }
        if (editingDebtId) {
            const index = debts.findIndex(item => String(item.id) === String(editingDebtId));
            if (index < 0) { alert("This debt record could not be found. Please refresh and try again."); return; }
            debts[index] = { ...debts[index], ...candidate, id: debts[index].id, updatedAt: new Date().toISOString() };
        } else {
            candidate.id = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
            candidate.createdAt = new Date().toISOString();
            candidate.payments = Array.from({ length: monthsAlreadyPaid }, (_, index) => ({
                id: "prior-" + index + "-" + Date.now(),
                amount: Math.min(monthlyPayment, Math.max(0, amount - index * monthlyPayment)),
                lateFee: 0, note: "Previously paid installment " + (index + 1),
                date: installmentDates[index] + "T12:00:00"
            }));
            debts.unshift(candidate);
        }
        saveDebts();
        editingDebtId = null;
        debtForm.reset();
        if (debtOtherGroup) debtOtherGroup.hidden = true;
        if ($("debtPerson")) $("debtPerson").required = false;
        if ($("debtDateMode")) $("debtDateMode").value = "monthly";
        if ($("debtCustomDatesGroup")) { $("debtCustomDatesGroup").replaceChildren(); $("debtCustomDatesGroup").hidden = true; }
        updateDebtPaymentFields();
        const heading = debtFormPanel?.querySelector(".panel-heading h3");
        if (heading) heading.textContent = "New Debt Record";
        const submit = debtForm.querySelector('[type="submit"]');
        if (submit) submit.textContent = "Save Debt";
        setDebtFormOpen(false);
        renderDebts();
    });
}

function editDebt(id) {
    const debt = debts.find(item => String(item.id) === String(id));
    if (!debt) return;
    editingDebtId = debt.id;
    $("debtDirection").value = debt.direction || "owe";
    if ($("debtCategory")) $("debtCategory").value = debt.category || "credit";
    debtProvider.value = debt.provider || "";
    const known = Array.from(debtProvider.options).some(option => option.value === debt.provider);
    const other = debt.provider === "Other" || !known;
    if (other) debtProvider.value = "Other";
    debtOtherGroup.hidden = !other;
    $("debtPerson").required = other;
    $("debtPerson").value = other ? (debt.person || "") : "";
    $("debtAmount").value = debt.amount ?? "";
    debtPaymentType.value = debt.paymentType || "one-time";
    updateDebtPaymentFields();
    $("debtInstallmentMonths").value = debt.installmentMonths || "";
    $("debtMonthlyPayment").value = debt.monthlyPayment || "";
    $("debtMonthsPaid").value = debt.installmentsPaid || 0;
    if (debt.paymentType === "installment") {
        $("debtDateMode").value = "custom";
        $("debtFirstDueDate").value = debt.installmentDates?.[0] || "";
        buildCustomInstallmentDateFields();
        document.querySelectorAll(".debt-custom-installment-date").forEach((input, index) => input.value = debt.installmentDates?.[index] || "");
    } else {
        $("debtDueDate").value = debt.dueDate || "";
    }
    $("debtNote").value = debt.note || "";
    const heading = debtFormPanel?.querySelector(".panel-heading h3");
    if (heading) heading.textContent = "Edit Debt Record";
    const submit = debtForm.querySelector('[type="submit"]');
    if (submit) submit.textContent = "Save Changes";
    setDebtFormOpen(true);
}

function recordDebtPayment(id) {
    const debt = debts.find(item => String(item.id) === String(id));
    if (!debt) return;
    const remaining = debtRemaining(debt);
    if (remaining <= 0) return;
    const amountText = prompt("Enter payment amount (" + currencyCode() + "). Remaining balance: " + money(remaining));
    if (amountText === null) return;
    const amount = Number(amountText);
    if (!Number.isFinite(amount) || amount <= 0 || amount > remaining) {
        alert("Enter an amount greater than 0 (" + currencyCode() + ") and no more than the remaining balance.");
        return;
    }
    const lateFeeText = prompt("Late payment fee for this payment (" + currencyCode() + "). Enter 0 if none:", "0");
    if (lateFeeText === null) return;
    const lateFee = Number(lateFeeText);
    if (!Number.isFinite(lateFee) || lateFee < 0) { alert("Late payment fee must be 0 (" + currencyCode() + ") or a positive amount."); return; }
    const note = prompt("Payment note (optional):", "") || "";
    if (!Array.isArray(debt.payments)) debt.payments = [];
    debt.payments.unshift({
        id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        amount, lateFee, note: note.trim(), date: new Date().toISOString()
    });
    if (debt.paymentType === "installment" && Number(debt.monthlyPayment) > 0) {
        const totalPaid = debt.payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        debt.installmentsPaid = Math.min(Number(debt.installmentMonths || 0),
            Math.floor((totalPaid + 0.005) / Number(debt.monthlyPayment)));
    }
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
        list.textContent = "No debt records yet. Tap + to add your first record.";
        return;
    }
    list.className = "record-list";
    debts.forEach(debt => {
        const validationErrors = debtValidationErrors(debt);
        const invalid = validationErrors.length > 0;
        const remaining = debtRemaining(debt);
        const paid = (Array.isArray(debt.payments) ? debt.payments : []).reduce((sum, payment) => sum + (Number.isFinite(Number(payment.amount)) ? Number(payment.amount) : 0), 0);
        const card = document.createElement("article");
        card.className = "debt-card" + (invalid ? " debt-card-invalid" : "");
        const top = document.createElement("div");
        top.className = "debt-card-top";
        const info = document.createElement("div");
        info.className = "record-main";
        const title = document.createElement("strong");
        title.textContent = debt.person;
        const meta = document.createElement("small");
        const debtCategoryLabel = ({ credit: "Credit", loan: "Loan", payable: "Payable" })[debt.category] || "Credit";
        meta.textContent = debtCategoryLabel + " • " + (debt.direction === "owe" ? "You owe" : "Owed to you") +
            (debt.dueDate ? " • Due " + new Date(debt.dueDate + "T00:00:00").toLocaleDateString("en-PH") : "") +
            (debt.paymentType === "installment" ? " • Installment plan" : " • One-time payment");
        info.append(title, meta);
        const status = document.createElement("span");
        const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
        const nextInstallmentDate = debt.paymentType === "installment" && Array.isArray(debt.installmentDates)
            ? debt.installmentDates[Number(debt.installmentsPaid || 0)] : "";
        const daysUntilDue = nextInstallmentDate
            ? Math.ceil((new Date(nextInstallmentDate + "T00:00:00").getTime() - new Date(todayKey + "T00:00:00").getTime()) / 86400000)
            : null;
        const dueLabel = remaining <= 0 ? "Settled" :
            (nextInstallmentDate && daysUntilDue < 0 ? "Overdue" :
            (nextInstallmentDate && daysUntilDue === 0 ? "Due today" :
            (nextInstallmentDate && daysUntilDue <= 5 ? "Due soon" : "Outstanding")));
        status.className = "debt-status " + (remaining <= 0 ? "settled" : (dueLabel === "Overdue" ? "pending" : "pending"));
        status.textContent = dueLabel;
        top.append(info, status);
        const amounts = document.createElement("div");
        amounts.className = "debt-amounts";
        amounts.textContent = "Remaining: " + money(remaining) + " • Paid: " + money(paid) + " • Total: " + money(debt.amount);
        card.append(top, amounts);
        if (invalid) {
            const warning = document.createElement("p");
            warning.className = "debt-invalid-warning";
            warning.textContent = "Invalid entry — please edit this record. " + validationErrors.join(" ");
            card.appendChild(warning);
        }
        if (debt.paymentType === "installment") {
            const plan = document.createElement("small");
            plan.className = "debt-note debt-installment-plan";
            plan.textContent = "Installment plan: " + Number(debt.installmentMonths || 0) +
                " months × " + money(debt.monthlyPayment || 0) + " per month" +
                " • Paid months: " + Number(debt.installmentsPaid || 0) +
                " • Planned total: " + money(Number(debt.installmentMonths || 0) * Number(debt.monthlyPayment || 0)) +
                (nextInstallmentDate ? " • Next due: " + new Date(nextInstallmentDate + "T00:00:00").toLocaleDateString("en-PH") : "");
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
        if (remaining > 0 && !invalid) {
            const pay = document.createElement("button");
            pay.type = "button";
            pay.className = "primary-button";
            pay.textContent = debt.direction === "owe" ? "Record Payment" : "Record Collection";
            pay.addEventListener("click", () => recordDebtPayment(debt.id));
            actions.appendChild(pay);
        }
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "secondary-button";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editDebt(debt.id));
        actions.appendChild(edit);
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
                    (Number(payment.lateFee || 0) > 0 ? " • Late fee: " + money(payment.lateFee) : "") +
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

    // Wallet balances are the source of truth for Total Balance. Transaction
    // totals are displayed separately and must not be added again (double-count).
    let walletAccounts = [];
    try {
        const stored = JSON.parse(localStorage.getItem(accountStorageKey) || "[]");
        walletAccounts = Array.isArray(stored) ? stored : [];
    } catch (_) { walletAccounts = []; }
    const balance = walletAccounts.reduce((sum, account) => {
        const amount = Number(account.balance);
        return sum + (Number.isFinite(amount) ? amount : 0);
    }, 0);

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
    const accountKey = accountStorageKey;
    const keys = {
        accounts: accountKey,
        transactions: "kryntTrackTransactions",
        goals: "kryntTrackGoals",
        debts: "kryntTrackDebts",
        theme: "kryntTrackTheme",
        profilePicture: "kryntTrackProfilePicture",
        profileUsername: "kryntTrackProfileUsername"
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
                        profilePicture: readValue(keys.profilePicture, ""),
                        profileUsername: readValue(keys.profileUsername, "")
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
                        (typeof data.profilePicture === "string" && data.profilePicture.length <= 7000000) &&
                        (data.profileUsername === undefined || (typeof data.profileUsername === "string" && data.profileUsername.length <= 32));

                    if (!valid) {
                        throw new Error("The selected file is not a valid KryntTrack backup.");
                    }

                    const source = backup.username ? " from " + backup.username : "";
                    const confirmed = window.confirm(
                        "Restore this KryntTrack backup" + source + "?

" +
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
                    if (typeof data.profileUsername === "string" && data.profileUsername.trim()) localStorage.setItem(keys.profileUsername, data.profileUsername.trim());
                    else localStorage.removeItem(keys.profileUsername);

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
    const positionKey = "kryntTrackProfilePicturePosition";
    const input = $("profilePictureInput");
    const image = $("profilePictureImage");
    const initial = $("profilePictureInitial");
    const remove = $("removeProfilePictureButton");
    const status = $("profilePictureStatus");
    const welcomeImage = $("welcomeAvatarImage");
    const welcomeInitial = $("welcomeAvatarInitial");
    const usernameInput = $("profileUsernameInput");
    const saveUsername = $("saveProfileUsernameButton");
    const usernameStatus = $("profileUsernameStatus");
    const usernameValue = $("profileUsernameValue");
    const usernameEditor = $("profileUsernameEditor");
    const editUsername = $("editProfileUsernameButton");
    const cropEditor = $("profileCropEditor");
    const cropX = $("profileCropX");
    const cropY = $("profileCropY");
    const preview = $("profilePicturePreview");

    function showProfileStatus(element, message, state) {
        if (!element) return;
        element.textContent = message;
        element.classList.remove("profile-status-success", "profile-status-loading", "profile-status-error");
        if (state) element.classList.add("profile-status-" + state);
    }

    function renderUsername(value) {
        const clean = String(value || "").trim().slice(0, 32);
        const heading = $("welcomeName");
        if (heading) heading.textContent = clean ? "Welcome back, " + clean + "!" : "Welcome to KryntTrack.";
        if (usernameInput && usernameInput.value !== clean) usernameInput.value = clean;
        if (usernameValue) usernameValue.textContent = clean || "Not set";
        if (initial) initial.textContent = (clean || "K").charAt(0).toUpperCase();
        if (welcomeInitial) welcomeInitial.textContent = (clean || "K").charAt(0).toUpperCase();
    }

    const currentUsername = localStorage.getItem("kryntTrackProfileUsername") ||
        sessionStorage.getItem("kryntTrackUsername") || "";
    renderUsername(currentUsername);
    if (usernameInput) usernameInput.value = currentUsername;
    if (editUsername) editUsername.addEventListener("click", () => {
        if (!usernameEditor) return;
        usernameEditor.hidden = !usernameEditor.hidden;
        editUsername.innerHTML = usernameEditor.hidden
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>'
            : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg>';
        editUsername.setAttribute("aria-label", usernameEditor.hidden ? "Edit username" : "Close username editor");
        if (!usernameEditor.hidden) usernameInput?.focus();
    });
    const cancelUsername = $("cancelProfileUsernameButton");
    if (cancelUsername) cancelUsername.addEventListener("click", () => {
        const saved = localStorage.getItem("kryntTrackProfileUsername") || sessionStorage.getItem("kryntTrackUsername") || "";
        if (usernameInput) usernameInput.value = saved;
        if (usernameEditor) usernameEditor.hidden = true;
        if (editUsername) {
            editUsername.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';
            editUsername.setAttribute("aria-label", "Edit username");
        }
        showProfileStatus(usernameStatus, "", null);
    });
    if (saveUsername) saveUsername.addEventListener("click", async () => {
        const value = usernameInput ? usernameInput.value.trim().slice(0, 32) : "";
        if (!value) {
            if (usernameStatus) usernameStatus.textContent = "Enter a username before saving.";
            return;
        }
        if (value === (localStorage.getItem("kryntTrackProfileUsername") || "")) {
            showProfileStatus(usernameStatus, "Username is already up to date.", "success");
            if (usernameEditor) usernameEditor.hidden = true;
            if (editUsername) { editUsername.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>'; editUsername.setAttribute("aria-label", "Edit username"); }
            return;
        }
        saveUsername.disabled = true;
        
        showProfileStatus(usernameStatus, "Saving your username…", "loading");
        try {
            if (!/^[A-Za-z0-9_.-]{3,32}$/.test(value)) {
                throw new Error("Username must be 3–32 characters and may contain letters, numbers, dots, underscores, or hyphens.");
            }

            const previousUsername = sessionStorage.getItem("kryntTrackUsername") ||
                localStorage.getItem("kryntTrackProfileUsername") || "";
            const auth = window.KryntAuth;
            if (localStorage.getItem("kryntTrackAccessMode") === "account") {
                const { data } = await auth.client.auth.getSession();
                if (!data.session?.access_token) throw new Error("Your session expired. Please sign in again.");
                await auth.callEdge("update-username", { username: value }, data.session.access_token);
            }

            // Wallets stay under the authenticated UID; changing a username never moves them.

            localStorage.setItem("kryntTrackProfileUsername", value);
            sessionStorage.setItem("kryntTrackUsername", value);
            renderUsername(value);
            showProfileStatus(usernameStatus, "✓ Username saved.", "success");
            if (usernameEditor) usernameEditor.hidden = true;
            if (editUsername) { editUsername.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>'; editUsername.setAttribute("aria-label", "Edit username"); }
            // The updated username is reflected immediately; account data remains UID-bound.
        } catch (error) {
            showProfileStatus(usernameStatus, error.message || "Unable to save. Please try again.", "error");
        } finally {
            saveUsername.disabled = false;
            
        }
    });



    if (!input || !image || !initial || !remove || !preview) return;

    async function syncProfilePhoto(dataUrl) {
        const auth = window.KryntAuth;
        if (localStorage.getItem("kryntTrackAccessMode") !== "account" || !auth?.client) return;
        const { data: sessionData, error: sessionError } = await auth.client.auth.getSession();
        if (sessionError) throw sessionError;
        const userId = sessionData.session?.user?.id;
        if (!userId) throw new Error("Sign in again to publish your profile picture.");
        const bucket = auth.client.storage.from("kt-profile-photos");
        if (!dataUrl) {
            const { error: rowError } = await auth.client.from("kt_profile_photos").delete().eq("user_id", userId);
            if (rowError) throw rowError;
            const { error: fileError } = await bucket.remove([userId + "/avatar.jpg"]);
            if (fileError) console.warn("Old profile photo file could not be removed:", fileError);
            return;
        }
        const blob = await (await fetch(dataUrl)).blob();
        const { error: uploadError } = await bucket.upload(userId + "/avatar.jpg", blob, { upsert: true, contentType: "image/jpeg", cacheControl: "3600" });
        if (uploadError) throw uploadError;
        const { data: publicData } = bucket.getPublicUrl(userId + "/avatar.jpg");
        const imageUrl = publicData.publicUrl + "?v=" + Date.now();
        const { error: rowError } = await auth.client.from("kt_profile_photos").upsert({ user_id: userId, image_url: imageUrl, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
        if (rowError) throw rowError;
    }

    function readPosition() {
        try {
            const saved = JSON.parse(localStorage.getItem(positionKey) || '{"x":50,"y":50}');
            return { x: Math.max(0,Math.min(100,Number(saved.x)||0)), y: Math.max(0,Math.min(100,Number(saved.y)||0)) };
        } catch (error) { return {x:50,y:50}; }
    }
    let position = readPosition();

    function applyPosition() {
        const value = position.x + "% " + position.y + "%";
        image.style.objectPosition = value;
        if (welcomeImage) welcomeImage.style.objectPosition = value;
        if (cropX) cropX.value = String(position.x);
        if (cropY) cropY.value = String(position.y);
    }
    function saveCropPosition() {
        try { localStorage.setItem(positionKey, JSON.stringify(position)); showProfileStatus(status, "✓ Picture framing saved.", "success"); }
        catch (error) { showProfileStatus(status, "Could not save picture framing.", "error"); }
    }
    [cropX,cropY].forEach(control => control?.addEventListener("input", () => { position[control === cropX ? "x" : "y"] = Number(control.value); applyPosition(); saveCropPosition(); }));
    function render(src) {
        if (src) {
            image.src = src;
            image.hidden = false;
            initial.hidden = true;
            if (welcomeImage) { welcomeImage.src = src; welcomeImage.hidden = false; }
            if (welcomeInitial) welcomeInitial.hidden = true;
            if (cropEditor) cropEditor.hidden = false;
            applyPosition();
        } else {
            image.removeAttribute("src");
            image.hidden = true;
            initial.hidden = false;
            if (welcomeImage) { welcomeImage.removeAttribute("src"); welcomeImage.hidden = true; }
            if (welcomeInitial) welcomeInitial.hidden = false;
            if (cropEditor) cropEditor.hidden = true;
        }
    }
    try {
        const existingPhoto = localStorage.getItem(storageKey) || "";
        render(existingPhoto);
        if (existingPhoto && localStorage.getItem("kryntTrackAccessMode") === "account") {
            syncProfilePhoto(existingPhoto).catch(error => console.warn("Existing profile photo could not be shared:", error));
        }
    } catch (error) { render(""); }

    // Use the framing sliders; the preview itself is not draggable.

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
            const source = String(reader.result || "");
            const photo = new Image();
            photo.onload = () => {
                try {
                    // Instagram-style profile asset: optimize to a lightweight square-friendly image.
                    const scale = Math.min(1, 1024 / Math.max(photo.naturalWidth, photo.naturalHeight));
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.max(1, Math.round(photo.naturalWidth * scale));
                    canvas.height = Math.max(1, Math.round(photo.naturalHeight * scale));
                    const context = canvas.getContext("2d");
                    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
                    localStorage.setItem(storageKey, dataUrl);
                    position = {x:50,y:50};
                    localStorage.setItem(positionKey, JSON.stringify(position));
                    render(dataUrl);
                    showProfileStatus(status, "✓ Profile picture updated. Adjust the framing with the sliders.", "success");
                    syncProfilePhoto(dataUrl).then(() => showProfileStatus(status, "✓ Profile picture updated and shared with other users.", "success"))
                        .catch(error => showProfileStatus(status, "Picture saved on this device, but sharing failed: " + (error.message || "Please try again."), "error"));
                } catch (error) {
                    showProfileStatus(status, "Could not save this picture. Try a smaller image.", "error");
                }
            };
            photo.onerror = () => showProfileStatus(status, "Could not process that image. Please choose another.", "error");
            photo.src = source;
        };
        reader.onerror = () => { if (status) status.textContent = "Could not read that image."; };
        reader.readAsDataURL(file);
        input.value = "";
    });

    if (remove) remove.addEventListener("click", async () => {
        try {
            localStorage.removeItem(storageKey);
            localStorage.removeItem(positionKey);
            position = {x:50,y:50};
            render("");
            showProfileStatus(status, "✓ Profile picture removed.", "success");
            try { await syncProfilePhoto(""); }
            catch (error) { showProfileStatus(status, "Removed on this device, but cloud removal failed: " + (error.message || "Please try again."), "error"); }
        } catch (error) {
            if (status) status.textContent = "Could not remove the picture.";
        }
    });
}
initializeProfilePicture();


/* =====================================
   INITIALIZE
===================================== */

window.addEventListener("krynttrack:cloud-data-loaded", () => {
    transactions = readStorage("kryntTrackTransactions");
    goals = readStorage("kryntTrackGoals");
    if (typeof debts !== "undefined") debts = readStorage("kryntTrackDebts");
    // pink-theme.js applies the saved theme only after checking Premium/trial access.
    const savedName = localStorage.getItem("kryntTrackProfileUsername") || sessionStorage.getItem("kryntTrackUsername") || "";
    const welcome = document.getElementById("welcomeName");
    if (welcome) welcome.textContent = savedName ? "Welcome back, " + savedName + "!" : "Welcome to KryntTrack.";
    const usernameInput = document.getElementById("profileUsernameInput");
    if (usernameInput && savedName) usernameInput.value = savedName;
    renderDashboard();
});

renderDashboard();
showPage(sessionStorage.getItem(DASHBOARD_PAGE_KEY) || "overview");