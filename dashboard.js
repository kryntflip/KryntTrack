
/* =====================================
   KRYNT TRACK - DASHBOARD
===================================== */

// Use the authenticated account name or Guest Mode namespace.
const username = sessionStorage.getItem("kryntTrackUsername") || "Guest";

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
    overview: "Overview",

    accounts: "Accounts",
    history: "Transaction History",
    goals: "Savings Goals",
    debts: "Debt Tracker",
    support: "Support the Creator",
    referral: "Referral",
    reviews: "Rate KryntTrack",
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

    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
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
    let hasExistingReview = false;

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
        if (!button || hasExistingReview) return;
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
                .select("id,username,stars,comment,created_at,updated_at")
                .order("created_at", { ascending: false })
                .limit(100);
            if (error) throw error;
            const rows = data || [];
            if (!rows.length) {
                summary.textContent = "No reviews yet. Be the first to rate KryntTrack.";
                list.innerHTML = '<p style="color:var(--muted);">No community reviews yet.</p>';
            } else {
                const average = rows.reduce((sum, row) => sum + Number(row.stars), 0) / rows.length;
                summary.textContent = average.toFixed(1) + " out of 5 stars · " + rows.length + (rows.length === 100 ? "+":"") + " recent review" + (rows.length === 1 ? "" : "s");
                list.innerHTML = rows.map(row => {
                    const date = new Date(row.updated_at || row.created_at).toLocaleDateString("en-PH", {year:"numeric",month:"short",day:"numeric"});
                    return '<article style="border:1px solid var(--border);border-radius:12px;padding:14px;">' +
                        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
                        '<strong>' + escapeHTML(row.username || "KryntTrack User") + '</strong>' +
                        '<span style="color:#f5b301;letter-spacing:2px;" aria-label="' + Number(row.stars) + ' out of 5 stars">' + "★".repeat(Number(row.stars)) + "☆".repeat(5-Number(row.stars)) + '</span></div>' +
                        '<p style="white-space:pre-wrap;line-height:1.6;margin:10px 0;">' + escapeHTML(row.comment) + '</p>' +
                        '<small style="color:var(--muted);">' + escapeHTML(date) + '</small></article>';
                }).join("");
            }

            hasExistingReview = false;
            if (guestMode) {
                const guestUsername = sessionStorage.getItem("kryntTrackUsername") || "";
                if (/^Guest[0-9]+$/.test(guestUsername)) {
                    const { data: ownReview, error: ownReviewError } = await client
                        .from("kt_website_ratings")
                        .select("stars,comment")
                        .eq("username", guestUsername)
                        .is("user_id", null)
                        .maybeSingle();
                    if (ownReviewError) throw ownReviewError;
                    if (ownReview) {
                        hasExistingReview = true;
                        selectedStars = Number(ownReview.stars);
                        commentInput.value = ownReview.comment || "";
                        submit.textContent = "Already Rated";
                        submit.disabled = true;
                        status.textContent = "This guest account has already submitted its rating.";
                        paintStars();
                    } else {
                        submit.disabled = false;
                        submit.textContent = "Submit Rating";
                        status.textContent = "You are rating as " + guestUsername + ".";
                    }
                } else {
                    submit.disabled = true;
                    status.textContent = "Your guest username is still loading. Refresh and try again.";
                }
            } else {
                const { data: sessionData } = await client.auth.getSession();
                const currentUserId = sessionData.session?.user?.id;
                if (currentUserId) {
                    const { data: ownReview, error: ownReviewError } = await client
                        .from("kt_website_ratings")
                        .select("stars,comment")
                        .eq("user_id", currentUserId)
                        .maybeSingle();
                    if (ownReviewError) throw ownReviewError;
                    if (ownReview) {
                        hasExistingReview = true;
                        selectedStars = Number(ownReview.stars);
                        commentInput.value = ownReview.comment || "";
                        submit.textContent = "Update Rating";
                        paintStars();
                    }
                }
                submit.disabled = false;
            }
            loaded = true;
        } catch (error) {
            summary.textContent = "Could not load public reviews.";
            list.textContent = error.message || "Please refresh and try again.";
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!client) {
            status.textContent = "Ratings are temporarily unavailable. Please try again later.";
            return;
        }
        const stars = selectedStars;
        const comment = commentInput.value.trim();
        if (!stars) {
            status.textContent = "Please choose a star rating from 1 to 5.";
            return;
        }
        if (comment.length < 3 || comment.length > 1000) {
            status.textContent = "Your comment must be between 3 and 1,000 characters.";
            return;
        }
        submit.disabled = true;
        submit.textContent = "Submitting…";
        status.textContent = "Saving your public review…";
        try {
            if (guestMode) {
                const guestUsername = sessionStorage.getItem("kryntTrackUsername") || "";
                if (!/^Guest[0-9]+$/.test(guestUsername)) {
                    throw new Error("Your guest username is not ready. Refresh and try again.");
                }
                const { error } = await client.rpc("kt_submit_guest_website_rating", {
                    p_username: guestUsername,
                    p_stars: stars,
                    p_comment: comment
                });
                if (error) throw error;
                hasExistingReview = true;
                status.textContent = "Your rating has been published publicly as " + guestUsername + ".";
                await loadReviews();
            } else {
                const { data: sessionData, error: sessionError } = await client.auth.getSession();
                if (sessionError) throw sessionError;
                const userId = sessionData.session?.user?.id;
                if (!userId) throw new Error("Your session expired. Please sign in again.");
                const { error } = await client.from("kt_website_ratings").upsert({
                    user_id: userId, stars, comment
                }, { onConflict: "user_id" });
                if (error) throw error;
                hasExistingReview = true;
                status.textContent = "Your rating has been published. You can update it anytime.";
                await loadReviews();
            }
        } catch (error) {
            status.textContent = error.message || "Unable to submit your rating. Please try again.";
            submit.disabled = false;
            submit.textContent = hasExistingReview ? (guestMode ? "Already Rated" : "Update Rating") : "Submit Rating";
        }
    });

    $("refreshWebsiteRatings")?.addEventListener("click", loadReviews);
    document.querySelector('[data-page="reviews"]')?.addEventListener("click", () => {
        if (!loaded) loadReviews();
    });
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
   RESET ALL KRYNTTRACK DATA
