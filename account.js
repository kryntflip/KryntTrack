
(() => {
    "use strict";

    const username = sessionStorage.getItem("kryntTrackUsername") || "Admin";
    const storageKey = "kryntTrackAccounts_" + username;

    const services = {
        cash: {
            name: "Cash on Hand",
            logo: "",
            color: "#a855f7"
        },
        gcash: {
            name: "GCash",
            logo: "https://play-lh.googleusercontent.com/zHWdvutw3clyMpCuvOBcxg_CwKtA0ANzk3a51nbsI715Ucj9cyj7ifI_35LAPr8JY-zo1QerhSe0QzeBADdvXYc",
            color: "#007dff"
        },
        gotyme: {
            name: "GoTyme",
            logo: "https://play-lh.googleusercontent.com/GBPOVqoZ256NhQ8s1Ncc5ZzJuMP9ztdUusPznzS-pyvMatnq_IBm1UYUGMZdsPLPEpzp",
            color: "#00d9d9"
        },
        maya: {
            name: "Maya",
            logo: "https://play-lh.googleusercontent.com/3mdCz6nV-lcuaaU4HQabMdm8gX3lhLSiAnhgXCx3OoUH49YxHC_JKfiwkJnz8jDdNwrFXkr5m9LiQ2WedRGlpA",
            color: "#00a86b"
        },
        palawan: {
            name: "PalawanPay",
            logo: "https://play-lh.googleusercontent.com/j4jnrjgI9gDUSJ498tpnqeFnk3N25SKTi2zBZOLcnjy0WdFI3qQcI61qpweIKv7ge5w7YREUDPwjLND0yXUJwIM",
            color: "#f5c400"
        },
        paypal: {
            name: "PayPal",
            logo: "https://play-lh.googleusercontent.com/9SeHb3IaNFm7sXRQmWZaL5MHqVn4qcBGz12sPgjBisZCFMyZPOCXUFOZIttUu-CiTqQz3alXL7jxxGW1Y4fn",
            color: "#0066a1"
        },
        maribank: {
            name: "MariBank",
            logo: "https://play-lh.googleusercontent.com/YS6-5LOAs0jGFFHS8vg1n9WyMQhb3riYO9cwM8gu_T_Ld_LKXDQmZxNw6d3-sSnPy_HK0u_cHF6PbiCbY5r3AA",
            color: "#f28b22"
        }
    };

    let accounts = loadAccounts();
    let editingId = null;

    function loadAccounts() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            return Array.isArray(saved) ? saved.slice(0, 4) : [];
        } catch {
            return [];
        }
    }

    function saveAccounts() {
        localStorage.setItem(storageKey, JSON.stringify(accounts));
    }

    function money(value) {
        return "₱" + Number(value || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function addStyles() {
        if (document.getElementById("ktAccountsStyles")) return;

        const style = document.createElement("style");
        style.id = "ktAccountsStyles";
        style.textContent = `
            .kt-accounts-panel {
                margin: 0 0 22px;
                padding: 21px;
                background: rgba(19,14,28,.94);
                border: 1px solid rgba(168,85,247,.2);
                border-radius: 13px;
            }
            .kt-accounts-heading {
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:12px;
                margin-bottom:17px;
            }
            .kt-accounts-heading h3 {
                font-size:15px;
                margin-bottom:5px;
            }
            .kt-accounts-heading p {
                color:#95899f;
                font-size:10px;
            }
            .kt-account-total {
                font-size:22px;
                font-weight:800;
                margin:7px 0 18px;
            }
            .kt-account-grid {
                display:grid;
                grid-template-columns:repeat(2,minmax(0,1fr));
                gap:12px;
            }
            .kt-account-card {
                min-width:0;
                padding:15px;
                background:linear-gradient(145deg,#21152d,#100b18);
                border:1px solid rgba(168,85,247,.17);
                border-radius:11px;
            }
            .kt-account-top {
                display:flex;
                align-items:center;
                gap:10px;
                margin-bottom:16px;
            }
            .kt-account-logo {
                width:39px;
                height:39px;
                flex-shrink:0;
                border-radius:11px;
                object-fit:cover;
                background:#21152d;
            }
            .kt-account-logo-fallback {
                display:grid;
                place-items:center;
                color:white;
                font-weight:800;
                font-size:15px;
            }
            .kt-account-name {
                font-size:11px;
                font-weight:700;
                overflow-wrap:anywhere;
            }
            .kt-account-label {
                color:#95899f;
                font-size:9px;
                margin-top:4px;
            }
            .kt-account-balance {
                font-size:17px;
                font-weight:800;
                overflow-wrap:anywhere;
            }
            .kt-account-actions {
                display:flex;
                gap:7px;
                margin-top:13px;
            }
            .kt-account-actions button {
                padding:6px 9px;
                border-radius:6px;
                border:1px solid rgba(168,85,247,.2);
                background:rgba(168,85,247,.09);
                color:#d8b4fe;
                font-size:10px;
            }
            .kt-account-actions .kt-remove {
                color:#fb7185;
                border-color:rgba(251,113,133,.2);
                background:rgba(251,113,133,.08);
            }
            .kt-add-button {
                padding:10px 14px;
                border:0;
                border-radius:8px;
                color:white;
                background:linear-gradient(110deg,#7e22ce,#a855f7);
                font-size:11px;
                font-weight:700;
            }
            .kt-add-button:disabled {
                opacity:.45;
                cursor:not-allowed;
            }
            .kt-account-empty {
                padding:22px 10px;
                text-align:center;
                color:#95899f;
                font-size:11px;
                border:1px dashed rgba(168,85,247,.2);
                border-radius:9px;
            }
            .kt-modal-backdrop {
                position:fixed;
                inset:0;
                z-index:9999;
                display:none;
                align-items:center;
                justify-content:center;
                padding:18px;
                background:rgba(0,0,0,.75);
            }
            .kt-modal-backdrop.open {
                display:flex;
            }
            .kt-account-modal {
                width:100%;
                max-width:410px;
                padding:22px;
                background:#130e1c;
                border:1px solid rgba(168,85,247,.3);
                border-radius:14px;
                box-shadow:0 20px 60px rgba(0,0,0,.5);
            }
            .kt-account-modal h3 {
                font-size:17px;
                margin-bottom:7px;
            }
            .kt-account-modal p {
                color:#95899f;
                font-size:11px;
                line-height:1.5;
                margin-bottom:18px;
            }
            .kt-account-modal label {
                display:block;
                color:#c4b5d0;
                font-size:11px;
                margin:13px 0 7px;
            }
            .kt-account-modal input,
            .kt-account-modal select {
                width:100%;
                height:44px;
                padding:0 12px;
                color:white;
                background:#0b0811;
                border:1px solid #352743;
                border-radius:8px;
                outline:none;
            }
            .kt-modal-actions {
                display:flex;
                gap:9px;
                margin-top:20px;
            }
            .kt-modal-actions button {
                flex:1;
                min-height:42px;
                border:0;
                border-radius:8px;
                font-size:11px;
                font-weight:700;
            }
            .kt-modal-save {
                color:white;
                background:linear-gradient(110deg,#7e22ce,#a855f7);
            }
            .kt-modal-cancel {
                color:#d8c5e9;
                background:#292033;
            }
            .kt-banks-manager {
                margin-top:18px;
            }
            @media(max-width:600px) {
                .kt-accounts-panel { padding:16px; }
                .kt-account-grid { gap:9px; }
                .kt-account-card { padding:12px; }
                .kt-account-balance { font-size:15px; }
                .kt-accounts-heading { align-items:flex-start; }
                .kt-add-button { padding:9px 10px; }
            }
        `;
        document.head.appendChild(style);
    }

    function createAccountPanel() {
        const overview = document.getElementById("overview");
        const stats = overview?.querySelector(".stats-grid");
        if (!overview || !stats) return;

        let panel = document.getElementById("ktAccountsPanel");
        if (!panel) {
            panel = document.createElement("section");
            panel.id = "ktAccountsPanel";
            panel.className = "kt-accounts-panel";
            stats.insertAdjacentElement("afterend", panel);
        }

        panel.innerHTML = `
            <div class="kt-accounts-heading">
                <div>
                    <h3>My Accounts</h3>
                    <p>Your cash and digital wallet balances</p>
                </div>
                <button class="kt-add-button" id="ktAddAccount">
                    + Add Account
                </button>
            </div>
            <div style="color:#95899f;font-size:10px;">Total Account Balance</div>
            <div class="kt-account-total" id="ktAccountTotal">₱0.00</div>
            <div class="kt-account-grid" id="ktAccountGrid"></div>
        `;

        document.getElementById("ktAddAccount").disabled = accounts.length >= 4;
        document.getElementById("ktAddAccount").addEventListener("click", () => openModal());
        renderAccounts();
    }

    function createBankManager() {
        const banksPage = document.getElementById("banks");
        if (!banksPage) return;

        banksPage.innerHTML = `
            <div class="section-heading">
                <div>
                    <h2>My Accounts</h2>
                    <p>Add and manage your cash and digital wallet balances.</p>
                </div>
            </div>
            <div class="kt-accounts-panel kt-banks-manager">
                <div class="kt-accounts-heading">
                    <div>
                        <h3>Account Management</h3>
                        <p>You can add up to four different account types.</p>
                    </div>
                    <button class="kt-add-button" id="ktAddAccountBank">
                        + Add Account
                    </button>
                </div>
                <div style="color:#95899f;font-size:10px;">Total Account Balance</div>
                <div class="kt-account-total" id="ktAccountTotalBank">₱0.00</div>
                <div class="kt-account-grid" id="ktAccountGridBank"></div>
            </div>
        `;

        document.getElementById("ktAddAccountBank").disabled = accounts.length >= 4;
        document.getElementById("ktAddAccountBank").addEventListener("click", () => openModal());
        renderAccounts();
    }

    function renderAccounts() {
        const total = accounts.reduce((sum, account) => sum + Number(account.balance), 0);
        const totalText = money(total);

        ["ktAccountTotal", "ktAccountTotalBank"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = totalText;
        });

        ["ktAccountGrid", "ktAccountGridBank"].forEach(id => {
            const grid = document.getElementById(id);
            if (!grid) return;

            grid.replaceChildren();

            if (!accounts.length) {
                const empty = document.createElement("div");
                empty.className = "kt-account-empty";
                empty.style.gridColumn = "1 / -1";
                empty.textContent = "No accounts added yet. Tap + Add Account to get started.";
                grid.appendChild(empty);
                return;
            }

            accounts.forEach(account => {
                const service = services[account.type];
                if (!service) return;

                const card = document.createElement("article");
                card.className = "kt-account-card";

                const top = document.createElement("div");
                top.className = "kt-account-top";

                if (service.logo) {
                    const img = document.createElement("img");
                    img.className = "kt-account-logo";
                    img.src = service.logo;
                    img.alt = service.name + " app icon";
                    img.onerror = () => {
                        const fallback = document.createElement("div");
                        fallback.className = "kt-account-logo kt-account-logo-fallback";
                        fallback.style.background = service.color;
                        fallback.textContent = service.name.charAt(0);
                        img.replaceWith(fallback);
                    };
                    top.appendChild(img);
                } else {
                    const fallback = document.createElement("div");
                    fallback.className = "kt-account-logo kt-account-logo-fallback";
                    fallback.style.background = service.color;
                    fallback.textContent = "₱";
                    top.appendChild(fallback);
                }

                const nameBox = document.createElement("div");
                const name = document.createElement("div");
                name.className = "kt-account-name";
                name.textContent = account.nickname || service.name;

                const type = document.createElement("div");
                type.className = "kt-account-label";
                type.textContent = service.name;

                nameBox.append(name, type);
                top.appendChild(nameBox);

                const balance = document.createElement("div");
                balance.className = "kt-account-balance";
                balance.textContent = money(account.balance);

                const actions = document.createElement("div");
                actions.className = "kt-account-actions";

                const edit = document.createElement("button");
                edit.textContent = "Edit";
                edit.addEventListener("click", () => openModal(account.id));

                const remove = document.createElement("button");
                remove.className = "kt-remove";
                remove.textContent = "Remove";
                remove.addEventListener("click", () => deleteAccount(account.id));

                actions.append(edit, remove);
                card.append(top, balance, actions);
                grid.appendChild(card);
            });
        });

        ["ktAddAccount", "ktAddAccountBank"].forEach(id => {
            const button = document.getElementById(id);
            if (button) button.disabled = accounts.length >= 4;
        });
    }

    function openModal(id = null) {
        editingId = id;
        const existing = accounts.find(item => item.id === id);

        const backdrop = document.getElementById("ktAccountModal");
        const form = document.getElementById("ktAccountForm");
        const select = document.getElementById("ktAccountType");
        const nickname = document.getElementById("ktAccountNickname");
        const balance = document.getElementById("ktAccountBalance");
        const heading = document.getElementById("ktModalHeading");

        form.reset();
        heading.textContent = existing ? "Edit Account" : "Add Account";
        nickname.value = existing?.nickname || "";
        balance.value = existing ? existing.balance : "";

        select.innerHTML = `<option value="">Select account</option>`;
        Object.entries(services).forEach(([key, service]) => {
            const alreadyUsed = accounts.some(item => item.type === key && item.id !== id);
            if (alreadyUsed) return;

            const option = document.createElement("option");
            option.value = key;
            option.textContent = service.name;
            select.appendChild(option);
        });

        select.value = existing?.type || "";
        select.disabled = Boolean(existing);
        backdrop.classList.add("open");
    }

    function closeModal() {
        document.getElementById("ktAccountModal").classList.remove("open");
        editingId = null;
    }

    function deleteAccount(id) {
        const account = accounts.find(item => item.id === id);
        if (!account) return;

        if (!confirm("Remove " + services[account.type].name + " from your accounts?")) return;

        accounts = accounts.filter(item => item.id !== id);
        saveAccounts();
        renderAccounts();
    }

    function createModal() {
        const modal = document.createElement("div");
        modal.id = "ktAccountModal";
        modal.className = "kt-modal-backdrop";

        modal.innerHTML = `
            <div class="kt-account-modal">
                <h3 id="ktModalHeading">Add Account</h3>
                <p>Enter the balance you currently have in this account. You can add up to four different account types.</p>
                <form id="ktAccountForm">
                    <label for="ktAccountType">Account type</label>
                    <select id="ktAccountType" required></select>

                    <label for="ktAccountNickname">Account nickname (optional)</label>
                    <input id="ktAccountNickname" type="text" maxlength="30" placeholder="e.g. My personal GCash">

                    <label for="ktAccountBalance">Current balance (₱)</label>
                    <input id="ktAccountBalance" type="number" min="0" step="0.01" placeholder="0.00" required>

                    <div class="kt-modal-actions">
                        <button type="button" class="kt-modal-cancel" id="ktCancelAccount">Cancel</button>
                        <button type="submit" class="kt-modal-save">Save Account</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        document.getElementById("ktCancelAccount").addEventListener("click", closeModal);

        modal.addEventListener("click", event => {
            if (event.target === modal) closeModal();
        });

        document.getElementById("ktAccountForm").addEventListener("submit", event => {
            event.preventDefault();

            const type = document.getElementById("ktAccountType").value;
            const nickname = document.getElementById("ktAccountNickname").value.trim();
            const balance = Number(document.getElementById("ktAccountBalance").value);

            if (!type || !Number.isFinite(balance) || balance < 0) {
                alert("Please enter a valid account and balance.");
                return;
            }

            if (editingId) {
                const account = accounts.find(item => item.id === editingId);
                if (account) {
                    account.balance = balance;
                    account.nickname = nickname;
                }
            } else {
                if (accounts.length >= 4) {
                    alert("You can only add up to four accounts.");
                    return;
                }

                if (accounts.some(item => item.type === type)) {
                    alert("You have already added this account.");
                    return;
                }

                accounts.push({
                    id: Date.now(),
                    type,
                    nickname,
                    balance
                });
            }

            saveAccounts();
            closeModal();
            renderAccounts();
        });
    }

    function initialize() {
        if (!document.getElementById("overview") || !document.getElementById("banks")) {
            console.error("Krynt Track account manager: dashboard sections were not found.");
            return;
        }

        addStyles();
        createModal();
        createAccountPanel();
        createBankManager();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }
})();
