
/* =========================================
   KRYNT TRACK - MY ACCOUNTS
   Maximum: 4 accounts per user
========================================= */

(() => {
    "use strict";

    const $ = id => document.getElementById(id);
    const username =
        sessionStorage.getItem("kryntTrackUsername") || "Admin";

    const STORAGE_KEY =
        "kryntTrackAccounts_" + username.toLowerCase();

    const MAX_ACCOUNTS = 4;

    const accountTypes = {
        gcash: {
            name: "GCash",
            domain: "gcash.com",
            type: "Wallet"
        },
        gotyme: {
            name: "GoTyme",
            domain: "gotyme.com.ph",
            type: "Bank"
        },
        maya: {
            name: "Maya",
            domain: "maya.ph",
            type: "Wallet"
        },
        palawanpay: {
            name: "PalawanPay",
            domain: "palawanpay.com",
            type: "Wallet"
        },
        paypal: {
            name: "PayPal",
            domain: "paypal.com",
            type: "Wallet"
        },
        maribank: {
            name: "MariBank",
            domain: "maribank.ph",
            type: "Bank"
        },
        cash: {
            name: "Cash on Hand",
            domain: "",
            type: "Cash"
        }
    };

    let accounts = [];

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        accounts = Array.isArray(saved) ? saved.slice(0, MAX_ACCOUNTS) : [];
    } catch {
        accounts = [];
    }

    function money(value) {
        return "₱" + Number(value || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    }

    function logoURL(key) {
        const domain = accountTypes[key].domain;

        if (!domain) return "";

        return "https://www.google.com/s2/favicons?domain=" +
            encodeURIComponent(domain) + "&sz=128";
    }

    function createLogo(key) {
        const logo = document.createElement("div");
        logo.className = "kt-account-logo";

        if (key === "cash") {
            logo.textContent = "₱";
            return logo;
        }

        const image = document.createElement("img");
        image.src = logoURL(key);
        image.alt = accountTypes[key].name + " logo";

        image.onerror = () => {
            logo.textContent = accountTypes[key].name
                .split(" ")
                .map(word => word[0])
                .join("")
                .slice(0, 2);
        };

        logo.appendChild(image);
        return logo;
    }

    function addStyles() {
        if ($("ktAccountStyles")) return;

        const style = document.createElement("style");
        style.id = "ktAccountStyles";

        style.textContent = `
            .kt-overview-accounts {
                margin: 24px 0;
            }

            .kt-networth {
                padding: 23px;
                margin-bottom: 15px;
                background: linear-gradient(135deg,#21132f,#130e1c);
                border: 1px solid rgba(168,85,247,.25);
                border-radius: 14px;
            }

            .kt-networth-label {
                color: #b9a8ca;
                font-size: 12px;
                margin-bottom: 9px;
            }

            .kt-networth-total {
                font-size: 27px;
                font-weight: 800;
            }

            .kt-account-grid {
                display: grid;
                grid-template-columns: repeat(2,minmax(0,1fr));
                gap: 13px;
            }

            .kt-account-card {
                min-height: 160px;
                padding: 17px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background: #130e1c;
                border: 1px solid rgba(168,85,247,.18);
                border-radius: 13px;
                cursor: pointer;
                transition: .2s;
            }

            .kt-account-card:hover {
                border-color: #a855f7;
                transform: translateY(-2px);
            }

            .kt-account-top {
                display: flex;
                align-items: center;
                gap: 11px;
                min-width: 0;
            }

            .kt-account-logo {
                width: 48px;
                height: 48px;
                min-width: 48px;
                border-radius: 12px;
                display: grid;
                place-items: center;
                overflow: hidden;
                background: #fff;
                color: #7e22ce;
                font-weight: 800;
                font-size: 16px;
            }

            .kt-account-logo img {
                width: 100%;
                height: 100%;
                object-fit: contain;
                padding: 5px;
            }

            .kt-account-name {
                font-size: 13px;
                font-weight: 700;
                overflow-wrap: anywhere;
            }

            .kt-account-balance {
                font-size: 20px;
                font-weight: 800;
                margin-top: 20px;
                overflow-wrap: anywhere;
            }

            .kt-account-type {
                font-size: 11px;
                color: #95899f;
                margin-top: 5px;
            }

            .kt-account-manage {
                text-align: center;
                margin: 17px 0 5px;
            }

            .kt-account-manage button {
                background: transparent;
                border: 0;
                color: #c084fc;
                font-weight: 700;
                padding: 10px;
            }

            .kt-account-form {
                display: grid;
                gap: 14px;
                margin-top: 18px;
            }

            .kt-account-form label {
                display: block;
                font-size: 11px;
                color: #cfc3d8;
                margin-bottom: 7px;
            }

            .kt-account-form input,
            .kt-account-form select {
                width: 100%;
                height: 44px;
                padding: 0 12px;
                color: white;
                background: #0b0811;
                border: 1px solid #352743;
                border-radius: 8px;
            }

            .kt-account-actions {
                display: flex;
                gap: 8px;
                flex-wrap: wrap;
            }

            .kt-account-empty {
                padding: 24px 12px;
                text-align: center;
                color: #95899f;
                background: rgba(255,255,255,.02);
                border: 1px dashed rgba(168,85,247,.25);
                border-radius: 12px;
                font-size: 12px;
            }

            .kt-account-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                padding: 13px;
                margin-bottom: 9px;
                background: rgba(255,255,255,.025);
                border: 1px solid rgba(255,255,255,.06);
                border-radius: 10px;
            }

            .kt-account-row-left {
                display: flex;
                align-items: center;
                gap: 10px;
                min-width: 0;
            }

            .kt-account-row-info strong {
                display: block;
                font-size: 12px;
            }

            .kt-account-row-info small {
                display: block;
                margin-top: 5px;
                color: #95899f;
                font-size: 10px;
            }

            .kt-account-row-actions {
                display: flex;
                gap: 6px;
            }

            .kt-account-row-actions button {
                padding: 7px 9px;
                border: 1px solid rgba(168,85,247,.25);
                border-radius: 7px;
                color: #c084fc;
                background: rgba(168,85,247,.08);
                font-size: 10px;
            }

            @media(max-width:600px) {
                .kt-account-card {
                    min-height: 155px;
                    padding: 14px;
                }

                .kt-account-balance {
                    font-size: 17px;
                }

                .kt-account-logo {
                    width: 43px;
                    height: 43px;
                    min-width: 43px;
                }
            }
        `;

        document.head.appendChild(style);
    }

    function createOverview() {
        const overview = $("overview");
        const stats = overview?.querySelector(".stats-grid");

        if (!overview || !stats || $("ktOverviewAccounts")) return;

        const section = document.createElement("div");
        section.id = "ktOverviewAccounts";
        section.className = "kt-overview-accounts";

        stats.insertAdjacentElement("afterend", section);

        renderOverview();
    }

    function renderOverview() {
        const section = $("ktOverviewAccounts");
        if (!section) return;

        const total = accounts.reduce(
            (sum, account) => sum + Number(account.balance || 0),
            0
        );

        section.replaceChildren();

        const netWorth = document.createElement("div");
        netWorth.className = "kt-networth";

        const label = document.createElement("div");
        label.className = "kt-networth-label";
        label.textContent = "Total Net Worth";

        const amount = document.createElement("div");
        amount.className = "kt-networth-total";
        amount.textContent = money(total);

        netWorth.append(label, amount);
        section.appendChild(netWorth);

        if (!accounts.length) {
            const empty = document.createElement("div");
            empty.className = "kt-account-empty";
            empty.textContent =
                "No accounts added yet. Add your first account below.";

            section.appendChild(empty);
        } else {
            const grid = document.createElement("div");
            grid.className = "kt-account-grid";

            accounts.forEach(account => {
                const card = document.createElement("article");
                card.className = "kt-account-card";

                const top = document.createElement("div");
                top.className = "kt-account-top";

                top.appendChild(createLogo(account.type));

                const name = document.createElement("div");
                name.className = "kt-account-name";
                name.textContent = accountTypes[account.type].name;

                top.appendChild(name);

                const bottom = document.createElement("div");

                const balance = document.createElement("div");
                balance.className = "kt-account-balance";
                balance.textContent = money(account.balance);

                const type = document.createElement("div");
                type.className = "kt-account-type";
                type.textContent = accountTypes[account.type].type;

                bottom.append(balance, type);
                card.append(top, bottom);

                card.addEventListener("click", () => showPage("banks"));

                grid.appendChild(card);
            });

            section.appendChild(grid);
        }

        const manage = document.createElement("div");
        manage.className = "kt-account-manage";

        const button = document.createElement("button");
        button.textContent = "Manage Accounts  ›";
        button.addEventListener("click", () => showPage("banks"));

        manage.appendChild(button);
        section.appendChild(manage);
    }

    function buildManager() {
        const page = $("banks");
        if (!page) return;

        page.replaceChildren();

        const heading = document.createElement("div");
        heading.className = "section-heading";

        const title = document.createElement("h2");
        title.textContent = "My Accounts";

        const description = document.createElement("p");
        description.textContent =
            "Manage your wallets, banks, and cash balance.";

        heading.append(title, description);

        const formPanel = document.createElement("div");
        formPanel.className = "panel";

        const formTitle = document.createElement("h3");
        formTitle.textContent = "Add Account";

        const form = document.createElement("form");
        form.id = "ktAccountForm";
        form.className = "kt-account-form";

        const typeGroup = document.createElement("div");
        const typeLabel = document.createElement("label");
        typeLabel.textContent = "Account Type";

        const select = document.createElement("select");
        select.id = "ktAccountType";
        select.required = true;

        Object.entries(accountTypes).forEach(([key, value]) => {
            const option = document.createElement("option");
            option.value = key;
            option.textContent = value.name;
            select.appendChild(option);
        });

        typeGroup.append(typeLabel, select);

        const balanceGroup = document.createElement("div");
        const balanceLabel = document.createElement("label");
        balanceLabel.textContent = "Current Balance (₱)";

        const input = document.createElement("input");
        input.id = "ktAccountBalance";
        input.type = "number";
        input.min = "0";
        input.step = "0.01";
        input.placeholder = "0.00";
        input.required = true;

        balanceGroup.append(balanceLabel, input);

        const submit = document.createElement("button");
        submit.className = "primary-button";
        submit.type = "submit";
        submit.textContent = "Add Account";

        form.append(typeGroup, balanceGroup, submit);
        formPanel.append(formTitle, form);

        const listPanel = document.createElement("div");
        listPanel.className = "panel";

        const listTitle = document.createElement("h3");
        listTitle.textContent = "Your Accounts";

        const list = document.createElement("div");
        list.id = "ktAccountList";

        listPanel.append(listTitle, list);

        page.append(heading, formPanel, listPanel);

        form.addEventListener("submit", event => {
            event.preventDefault();

            const type = select.value;
            const balance = Number(input.value);

            if (accounts.length >= MAX_ACCOUNTS) {
                alert("You can only add up to 4 accounts.");
                return;
            }

            if (accounts.some(account => account.type === type)) {
                alert("You have already added this account.");
                return;
            }

            if (!Number.isFinite(balance) || balance < 0) {
                alert("Please enter a valid balance.");
                return;
            }

            accounts.push({
                id: Date.now(),
                type,
                balance
            });

            save();
            form.reset();
            renderAll();
        });

        renderManager();
    }

    function renderManager() {
        const list = $("ktAccountList");
        const form = $("ktAccountForm");
        const select = $("ktAccountType");

        if (!list || !form || !select) return;

        list.replaceChildren();

        Array.from(select.options).forEach(option => {
            option.disabled = accounts.some(
                account => account.type === option.value
            );
        });

        const submit = form.querySelector("button[type='submit']");
        const full = accounts.length >= MAX_ACCOUNTS;

        submit.disabled = full;
        submit.textContent = full
            ? "Maximum of 4 Accounts Reached"
            : "Add Account";

        if (!accounts.length) {
            const empty = document.createElement("div");
            empty.className = "kt-account-empty";
            empty.textContent = "You haven't added any accounts yet.";
            list.appendChild(empty);
            return;
        }

        accounts.forEach(account => {
            const row = document.createElement("div");
            row.className = "kt-account-row";

            const left = document.createElement("div");
            left.className = "kt-account-row-left";

            left.appendChild(createLogo(account.type));

            const info = document.createElement("div");
            info.className = "kt-account-row-info";

            const name = document.createElement("strong");
            name.textContent = accountTypes[account.type].name;

            const balance = document.createElement("small");
            balance.textContent = money(account.balance);

            info.append(name, balance);
            left.appendChild(info);

            const actions = document.createElement("div");
            actions.className = "kt-account-row-actions";

            const edit = document.createElement("button");
            edit.textContent = "Edit";
            edit.addEventListener("click", () => {
                const answer = prompt(
                    "Enter the new balance:",
                    String(account.balance)
                );

                if (answer === null) return;

                const value = Number(answer);

                if (!Number.isFinite(value) || value < 0) {
                    alert("Please enter a valid balance.");
                    return;
                }

                account.balance = value;
                save();
                renderAll();
            });

            const remove = document.createElement("button");
            remove.textContent = "Delete";
            remove.addEventListener("click", () => {
                if (!confirm("Delete this account?")) return;

                accounts = accounts.filter(
                    item => item.id !== account.id
                );

                save();
                renderAll();
            });

            actions.append(edit, remove);
            row.append(left, actions);
            list.appendChild(row);
        });
    }

    function showPage(page) {
        document.querySelectorAll(".page-section").forEach(section => {
            section.classList.toggle("active", section.id === page);
        });

        document.querySelectorAll(".nav-item[data-page]").forEach(button => {
            button.classList.toggle("active", button.dataset.page === page);
        });

        const title = $("pageTitle");
        if (title) {
            title.textContent = page === "banks"
                ? "My Accounts"
                : page === "overview" ? "Overview" : title.textContent;
        }

        $("sidebar")?.classList.remove("open");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function renderAll() {
        renderOverview();
        renderManager();
    }

    function initialize() {
        addStyles();

        const banksButton = document.querySelector(
            '.nav-item[data-page="banks"]'
        );

        if (banksButton) {
            const label = banksButton.querySelector("span:last-child");
            if (label) label.textContent = "My Accounts";
        }

        createOverview();
        buildManager();
        renderAll();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }
})();