===================================== */
const resetPersonalButton = $("resetPersonalDataButton");
if (resetPersonalButton) {
    resetPersonalButton.addEventListener("click", () => {
        const first = confirm("RESET ALL KRYNTTRACK DATA? This permanently deletes ALL Personal Mode and Business Mode records, your profile picture, theme preference, and saved Terms acceptance. You will be returned to the Welcome page.");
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

function saveDebts() {
    saveStorage("kryntTrackDebts", debts);
}

function debtRemaining(debt) {
    const paid = (Array.isArray(debt.payments) ? debt.payments : [])
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    return Math.max(0, Number(debt.amount || 0) - paid);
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
        const dueDate = $("debtDueDate").value;
        const note = $("debtNote").value.trim();
        const paymentType = debtPaymentType ? debtPaymentType.value : "one-time";
        const installmentMonths = paymentType === "installment" ? Number($("debtInstallmentMonths").value) : null;
        const monthlyPayment = paymentType === "installment" ? Number($("debtMonthlyPayment").value) : null;
        const monthsAlreadyPaid = paymentType === "installment" ? Number($("debtMonthsPaid").value || 0) : 0;
        const installmentDates = paymentType === "installment"
            ? ($("debtDateMode")?.value === "custom"
                ? Array.from(document.querySelectorAll(".debt-custom-installment-date")).map(input => input.value.trim())
                : monthlyInstallmentDates($("debtFirstDueDate")?.value || "", installmentMonths))
            : [];
        if (!provider || (provider === "Other" && !customName) || !Number.isFinite(amount) || amount <= 0) {
            alert("Choose a lender or platform, enter a name for Other / Personal, and provide a valid amount.");
            return;
        }
        if (paymentType === "installment" && (
            !Number.isInteger(installmentMonths) || installmentMonths < 1 ||
            !Number.isFinite(monthlyPayment) || monthlyPayment <= 0 ||
            installmentMonths * monthlyPayment < amount ||
            !Number.isInteger(monthsAlreadyPaid) || monthsAlreadyPaid < 0 || monthsAlreadyPaid > installmentMonths ||
            installmentDates.length !== installmentMonths ||
            installmentDates.some(date => !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(date + "T00:00:00").getTime())) ||
            monthsAlreadyPaid * monthlyPayment > amount
        )) {
            alert("Check the installment months, monthly amount, months already paid, and due dates.");
            return;
        }
        debts.unshift({
            id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
            direction, provider, person, amount, dueDate, note, paymentType,
            installmentMonths, monthlyPayment,
            installmentDates,
            installmentsPaid: monthsAlreadyPaid,
            createdAt: new Date().toISOString(),
            payments: Array.from({ length: monthsAlreadyPaid }, (_, index) => ({
                id: "prior-" + index + "-" + Date.now(),
                amount: Math.min(monthlyPayment, Math.max(0, amount - index * monthlyPayment)),
                note: "Previously paid installment " + (index + 1),
                date: installmentDates[index] + "T12:00:00"
            }))
        });
        saveDebts();
        debtForm.reset();
        if (debtOtherGroup) debtOtherGroup.hidden = true;
        updateDebtPaymentFields();
        if ($("debtPerson")) $("debtPerson").required = false;
        setDebtFormOpen(false);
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
    const cropEditor = $("profileCropEditor");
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
        if (initial) initial.textContent = (clean || "K").charAt(0).toUpperCase();
        if (welcomeInitial) welcomeInitial.textContent = (clean || "K").charAt(0).toUpperCase();
    }

    const currentUsername = localStorage.getItem("kryntTrackProfileUsername") ||
        sessionStorage.getItem("kryntTrackUsername") || "";
    renderUsername(currentUsername);
    if (usernameInput) usernameInput.value = currentUsername;
    if (saveUsername) saveUsername.addEventListener("click", async () => {
        const value = usernameInput ? usernameInput.value.trim().slice(0, 32) : "";
        if (!value) {
            if (usernameStatus) usernameStatus.textContent = "Enter a username before saving.";
            return;
        }
        if (value === (localStorage.getItem("kryntTrackProfileUsername") || "")) {
            showProfileStatus(usernameStatus, "Username is already up to date.", "success");
            return;
        }
        saveUsername.disabled = true;
        saveUsername.textContent = "Saving…";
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

            // Preserve the wallet data namespace when the account username changes.
            if (previousUsername && previousUsername !== value) {
                const oldKey = "kryntTrackAccounts_" + previousUsername;
                const newKey = "kryntTrackAccounts_" + value;
                const oldWallets = localStorage.getItem(oldKey);
                if (oldWallets !== null && localStorage.getItem(newKey) === null) {
                    localStorage.setItem(newKey, oldWallets);
                }
                if (oldWallets !== null) localStorage.removeItem(oldKey);
            }

            localStorage.setItem("kryntTrackProfileUsername", value);
            sessionStorage.setItem("kryntTrackUsername", value);
            renderUsername(value);
            showProfileStatus(usernameStatus, "✓ Username saved and synced with your Supabase account. Refreshing…", "success");
            // accounts.js captures the username-based wallet storage key at startup.
            // Reload so it reopens the migrated wallet namespace under the new username.
            window.setTimeout(() => window.location.reload(), 450);
        } catch (error) {
            showProfileStatus(usernameStatus, error.message || "Unable to save. Please try again.", "error");
        } finally {
            saveUsername.disabled = false;
            saveUsername.textContent = "Save Changes";
        }
    });

    return; // Profile picture editing has been retired from the Settings page.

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
    }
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
    try { render(localStorage.getItem(storageKey) || ""); } catch (error) { render(""); }

    // Mouse and touch drag handlers; document-level movement tracks outside the circle.
    if (preview) {
        let dragging = false, lastX = 0, lastY = 0, activeTouchId = null;
        function movePhoto(x, y) {
            if (!dragging) return;
            const rect = preview.getBoundingClientRect();
            const nw = image.naturalWidth || rect.width, nh = image.naturalHeight || rect.height;
            const scale = Math.max(rect.width / nw, rect.height / nh);
            const overflowX = Math.max(0, nw * scale - rect.width);
            const overflowY = Math.max(0, nh * scale - rect.height);
            const dx = x - lastX, dy = y - lastY;
            lastX = x; lastY = y;
            if (overflowX > 1) position.x = Math.max(0, Math.min(100, position.x - dx * 100 / overflowX));
            if (overflowY > 1) position.y = Math.max(0, Math.min(100, position.y - dy * 100 / overflowY));
            applyPosition();
        }
        function beginDrag(x, y) {
            if (image.hidden || !image.src || !image.complete) return;
            dragging = true; lastX = x; lastY = y;
            preview.classList.add("is-dragging");
        }
        function finishDrag() {
            if (!dragging) return;
            dragging = false; activeTouchId = null;
            preview.classList.remove("is-dragging");
            try {
                localStorage.setItem(positionKey, JSON.stringify(position));
                showProfileStatus(status, "✓ Picture position saved.", "success");
            } catch (error) {
                showProfileStatus(status, "Could not save the picture position.", "error");
            }
        }
        preview.addEventListener("mousedown", event => {
            if (event.button !== 0) return;
            beginDrag(event.clientX, event.clientY);
            event.preventDefault();
        });
        document.addEventListener("mousemove", event => { if (dragging) movePhoto(event.clientX, event.clientY); });
        document.addEventListener("mouseup", finishDrag);
        preview.addEventListener("touchstart", event => {
            if (!event.changedTouches.length) return;
            const touch = event.changedTouches[0];
            activeTouchId = touch.identifier;
            beginDrag(touch.clientX, touch.clientY);
            if (dragging) event.preventDefault();
        }, {passive:false});
        document.addEventListener("touchmove", event => {
            if (!dragging) return;
            const touch = Array.from(event.touches).find(item => item.identifier === activeTouchId);
            if (!touch) return;
            movePhoto(touch.clientX, touch.clientY);
            event.preventDefault();
        }, {passive:false});
        document.addEventListener("touchend", event => {
            if (Array.from(event.changedTouches).some(item => item.identifier === activeTouchId)) finishDrag();
        });
        document.addEventListener("touchcancel", finishDrag);
    }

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
                position = {x:50,y:50};
                localStorage.setItem(positionKey, JSON.stringify(position));
                render(dataUrl);
                showProfileStatus(status, "✓ Profile picture updated. Drag inside the circle to reposition it.", "success");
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
            localStorage.removeItem(positionKey);
            position = {x:50,y:50};
            render("");
            showProfileStatus(status, "✓ Profile picture removed.", "success");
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