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
   BUSINESS MODE BACKUP & RESTORE
===================================== */
(function initializeBusinessBackupRestore() {
    const status = $("businessBackupStatus");
    const downloadButton = $("downloadBusinessBackupButton");
    const restoreInput = $("restoreBusinessBackupInput");

    function getBusinessData() {
        const data = {};
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (key && (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_"))) {
                data[key] = localStorage.getItem(key);
            }
        }
        return data;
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
                    format: "krynttrack-business-backup",
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    username,
                    data: getBusinessData()
                };
                const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "KryntTrack-Business-Backup-" + new Date().toISOString().slice(0, 10) + ".json";
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
                setStatus("Business Mode backup downloaded successfully.");
            } catch (error) {
                console.error("Business backup failed:", error);
                setStatus("Unable to create the Business Mode backup.", true);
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
                        backup.format === "krynttrack-business-backup" &&
                        backup.version === 1 &&
                        data && typeof data === "object" && !Array.isArray(data) &&
                        Object.entries(data).every(([key, value]) =>
                            (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_")) &&
                            typeof value === "string"
                        );
                    if (!valid) throw new Error("The selected file is not a valid KryntTrack Business Mode backup.");

                    const count = Object.keys(data).length;
                    const confirmed = confirm(
                        "Restore this Business Mode backup" + (backup.username ? " from " + backup.username : "") + "?\n\n" +
                        "This will replace the Business Mode data on this device (" + count + " saved item(s)). " +
                        "Personal Mode data will not be changed."
                    );
                    if (!confirmed) {
                        setStatus("Restore cancelled.");
                        return;
                    }

                    const existingKeys = [];
                    for (let index = 0; index < localStorage.length; index++) {
                        const key = localStorage.key(index);
                        if (key && (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_"))) {
                            existingKeys.push(key);
                        }
                    }
                    existingKeys.forEach(key => localStorage.removeItem(key));
                    Object.entries(data).forEach(([key, value]) => localStorage.setItem(key, value));

                    setStatus("Business Mode backup restored. Refreshing...");
                    window.setTimeout(() => window.location.reload(), 700);
                } catch (error) {
                    console.error("Business restore failed:", error);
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
