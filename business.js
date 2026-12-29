/* =====================================
   KRYNTTRACK - BUSINESS MODE
===================================== */
const $ = id => document.getElementById(id);
const username = sessionStorage.getItem("kryntTrackUsername") || "Guest";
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
/* =====================================
   BUSINESS INVENTORY + PRIVATE CLOUD PHOTOS
===================================== */
(function initializeBusinessInventory() {
    const form = $("businessInventoryForm");
    if (!form) return;
    const nameInput = $("inventoryName");
    const skuInput = $("inventorySku");
    const quantityInput = $("inventoryQuantity");
    const priceInput = $("inventoryPrice");
    const photoInput = $("inventoryPhoto");
    const preview = $("inventoryPhotoPreview");
    const status = $("inventoryStatus");
    const saveButton = $("inventorySaveButton");
    const list = $("businessInventoryList");
    const client = window.KryntAuth?.client;
    const accountMode = localStorage.getItem("kryntTrackAccessMode") === "account";
    const inventoryKey = "kryntTrackBusinessInventory_" + username;
    let chosenPhoto = null;
    let previewUrl = "";

    function readItems() {
        try {
            const value = JSON.parse(localStorage.getItem(inventoryKey) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (_) { return []; }
    }
    function writeItems(items) {
        localStorage.setItem(inventoryKey, JSON.stringify(items));
    }
    function safe(value) {
        return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    }
    function setStatus(message, error = false) {
        status.textContent = message;
        status.style.color = error ? "#fb7185" : "var(--muted)";
    }
    async function photoUrl(path) {
        if (!path || !client || !accountMode) return "";
        const { data, error } = await client.storage.from("kt-business-inventory").createSignedUrl(path, 3600);
        if (error) throw error;
        return data.signedUrl;
    }
    async function render() {
        const items = readItems();
        if (!items.length) {
            list.innerHTML = '<p style="color:var(--muted);">No inventory items yet. Add your first product above.</p>';
            return;
        }
        list.innerHTML = "";
        for (const item of items) {
            let image = "";
            if (item.photoPath) {
                try { image = await photoUrl(item.photoPath); }
                catch (error) { console.warn("Inventory photo preview unavailable:", error); }
            }
            const card = document.createElement("article");
            card.style.cssText = "display:flex;align-items:center;gap:14px;border:1px solid var(--border);border-radius:12px;padding:12px;min-width:0;";
            const photo = image
                ? '<img src="' + safe(image) + '" alt="' + safe(item.name) + '" style="width:76px;height:76px;object-fit:cover;border-radius:10px;flex:0 0 76px;">'
                : '<div aria-label="No product photo" style="width:76px;height:76px;display:grid;place-items:center;border-radius:10px;background:var(--surface,#211a2c);color:var(--muted);font-size:24px;flex:0 0 76px;">▤</div>';
            card.innerHTML = photo +
                '<div style="min-width:0;flex:1;"><strong style="display:block;overflow-wrap:anywhere;">' + safe(item.name) + '</strong>' +
                '<small style="display:block;color:var(--muted);margin-top:4px;">' + (item.sku ? "SKU: " + safe(item.sku) + " · " : "") +
                "Stock: " + Number(item.quantity || 0) + " · ₱" + Number(item.price || 0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2}) +
                '</small></div><button type="button" class="danger-button" data-remove-inventory="' + safe(item.id) + '">Delete</button>';
            list.appendChild(card);
        }
    }

    photoInput.addEventListener("change", async () => {
        chosenPhoto = photoInput.files?.[0] || null;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = "";
        preview.style.display = "none";
        if (!chosenPhoto) return;
        const allowed = ["image/jpeg","image/png","image/webp"];
        if (!allowed.includes(chosenPhoto.type) || chosenPhoto.size > 5 * 1024 * 1024) {
            setStatus("Choose a JPG, PNG, or WebP image no larger than 5 MB.", true);
            photoInput.value = "";
            chosenPhoto = null;
            return;
        }
        if (!accountMode || !client) {
            setStatus("Sign in with a KryntTrack account to upload and sync product photos. Guest Mode can save item details only.", true);
            photoInput.value = "";
            chosenPhoto = null;
            return;
        }
        try {
            if (typeof createImageBitmap === "function") {
                const bitmap = await createImageBitmap(chosenPhoto);
                const validDimensions = bitmap.width > 0 && bitmap.height > 0 &&
                    bitmap.width <= 8000 && bitmap.height <= 8000 &&
                    bitmap.width * bitmap.height <= 25000000;
                bitmap.close?.();
                if (!validDimensions) throw new Error("This image has unsupported or excessively large dimensions.");
            }
        } catch (error) {
            setStatus(error.message || "This file could not be decoded as a valid image.", true);
            photoInput.value = "";
            chosenPhoto = null;
            return;
        }
        previewUrl = URL.createObjectURL(chosenPhoto);
        preview.querySelector("img").src = previewUrl;
        preview.style.display = "block";
        setStatus("Photo validated and ready to upload securely.");
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        const name = nameInput.value.trim();
        const sku = skuInput.value.trim();
        const quantity = Number(quantityInput.value);
        const price = Number(priceInput.value);
        if (!name || name.length > 100 || !Number.isInteger(quantity) || quantity < 0 || !Number.isFinite(price) || price < 0) {
            setStatus("Check the product name, quantity, and price.", true);
            return;
        }
        if (chosenPhoto && (!accountMode || !client)) {
            setStatus("Sign in to upload a synced product photo.", true);
            return;
        }
        saveButton.disabled = true;
        saveButton.textContent = "Saving…";
        try {
            let photoPath = "";
            if (chosenPhoto) {
                const { data: sessionData, error: sessionError } = await client.auth.getSession();
                if (sessionError) throw sessionError;
                const userId = sessionData.session?.user?.id;
                if (!userId) throw new Error("Your session expired. Please sign in again.");
                const extension = chosenPhoto.type === "image/png" ? "png" : chosenPhoto.type === "image/webp" ? "webp" : "jpg";
                const id = crypto.randomUUID();
                photoPath = userId + "/" + id + "." + extension;
                const { error } = await client.storage.from("kt-business-inventory").upload(photoPath, chosenPhoto, {
                    cacheControl:"3600", upsert:false, contentType:chosenPhoto.type
                });
                if (error) throw error;
            }
            const items = readItems();
            items.unshift({id:crypto.randomUUID(),name,sku,quantity,price,photoPath,createdAt:new Date().toISOString()});
            writeItems(items);
            form.reset();
            chosenPhoto = null;
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = "";
            preview.style.display = "none";
            setStatus("Inventory item saved. " + (photoPath ? "Photo uploaded to your private cloud storage." : "Item details saved."));
            await render();
        } catch (error) {
            console.error("Inventory save failed:", error);
            setStatus(error.message || "Unable to save this inventory item.", true);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Add Inventory Item";
        }
    });

    list.addEventListener("click", async event => {
        const button = event.target.closest("[data-remove-inventory]");
        if (!button) return;
        const item = readItems().find(row => row.id === button.dataset.removeInventory);
        if (!item || !confirm("Delete " + item.name + " from your inventory?")) return;
        button.disabled = true;
        try {
            if (item.photoPath && client && accountMode) {
                const { error } = await client.storage.from("kt-business-inventory").remove([item.photoPath]);
                if (error) console.warn("Could not remove inventory photo:", error);
            }
            writeItems(readItems().filter(row => row.id !== item.id));
            await render();
            setStatus("Inventory item deleted.");
        } catch (error) {
            setStatus(error.message || "Unable to delete this item.", true);
            button.disabled = false;
        }
    });

    if (!accountMode) {
        setStatus("Guest Mode: item details stay on this device. Sign in to upload product photos that sync across devices.");
    }
    render();
})();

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
