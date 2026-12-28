/* KRYNT TRACK - ACCOUNTS, TRANSACTIONS & TRANSFERS */
(() => {
  'use strict';

  const username = sessionStorage.getItem('kryntTrackUsername') || 'Admin';
  const accountKey = 'kryntTrackAccounts_' + username;
  const txKey = 'kryntTrackTransactions';

  const services = {
    cash: { name: 'Cash on Hand', logo: '', color: '#a855f7' },
    gcash: {
      name: 'GCash',
      logo: 'https://play-lh.googleusercontent.com/zHWdvutw3clyMpCuvOBcxg_CwKtA0ANzk3a51nbsI715Ucj9cyj7ifI_35LAPr8JY-zo1QerhSe0QzeBADdvXYc',
      color: '#007dff'
    },
    gotyme: {
      name: 'GoTyme',
      logo: 'https://play-lh.googleusercontent.com/GBPOVqoZ256NhQ8s1Ncc5ZzJuMP9ztdUusPznzS-pyvMatnq_IBm1UYUGMZdsPLPEpzp',
      color: '#00d9d9'
    },
    maya: {
      name: 'Maya',
      logo: 'https://play-lh.googleusercontent.com/3mdCz6nV-lcuaaU4HQabMdm8gX3lhLSiAnhgXCx3OoUH49YxHC_JKfiwkJnz8jDdNwrFXkr5m9LiQ2WedRGlpA',
      color: '#00a86b'
    },
    palawan: {
      name: 'PalawanPay',
      logo: 'https://play-lh.googleusercontent.com/j4jnrjgI9gDUSJ498tpnqeFnk3N25SKTi2zBZOLcnjy0WdFI3qQcI61qpweIKv7ge5w7YREUDPwjLND0yXUJwIM',
      color: '#f5c400'
    },
    paypal: {
      name: 'PayPal',
      logo: 'https://play-lh.googleusercontent.com/9SeHb3IaNFm7sXRQmWZaL5MHqVn4qcBGz12sPgjBisZCFMyZPOCXUFOZIttUu-CiTqQz3alXL7jxxGW1Y4fn',
      color: '#0066a1'
    },
    maribank: {
      name: 'MariBank',
      logo: 'https://play-lh.googleusercontent.com/YS6-5LOAs0jGFFHS8vg1n9WyMQhb3riYO9cwM8gu_T_Ld_LKXDQmZxNw6d3-sSnPy_HK0u_cHF6PbiCbY5r3AA',
      color: '#f28b22'
    }
  };

  const read = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : fallback;
    } catch {
      return fallback;
    }
  };

  let accounts = read(accountKey).slice(0, 4);
  let editing = null;

  const txRead = () => read(txKey);
  const txSave = list => localStorage.setItem(txKey, JSON.stringify(list));
  const save = () => localStorage.setItem(accountKey, JSON.stringify(accounts));

  const money = value =>
    '₱' + Number(value || 0).toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  const account = id =>
    accounts.find(item => String(item.id) === String(id));

  const label = item =>
    item ? (item.nickname || services[item.type]?.name || 'Account') : 'Unknown account';

  const safe = value =>
    String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));

  function logoHTML(item) {
    const service = services[item.type];

    if (service?.logo) {
      return `<img class="kt-picker-logo"
        src="${service.logo}"
        alt="${safe(service.name)}"
        onerror="this.outerHTML='<span class=\\'kt-picker-fallback\\'>${safe(service.name[0])}</span>'">`;
    }

    return `<span class="kt-picker-fallback"
      style="background:${service?.color || '#a855f7'}">₱</span>`;
  }

  function styles() {
    if (document.getElementById('ktAccountStyles')) return;

    const style = document.createElement('style');
    style.id = 'ktAccountStyles';

    style.textContent = `
      .kt-accounts-panel { margin:0 0 22px; padding:21px; background:rgba(19,14,28,.94); border:1px solid rgba(168,85,247,.2); border-radius:13px; }
      .kt-accounts-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:17px; }
      .kt-accounts-heading h3 { font-size:15px; margin:0 0 5px; }
      .kt-accounts-heading p, .kt-account-label { color:#95899f; font-size:10px; }
      .kt-account-total { font-size:22px; font-weight:800; margin:7px 0 18px; }
      .kt-account-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; }
      .kt-account-card { min-width:0; padding:15px; background:linear-gradient(145deg,#21152d,#100b18); border:1px solid rgba(168,85,247,.17); border-radius:11px; }
      .kt-account-top { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
      .kt-account-logo, .kt-picker-logo, .kt-picker-fallback { width:39px; height:39px; flex-shrink:0; border-radius:10px; object-fit:cover; background:#21152d; }
      .kt-picker-logo { width:28px; height:28px; }
      .kt-picker-fallback { display:inline-grid; place-items:center; color:white; font-weight:800; background:#a855f7; }
      .kt-account-name { font-size:11px; font-weight:700; }
      .kt-account-balance { font-size:17px; font-weight:800; }
      .kt-account-actions { display:flex; gap:7px; margin-top:13px; }
      .kt-account-actions button, .kt-add-button { padding:8px 11px; border:1px solid rgba(168,85,247,.2); border-radius:7px; background:rgba(168,85,247,.1); color:#d8b4fe; font-size:10px; }
      .kt-add-button { background:linear-gradient(110deg,#7e22ce,#a855f7); color:white; font-weight:700; }
      .kt-account-actions .kt-remove { color:#fb7185; }
      .kt-empty { padding:20px; text-align:center; color:#95899f; font-size:11px; border:1px dashed rgba(168,85,247,.2); border-radius:9px; }
      .kt-modal { position:fixed; inset:0; z-index:10000; display:none; align-items:center; justify-content:center; padding:16px; background:#000b; }
      .kt-modal.open { display:flex; }
      .kt-modal-box { width:100%; max-width:430px; max-height:90vh; overflow:auto; padding:22px; background:#130e1c; border:1px solid #56346d; border-radius:14px; }
      .kt-modal-box h3 { margin:0 0 8px; }
      .kt-modal-box p { color:#95899f; font-size:11px; margin-bottom:16px; }
      .kt-modal-box label { display:block; margin:12px 0 6px; color:#cfc3d8; font-size:11px; }
      .kt-modal-box input, .kt-modal-box select { width:100%; height:43px; padding:0 11px; background:#0b0811; color:white; border:1px solid #352743; border-radius:8px; }
      .kt-modal-actions { display:flex; gap:9px; margin-top:18px; }
      .kt-modal-actions button { flex:1; height:42px; border:0; border-radius:8px; color:white; background:#7e22ce; }
      .kt-modal-actions .cancel { background:#352743; }
      .kt-transfer-panel { border:1px solid rgba(20,184,166,.3); }
      .kt-transfer-panel h3 { color:#5eead4; }
      .kt-account-picker { display:flex; align-items:center; gap:9px; width:100%; min-height:44px; padding:6px 10px; text-align:left; color:white; background:#0b0811; border:1px solid #352743; border-radius:8px; }
      .kt-picker-menu { position:relative; }
      .kt-picker-options { position:absolute; top:calc(100% + 5px); left:0; right:0; z-index:20; display:none; max-height:230px; overflow:auto; background:#171020; border:1px solid #54346c; border-radius:9px; box-shadow:0 12px 30px #0009; }
      .kt-picker-menu.open .kt-picker-options { display:block; }
      .kt-picker-option { display:flex; align-items:center; gap:9px; width:100%; padding:9px 11px; color:white; background:transparent; border:0; text-align:left; }
      .kt-picker-option:hover { background:#352044; }
      .kt-picker-option small { display:block; color:#95899f; }
      .kt-transfer-record { color:#60a5fa !important; }
      .kt-transfer-badge { color:#60a5fa; font-size:9px; font-weight:800; letter-spacing:.7px; }
      .kt-transaction-account { color:#95899f; font-size:10px; margin-top:4px; }
      @media(max-width:600px) {
        .kt-accounts-panel { padding:16px; }
        .kt-account-grid { gap:9px; }
        .kt-account-card { padding:12px; }
        .kt-account-balance { font-size:15px; }
      }
    `;

    document.head.appendChild(style);
  }

  function renderAccounts() {
    const total = accounts.reduce(
      (sum, item) => sum + Number(item.balance || 0), 0
    );

    ['ktAccountTotal', 'ktAccountTotalBank'].forEach(id => {
      const element = document.getElementById(id);
      if (element) element.textContent = money(total);
    });

    ['ktAccountGrid', 'ktAccountGridBank'].forEach(id => {
      const grid = document.getElementById(id);
      if (!grid) return;

      grid.replaceChildren();

      if (!accounts.length) {
        grid.innerHTML = `
          <div class="kt-empty" style="grid-column:1/-1">
            No accounts yet. Add your first account.
          </div>`;
        return;
      }

      accounts.forEach(item => {
        const service = services[item.type];
        const card = document.createElement('article');
        card.className = 'kt-account-card';

        card.innerHTML = `
          <div class="kt-account-top">
            ${logoHTML(item)}
            <div>
              <div class="kt-account-name">${safe(label(item))}</div>
              <div class="kt-account-label">${safe(service.name)}</div>
            </div>
          </div>
          <div class="kt-account-balance">${money(item.balance)}</div>
          <div class="kt-account-actions">
            <button type="button" data-edit="${item.id}">Edit</button>
            <button type="button" class="kt-remove"
              data-remove="${item.id}">Remove</button>
          </div>`;

        grid.appendChild(card);
      });
    });

    ['ktAddAccount', 'ktAddAccountBank'].forEach(id => {
      const button = document.getElementById(id);
      if (button) button.disabled = accounts.length >= 4;
    });

    refreshAccountPickers();

    if (typeof window.renderDashboard === 'function') {
      window.renderDashboard();
    }
  }

  function panelHTML() {
    return `
      <div class="kt-accounts-heading">
        <div>
          <h3>My Accounts</h3>
          <p>Your cash and digital wallet balances</p>
        </div>
        <button class="kt-add-button" id="ktAddAccount">
          + Add Account
        </button>
      </div>
      <div style="color:#95899f;font-size:10px">
        Total Account Balance
      </div>
      <div class="kt-account-total" id="ktAccountTotal">₱0.00</div>
      <div class="kt-account-grid" id="ktAccountGrid"></div>`;
  }

  function createAccountPanel() {
    const overview = document.getElementById('overview');
    const stats = overview?.querySelector('.stats-grid');
    if (!stats) return;

    let panel = document.getElementById('ktAccountsPanel');

    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'ktAccountsPanel';
      panel.className = 'kt-accounts-panel';
      stats.insertAdjacentElement('afterend', panel);
    }

    panel.innerHTML = panelHTML();
  }

  function createBankPanel() {
    const page = document.getElementById('banks');
    if (!page) return;

    page.innerHTML = `
      <div class="section-heading">
        <div>
          <h2>My Accounts</h2>
          <p>Manage your cash and digital wallet balances.</p>
        </div>
      </div>
      <div class="kt-accounts-panel">
        <div class="kt-accounts-heading">
          <div>
            <h3>Account Management</h3>
            <p>Up to four different account types.</p>
          </div>
          <button class="kt-add-button" id="ktAddAccountBank">
            + Add Account
          </button>
        </div>
        <div style="color:#95899f;font-size:10px">
          Total Account Balance
        </div>
        <div class="kt-account-total" id="ktAccountTotalBank">₱0.00</div>
        <div class="kt-account-grid" id="ktAccountGridBank"></div>
      </div>`;
  }

  function modal() {
    if (document.getElementById('ktAccountModal')) return;

    const element = document.createElement('div');
    element.id = 'ktAccountModal';
    element.className = 'kt-modal';

    element.innerHTML = `
      <div class="kt-modal-box">
        <h3 id="ktAccountModalTitle">Add Account</h3>
        <p>Enter the current balance in this account.</p>

        <form id="ktAccountForm">
          <label>Account type</label>
          <select id="ktAccountType" required></select>

          <label>Account nickname (optional)</label>
          <input id="ktAccountNickname"
            maxlength="30" placeholder="e.g. Personal GCash">

          <label>Current balance (₱)</label>
          <input id="ktAccountBalance"
            type="number" min="0" step="0.01" required>

          <div class="kt-modal-actions">
            <button type="button" class="cancel"
              id="ktCancelAccount">Cancel</button>
            <button type="submit">Save Account</button>
          </div>
        </form>
      </div>`;

    document.body.appendChild(element);

    element.addEventListener('click', event => {
      if (event.target === element) {
        element.classList.remove('open');
      }
    });

    document.getElementById('ktCancelAccount').onclick = () => {
      element.classList.remove('open');
    };

    document.getElementById('ktAccountForm').onsubmit = event => {
      event.preventDefault();

      const type = document.getElementById('ktAccountType').value;
      const nickname = document.getElementById('ktAccountNickname').value.trim();
      const balance = Number(
        document.getElementById('ktAccountBalance').value
      );

      if (!type || !Number.isFinite(balance) || balance < 0) {
        return alert('Enter a valid account and balance.');
      }

      if (editing) {
        const existing = account(editing);

        if (existing) {
          existing.balance = balance;
          existing.nickname = nickname;
        }
      } else {
        if (accounts.length >= 4) {
          return alert('Maximum of four accounts.');
        }

        if (accounts.some(item => item.type === type)) {
          return alert('This account type is already added.');
        }

        accounts.push({ id: Date.now(), type, nickname, balance });
      }

      save();
      element.classList.remove('open');
      editing = null;
      renderAccounts();
    };
  }

  function openAccountModal(id = null) {
    editing = id;

    const existing = account(id);
    const select = document.getElementById('ktAccountType');

    select.innerHTML = '<option value="">Choose account</option>';

    Object.entries(services).forEach(([key, service]) => {
      const alreadyUsed = accounts.some(item =>
        item.type === key && String(item.id) !== String(id)
      );

      if (alreadyUsed) return;

      select.add(new Option(service.name, key));
    });

    select.value = existing?.type || '';
    select.disabled = Boolean(existing);

    document.getElementById('ktAccountNickname').value =
      existing?.nickname || '';

    document.getElementById('ktAccountBalance').value =
      existing?.balance ?? '';

    document.getElementById('ktAccountModalTitle').textContent =
      existing ? 'Edit Account' : 'Add Account';

    document.getElementById('ktAccountModal').classList.add('open');
  }

  function removeAccount(id) {
    const item = account(id);
    if (!item) return;

    const linked = txRead().some(transaction =>
      String(transaction.accountId) === String(id) ||
      String(transaction.fromAccountId) === String(id) ||
      String(transaction.toAccountId) === String(id)
    );

    if (linked) {
      return alert(
        'This account has transaction history. Delete or reassign its transactions first.'
      );
    }

    if (!confirm(`Remove ${label(item)}?`)) return;

    accounts = accounts.filter(item =>
      String(item.id) !== String(id)
    );

    save();
    renderAccounts();
  }

  function addPicker(container, labelText, id) {
    const wrap = document.createElement('div');
    wrap.className = 'form-group';

    wrap.innerHTML = `
      <label>${safe(labelText)}</label>
      <div class="kt-picker-menu" id="${id}Menu">
        <button type="button" class="kt-account-picker"
          id="${id}Button">
          <span class="kt-picker-fallback">?</span>
          <span>Select account</span>
          <span style="margin-left:auto">▾</span>
        </button>
        <div class="kt-picker-options" id="${id}Options"></div>
      </div>
      <input type="hidden" id="${id}" required>`;

    container.appendChild(wrap);

    const menu = wrap.querySelector('.kt-picker-menu');

    wrap.querySelector('button').onclick = () => {
      menu.classList.toggle('open');
    };

    document.addEventListener('click', event => {
      if (!menu.contains(event.target)) {
        menu.classList.remove('open');
      }
    });
  }

  function setPicker(id, accountId) {
    const item = account(accountId);
    const hidden = document.getElementById(id);
    const button = document.getElementById(id + 'Button');
    const options = document.getElementById(id + 'Options');

    if (!hidden || !button || !options) return;

    hidden.value = item ? String(item.id) : '';

    button.innerHTML = item
      ? `${logoHTML(item)}
         <span>${safe(label(item))}
           <small style="display:block;color:#95899f">
             ${safe(services[item.type].name)}
           </small>
         </span>
         <span style="margin-left:auto">▾</span>`
      : `<span class="kt-picker-fallback">?</span>
         <span>Select account</span>
         <span style="margin-left:auto">▾</span>`;

    options.replaceChildren();

    accounts.forEach(option => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'kt-picker-option';

      choice.innerHTML = `
        ${logoHTML(option)}
        <span>
          ${safe(label(option))}
          <small>
            ${safe(services[option.type].name)} · ${money(option.balance)}
          </small>
        </span>`;

      choice.onclick = () => {
        setPicker(id, option.id);
        document.getElementById(id + 'Menu').classList.remove('open');
      };

      options.appendChild(choice);
    });
  }

  function refreshAccountPickers() {
    ['transactionAccount', 'transferFrom', 'transferTo'].forEach(id => {
      const field = document.getElementById(id);
      if (field) setPicker(id, field.value);
    });

    const disabled = !accounts.length;

    ['transactionSubmit', 'transferSubmit'].forEach(id => {
      const button = document.getElementById(id);
      if (button) button.disabled = disabled;
    });
  }

  function addTransactionAccountField() {
    const form = document.getElementById('transactionForm');

    if (!form || document.getElementById('transactionAccount')) return;

    const field = document.createElement('div');
    field.id = 'ktTransactionAccountField';

    const submit = form.querySelector('button[type="submit"]');

    if (submit) {
      form.insertBefore(field, submit);
    } else {
      form.appendChild(field);
    }

    addPicker(field, 'Account *', 'transactionAccount');

    if (submit) {
      submit.id = 'transactionSubmit';
      submit.disabled = !accounts.length;
    }
  }

  function addTransferForm() {
    const page = document.getElementById('transactions');

    if (!page || document.getElementById('ktTransferPanel')) return;

    const panel = document.createElement('div');
    panel.id = 'ktTransferPanel';
    panel.className = 'panel kt-accounts-panel kt-transfer-panel';

    panel.innerHTML = `
      <h3>Transfer Between Accounts</h3>

      <p style="color:#95899f;font-size:11px">
        Move money between your own accounts.
        Transfers don't count as income or expenses.
      </p>

      <form id="ktTransferForm" class="data-form">
        <div id="ktTransferFromField"></div>
        <div id="ktTransferToField"></div>

        <div class="form-group">
          <label for="transferAmount">Amount (₱)</label>
          <input id="transferAmount" type="number"
            min="0.01" step="0.01" placeholder="0.00" required>
        </div>

        <div class="form-group">
          <label for="transferNote">Note (optional)</label>
          <input id="transferNote" maxlength="80"
            placeholder="e.g. Move savings">
        </div>

        <button id="transferSubmit" type="submit"
          class="primary-button"
          style="background:#0f766e">
          Transfer Money
        </button>
      </form>`;

    const history = document.getElementById('transactionHistory')
      ?.closest('.panel');

    if (history) {
      history.insertAdjacentElement('beforebegin', panel);
    } else {
      page.appendChild(panel);
    }

    addPicker(document.getElementById('ktTransferFromField'), 'From account *', 'transferFrom');
    addPicker(document.getElementById('ktTransferToField'), 'To account *', 'transferTo');

    document.getElementById('ktTransferForm').onsubmit = submitTransfer;
  }

  function round2(value) {
    return Math.round(Number(value) * 100) / 100;
  }

  function submitTransaction(event) {
    event.preventDefault();
    event.stopImmediatePropagation();

    const type = document.getElementById('transactionType').value;
    const description = document.getElementById('transactionDescription').value.trim();
    const amount = round2(document.getElementById('transactionAmount').value);
    const selected = account(document.getElementById('transactionAccount').value);

    if (!selected) return alert('Please select an account.');
    if (!description || !(amount > 0)) {
      return alert('Enter a valid description and amount.');
    }
    if (type === 'expense' && amount > round2(selected.balance)) {
      return alert('Invalid: insufficient balance in ' + label(selected) + '.');
    }

    selected.balance = round2(Number(selected.balance) +
      (type === 'income' ? amount : -amount));
    save();

    const list = txRead();
    list.unshift({
      id: Date.now(), type, description, amount,
      accountId: selected.id,
      accountName: label(selected),
      date: new Date().toISOString()
    });
    txSave(list);

    event.target.reset();
    setPicker('transactionAccount', '');
    renderAccounts();
  }

  function transferText(from, to, note) {
    return `Transferred from ${label(from)} to ${label(to)}` +
      (note ? ' — ' + note : '');
  }

  function submitTransfer(event) {
    event.preventDefault();

    const from = account(document.getElementById('transferFrom').value);
    const to = account(document.getElementById('transferTo').value);
    const amount = round2(document.getElementById('transferAmount').value);
    const note = document.getElementById('transferNote').value.trim();

    if (!from || !to) return alert('Select both accounts.');
    if (from === to) return alert('Choose two different accounts.');
    if (!(amount > 0)) return alert('Enter a valid amount.');
    if (amount > round2(from.balance)) {
      return alert('Invalid transfer: insufficient balance. ' +
        label(from) + ' only has ' + money(from.balance) + '.');
    }

    from.balance = round2(Number(from.balance) - amount);
    to.balance = round2(Number(to.balance) + amount);
    save();

    const list = txRead();
    list.unshift({
      id: Date.now(), type: 'transfer', amount, note,
      description: transferText(from, to, note),
      fromAccountId: from.id,
      toAccountId: to.id,
      fromAccountName: label(from),
      toAccountName: label(to),
      date: new Date().toISOString()
    });
    txSave(list);

    event.target.reset();
    setPicker('transferFrom', '');
    setPicker('transferTo', '');
    renderAccounts();
    alert('Transfer completed.');
  }

  function patchDashboard() {
    window.renderDashboard = function () {
      const transactions = txRead();
      const sum = (list, key) =>
        list.reduce((total, item) => total + Number(item[key] || 0), 0);
      const put = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
      };

      put('totalBalance', money(sum(accounts, 'balance')));
      put('totalIncome', money(sum(transactions.filter(t => t.type === 'income'), 'amount')));
      put('totalExpenses', money(sum(transactions.filter(t => t.type === 'expense'), 'amount')));
      put('totalGoals', read('kryntTrackGoals').length);

      function renderList(id, items, editable) {
        const element = document.getElementById(id);
        if (!element) return;

        element.replaceChildren();
        element.className = items.length ? 'record-list' : 'empty-state';
        if (!items.length) {
          element.textContent = 'No transactions recorded yet.';
          return;
        }

        const make = (tag, className, text) => {
          const node = document.createElement(tag);
          node.className = className;
          if (text) node.textContent = text;
          return node;
        };

        items.forEach(item => {
          const row = make('div', 'record-item');
          const main = make('div', 'record-main');
          const actions = make('div', 'record-actions');

          main.append(
            make('strong', '', item.description),
            make('small', '', new Date(item.date).toLocaleString('en-PH'))
          );
          if (item.type !== 'transfer') {
            const owner = account(item.accountId);
            main.append(make('small', 'kt-transaction-account',
              'Account: ' + (owner ? label(owner) :
                item.accountName || 'Previously recorded')));
          }

          const style = item.type === 'income' ? ['income-amount', '+']
            : item.type === 'transfer' ? ['kt-transfer-record', '⇄ ']
            : ['expense-amount', '−'];
          actions.append(make('span', 'record-amount ' + style[0],
            style[1] + money(item.amount)));
          if (item.type === 'transfer') {
            actions.append(make('small', 'kt-transfer-badge', 'TRANSFER'));
          }

          if (editable) {
            [['Edit', editTx], ['Delete', deleteTx]].forEach(([text, action]) => {
              const button = make('button', 'delete-button', text);
              button.onclick = () => action(item.id);
              actions.append(button);
            });
          }

          row.append(main, actions);
          element.append(row);
        });
      }

      renderList('transactionHistory', transactions, true);
      renderList('recentTransactions', transactions.slice(0, 5), false);
      window.renderGoals?.();
    };
  }

  // Undo oldTx, apply newTx (or nothing when deleting), block negative balances
  function changeBalances(oldTx, newTx) {
    const balances = new Map(accounts.map(a =>
      [String(a.id), Math.round(a.balance * 100)]));

    const apply = (tx, direction) => {
      const value = Math.round(tx.amount * 100) * direction;
      const changes = tx.type === 'transfer'
        ? [[tx.fromAccountId, -value], [tx.toAccountId, value]]
        : [[tx.accountId, tx.type === 'income' ? value : -value]];
      changes.forEach(([key, change]) => {
        if (balances.has(String(key))) {
          balances.set(String(key), balances.get(String(key)) + change);
        }
      });
    };

    apply(oldTx, -1);
    if (newTx) apply(newTx, 1);

    if ([...balances.values()].some(value => value < 0)) {
      alert('Invalid: insufficient balance for this change.');
      return false;
    }

    accounts.forEach(a => { a.balance = balances.get(String(a.id)) / 100; });
    save();
    return true;
  }

  function deleteTx(id) {
    const list = txRead();
    const item = list.find(t => String(t.id) === String(id));
    if (!item || !confirm(
      'Delete this transaction? The account balance will be reversed.'
    )) return;
    if (!changeBalances(item, null)) return;

    txSave(list.filter(t => t !== item));
    renderAccounts();
  }

  function editTx(id) {
    const list = txRead();
    const item = list.find(t => String(t.id) === String(id));
    if (!item) return;

    const isTransfer = item.type === 'transfer';
    const linked = item.accountId != null;
    const options = selected => accounts.map(a =>
      `<option value="${a.id}" ${String(a.id) === String(selected) ? 'selected' : ''}>
        ${safe(label(a))} (${money(a.balance)})</option>`).join('');
    const note = item.note ??
      String(item.description).split(' — ').slice(1).join(' — ');

    const box = document.createElement('div');
    box.className = 'kt-modal open';
    box.innerHTML = `
      <div class="kt-modal-box">
        <h3>Edit ${safe(item.type)}</h3>
        <form>
          <label>${isTransfer ? 'Note (optional)' : 'Description'}</label>
          <input name="text" maxlength="80" ${isTransfer ? '' : 'required'}
            value="${safe(isTransfer ? note : item.description)}">
          <label>Amount (₱)</label>
          <input name="amount" type="number" min="0.01" step="0.01"
            required value="${Number(item.amount)}">
          ${isTransfer ? `
            <label>From</label>
            <select name="from">${options(item.fromAccountId)}</select>
            <label>To</label>
            <select name="to">${options(item.toAccountId)}</select>`
          : linked ? `
            <label>Account</label>
            <select name="account">${options(item.accountId)}</select>` : ''}
          <div class="kt-modal-actions">
            <button type="button" class="cancel">Cancel</button>
            <button type="submit">Save Changes</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(box);
    box.querySelector('.cancel').onclick = () => box.remove();

    box.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.target);
      const text = data.get('text').trim();
      const amount = round2(data.get('amount'));
      if (!(amount > 0) || (!isTransfer && !text)) {
        return alert('Invalid: check the description and amount.');
      }

      const next = { ...item, amount };
      if (isTransfer) {
        const from = account(data.get('from'));
        const to = account(data.get('to'));
        if (!from || !to || from === to) {
          return alert('Invalid: choose two different accounts.');
        }
        Object.assign(next, {
          note: text,
          description: transferText(from, to, text),
          fromAccountId: from.id,
          toAccountId: to.id,
          fromAccountName: label(from),
          toAccountName: label(to)
        });
      } else {
        next.description = text;
        if (linked) {
          const chosen = account(data.get('account'));
          if (!chosen) return alert('Invalid: select an account.');
          next.accountId = chosen.id;
          next.accountName = label(chosen);
        }
      }

      if (!changeBalances(item, next)) return;
      txSave(list.map(t => t === item ? next : t));
      box.remove();
      renderAccounts();
    };
  }

  // Account types with logos in the Add/Edit Account window
  function showTypeLogos() {
    const select = document.getElementById('ktAccountType');
    select.style.display = 'none';
    select.required = false;

    let list = document.getElementById('ktTypeList');
    if (!list) {
      list = document.createElement('div');
      list.id = 'ktTypeList';
      select.after(list);
    }
    list.replaceChildren();

    Array.from(select.options).forEach(option => {
      if (!option.value || (select.disabled && option.value !== select.value)) return;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'kt-picker-option';
      button.innerHTML = logoHTML({ type: option.value }) +
        `<span>${safe(option.text)}</span>`;
      const mark = () => list.querySelectorAll('button').forEach(other => {
        other.style.background = other === button ? '#352044' : '';
      });
      button.onclick = () => { select.value = option.value; mark(); };
      list.appendChild(button);
      if (option.value === select.value) mark();
    });
  }

  function init() {
    styles();

    const blue = document.createElement('style');
    blue.textContent =
      '.kt-transfer-record, .kt-transfer-badge { color:#60a5fa !important; }';
    document.head.appendChild(blue);

    createAccountPanel();
    createBankPanel();
    modal();
    addTransactionAccountField();
    addTransferForm();
    patchDashboard();

    document.addEventListener('click', event => {
      const edit = event.target.closest('[data-edit]');
      const remove = event.target.closest('[data-remove]');
      const add = event.target.closest('#ktAddAccount, #ktAddAccountBank');

      if (edit) openAccountModal(edit.dataset.edit);
      if (add) openAccountModal();
      if (edit || add) showTypeLogos();
      if (remove) removeAccount(remove.dataset.remove);
    });

    document.getElementById('transactionForm')
      ?.addEventListener('submit', submitTransaction, true);

    renderAccounts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
