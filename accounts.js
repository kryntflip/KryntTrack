/* KRYNT TRACK - ACCOUNTS, TRANSACTIONS & TRANSFERS */
(() => {
  'use strict';

  const username = sessionStorage.getItem('kryntTrackUsername') || 'Guest';
  const accountUserId = window.KryntAuthUserId || '';
  const accountKey = accountUserId
    ? 'kryntTrackAccounts_UID_' + accountUserId
    : 'kryntTrackAccounts_' + username;
  const legacyAccountKey = 'kryntTrackAccounts_' + username;
  const txKey = 'kryntTrackTransactions';

  // Resolve bundled logos from this script's own location, not the page URL.
  const accountsScriptUrl = document.currentScript?.src || window.location.href;
  const logoAssetBase = new URL('assets/logos/', new URL('.', accountsScriptUrl)).href;

  // Placeholder badge. To use a real logo, replace badge(...) with 'image address'
  const badge = (text, color) => 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
    '<rect width="48" height="48" fill="' + color + '"/>' +
    '<text x="24" y="31" font-family="sans-serif" font-size="19" font-weight="bold" ' +
    'fill="white" text-anchor="middle">' + text + '</text></svg>');

  const services = {
    cash: {
      name: 'Cash on Hand',
      logo: 'cash.svg',
      color: '#166534'
    },
    shopeepay: { name: 'ShopeePay', logo: 'https://play-lh.googleusercontent.com/MlQZQlr1omKvtbYDvXwFxsGoG806YvcaBC79Yz6rmvjebwPZraG-KJI_U2xvJ48AGyVCCVq7yk8lJ0MPQql6Iw=w240-h480', color: '#ee4d2d' },
    lazada: { name: 'Lazada', logo: 'https://play-lh.googleusercontent.com/VCeHbXfiD4lKVa-zFm2QEpX-ldJDvhCMAZS16JNXTxHpbF_BFNeVB-g5NKzArYeYs8KU3ASlL2ZBN44-fGg0zA=w240-h480', color: '#0f146d' },
    tiktok: { name: 'TikTok', logo: 'https://play-lh.googleusercontent.com/2o7iuqPe-0msP3DvNhzoOgNo4eZ6GkL_RtGVeKyBn5UBQAW5cw-GW5V3wDOHB1yTQuqWzrFLFOv2u4_5ea1uhg=w240-h480', color: '#111111' },
    gcash: {
      name: 'GCash',
      logo: 'https://play-lh.googleusercontent.com/zHWdvutw3clyMpCuvOBcxg_CwKtA0ANzk3a51nbsI715Ucj9cyj7ifI_35LAPr8JY-zo1QerhSe0QzeBADdvXYc=w240-h480',
      color: '#007dff'
    },
    gotyme: {
      name: 'GoTyme',
      logo: 'https://play-lh.googleusercontent.com/pcsb/AEecphay4oCERH2S9fLNnLGrZbNQWxW7P9cf8m--NNii0aIKi3dg2i51VhpWrTJyI2qThez-wbx3lOpIPagy8vfADLoNolA7bF0=w240-h480',
      color: '#00d9d9'
    },
    maya: {
      name: 'Maya',
      logo: 'https://play-lh.googleusercontent.com/3mdCz6nV-lcuaaU4HQabMdm8gX3lhLSiAnhgXCx3OoUH49YxHC_JKfiwkJnz8jDdNwrFXkr5m9LiQ2WedRGlpA=w240-h480',
      color: '#00a86b'
    },
    palawan: {
      name: 'PalawanPay',
      logo: 'https://play-lh.googleusercontent.com/j4jnrjgI9gDUSJ498tpnqeFnk3N25SKTi2zBZOLcnjy0WdFI3qQcI61qpweIKv7ge5w7YREUDPwjLND0yXUJwIM=w240-h480',
      color: '#f5c400'
    },
    paypal: {
      name: 'PayPal',
      logo: 'https://play-lh.googleusercontent.com/9SeHb3IaNFm7sXRQmWZaL5MHqVn4qcBGz12sPgjBisZCFMyZPOCXUFOZIttUu-CiTqQz3alXL7jxxGW1Y4fn=w240-h480',
      color: '#0066a1'
    },
    maribank: {
      name: 'MariBank',
      logo: 'https://play-lh.googleusercontent.com/pcsb/AEecphYFMjtagVOwv6J0T37pe66zBgWr9zbJaYgoPgWJfMP4Ycejf2A19T-vDpWCu5tb3mGFXkDYFeaOhsvkUPYQlpiXfhdJOVI=w240-h480',
      color: '#f28b22'
    },
    autosweep: { name: 'Autosweep', logo: 'https://www.google.com/s2/favicons?domain=autosweeprfid.com&sz=256', color: '#0b5ca8' },
    beep: { name: 'Beep', logo: 'https://www.google.com/s2/favicons?domain=beep.com.ph&sz=256', color: '#ef7d00' },
    grabpay: { name: 'GrabPay', logo: 'https://www.google.com/s2/favicons?domain=grab.com&sz=256', color: '#00a859' },
    hellomoney: { name: 'HelloMoney', logo: 'https://www.google.com/s2/favicons?domain=aub.com.ph&sz=256', color: '#ef7d00' },
    hellopagibig: { name: 'HelloPag-IBIG', logo: 'https://www.google.com/s2/favicons?domain=pagibigfund.gov.ph&sz=256', color: '#00529b' },
    joyridepay: { name: 'JoyRide Pay', logo: 'https://www.google.com/s2/favicons?domain=joyride.com.ph&sz=256', color: '#e31e25' },
    marcopay: { name: 'MarCoPay', logo: 'https://www.google.com/s2/favicons?domain=marcopay.com&sz=256', color: '#173d75' },
    mcash: { name: 'MCash', logo: 'https://www.google.com/s2/favicons?domain=mlhuillier.com&sz=256', color: '#ed1c24' },
    pandapay: { name: 'PandaPay', logo: 'https://www.google.com/s2/favicons?domain=foodpanda.ph&sz=256', color: '#e83e8c' },
    payoneer: { name: 'Payoneer', logo: 'https://www.google.com/s2/favicons?domain=payoneer.com&sz=256', color: '#ff4800' },
    peddlr: { name: 'Peddlr', logo: 'https://www.google.com/s2/favicons?domain=peddlr.io&sz=256', color: '#6b4eff' },
    raketph: { name: 'Raket.PH', logo: 'https://www.google.com/s2/favicons?domain=raket.ph&sz=256', color: '#ff6b35' },
    shopback: { name: 'ShopBack', logo: 'https://www.google.com/s2/favicons?domain=shopback.ph&sz=256', color: '#f15a29' },
    starbucks: { name: 'Starbucks', logo: 'https://www.google.com/s2/favicons?domain=starbucks.com.ph&sz=256', color: '#00704a' },
    tripko: { name: 'TRIPKO', logo: 'https://www.google.com/s2/favicons?domain=tripko.com.ph&sz=256', color: '#008a9b' },
    vybe: { name: 'VYBE', logo: 'https://www.google.com/s2/favicons?domain=bpi.com.ph&sz=256', color: '#b41f35' },
    afsplai: { name: 'AFSPLAI', logo: 'https://www.google.com/s2/favicons?domain=afpslai.com&sz=256', color: '#164b82' },
    atome: { name: 'Atome', logo: 'https://www.google.com/s2/favicons?domain=atome.ph&sz=256', color: '#252b56' },
    aub: { name: 'AUB', logo: 'https://www.google.com/s2/favicons?domain=aub.com.ph&sz=256', color: '#ef7d00' },
    bankcom: { name: 'BankCom', logo: 'https://www.google.com/s2/favicons?domain=bankcom.com.ph&sz=256', color: '#004b8d' },
    banko: { name: 'BanKo', logo: 'https://www.google.com/s2/favicons?domain=banko.com.ph&sz=256', color: '#e85d26' },
    bdo: { name: 'BDO', logo: 'https://www.google.com/s2/favicons?domain=bdo.com.ph&sz=256', color: '#003b71' },
    bankofmakati: { name: 'Bank of Makati', logo: 'https://www.google.com/s2/favicons?domain=bankofmakati.com.ph&sz=256', color: '#087c49' },
    bpi: { name: 'BPI', logo: 'https://www.google.com/s2/favicons?domain=bpi.com.ph&sz=256', color: '#b21f2d' },
    cbs: { name: 'CBS', logo: 'https://www.google.com/s2/favicons?domain=cbs.com.ph&sz=256', color: '#145c9e' },
    cebuana: { name: 'Cebuana', logo: 'https://www.google.com/s2/favicons?domain=cebuanalhuillier.com&sz=256', color: '#087d46' },
    chinabank: { name: 'China Bank', logo: 'https://www.google.com/s2/favicons?domain=chinabank.ph&sz=256', color: '#b51f2b' },
    cimb: { name: 'CIMB', logo: 'https://www.google.com/s2/favicons?domain=cimbbank.com.ph&sz=256', color: '#7a1d4a' },
    citysavings: { name: 'City Savings', logo: 'https://www.google.com/s2/favicons?domain=citysavings.com.ph&sz=256', color: '#006b9b' },
    cooperativebank: { name: 'Cooperative Bank', logo: 'https://www.google.com/s2/favicons?domain=coopbank.com.ph&sz=256', color: '#287a48' },
    ctbc: { name: 'CTBC', logo: 'https://www.google.com/s2/favicons?domain=ctbcbank.com.ph&sz=256', color: '#d22c2c' },
    dbp: { name: 'DBP', logo: 'https://www.google.com/s2/favicons?domain=dbp.ph&sz=256', color: '#007c45' },
    diskartech: { name: 'DiskarTech', logo: 'https://www.google.com/s2/favicons?domain=diskartech.ph&sz=256', color: '#ed6b25' },
    eastwest: { name: 'EastWest', logo: 'https://www.google.com/s2/favicons?domain=eastwestbanker.com&sz=256', color: '#ed1c24' },
    farmbank: { name: 'FarmBank', logo: 'https://www.google.com/s2/favicons?domain=farmbank.com.ph&sz=256', color: '#3b7c3f' },
    hsbc: { name: 'HSBC', logo: 'https://www.google.com/s2/favicons?domain=hsbc.com.ph&sz=256', color: '#db0011' },
    komo: { name: 'Komo', logo: 'https://www.google.com/s2/favicons?domain=komo.ph&sz=256', color: '#007f8b' },
    landbank: { name: 'Landbank', logo: 'https://www.google.com/s2/favicons?domain=landbank.com&sz=256', color: '#007a3d' },
    maybank: { name: 'Maybank', logo: 'https://www.google.com/s2/favicons?domain=maybank.com.ph&sz=256', color: '#f5c400' },
    metrobank: { name: 'Metrobank', logo: 'https://www.google.com/s2/favicons?domain=metrobank.com.ph&sz=256', color: '#003b70' },
    netbank: { name: 'Netbank', logo: 'https://www.google.com/s2/favicons?domain=netbank.ph&sz=256', color: '#007c91' },
    ofbank: { name: 'OFBank', logo: 'https://www.google.com/s2/favicons?domain=ofbank.com.ph&sz=256', color: '#006b3f' },
    ownbank: { name: 'OwnBank', logo: 'https://www.google.com/s2/favicons?domain=ownbank.com.ph&sz=256', color: '#005a9c' },
    pagibig: { name: 'Pag-IBIG', logo: 'https://www.google.com/s2/favicons?domain=pagibigfund.gov.ph&sz=256', color: '#00529b' },
    pbb: { name: 'PBB', logo: 'https://www.google.com/s2/favicons?domain=pbb.com.ph&sz=256', color: '#005a9c' },
    pbcom: { name: 'PBCOM', logo: 'https://www.google.com/s2/favicons?domain=pbcom.com.ph&sz=256', color: '#006b52' },
    pnb: { name: 'PNB', logo: 'https://www.google.com/s2/favicons?domain=pnb.com.ph&sz=256', color: '#006b45' },
    psbank: { name: 'PSBank', logo: 'https://www.google.com/s2/favicons?domain=psbank.com.ph&sz=256', color: '#ed1c24' },
    rcbc: { name: 'RCBC', logo: 'https://www.google.com/s2/favicons?domain=rcbc.com&sz=256', color: '#b21f2d' },
    ruralbank: { name: 'Rural Bank', logo: 'https://www.google.com/s2/favicons?domain=bsp.gov.ph&sz=256', color: '#387a45' },
    salmon: { name: 'Salmon', logo: 'https://www.google.com/s2/favicons?domain=salmon.ph&sz=256', color: '#e65a3b' },
    securitybank: { name: 'Security Bank', logo: 'https://www.google.com/s2/favicons?domain=securitybank.com&sz=256', color: '#d51f2a' },
    singlife: { name: 'Singlife', logo: 'https://www.google.com/s2/favicons?domain=singlife.com&sz=256', color: '#ef7d00' },
    tonik: { name: 'Tonik', logo: 'https://www.google.com/s2/favicons?domain=tonikbank.com&sz=256', color: '#7a4db5' },
    unionbank: { name: 'UnionBank', logo: 'https://www.google.com/s2/favicons?domain=unionbankph.com&sz=256', color: '#b51f2b' },
    uniondigital: { name: 'UnionDigital', logo: 'https://www.google.com/s2/favicons?domain=uniondigitalbank.io&sz=256', color: '#1b5f9e' },
    unobank: { name: 'UNO Bank', logo: 'https://www.google.com/s2/favicons?domain=unobank.asia&sz=256', color: '#087b7b' },
    wise: { name: 'Wise', logo: 'https://www.google.com/s2/favicons?domain=wise.com&sz=256', color: '#9fe870' }
  };


  const read = (key, fallback = []) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : fallback;
    } catch {
      return fallback;
    }
  };

  let MAX_ACCOUNT_SLOTS = 3;
  const SAVINGS_TYPES = new Set([
    'afsplai','atome','aub','bankcom','banko','bdo','bankofmakati','bpi','cbs',
    'cebuana','chinabank','cimb','citysavings','cooperativebank','ctbc','dbp',
    'diskartech','eastwest','farmbank','gotyme','hsbc','komo','landbank','maribank',
    'maya','maybank','metrobank','netbank','ofbank','ownbank','pagibig','palawan',
    'pbb','pbcom','pnb','psbank','rcbc','ruralbank','salmon','securitybank',
    'singlife','tonik','unionbank','uniondigital','unobank'
  ]);
  let accountModalCategory = 'wallet';
  let accounts = read(accountKey).filter(item => services[item.type]);
  const isSavingsAccount = item => SAVINGS_TYPES.has(item.type);
  const walletAccounts = () => accounts.filter(item => !isSavingsAccount(item));
  const savingsAccounts = () => accounts.filter(isSavingsAccount);
  MAX_ACCOUNT_SLOTS = 3;
  let accountIsPremium = false;
  function applyAccountEntitlement(entitlement) {
    accountIsPremium = entitlement?.is_premium === true;
    MAX_ACCOUNT_SLOTS = accountIsPremium ? Infinity : 3 + (entitlement?.day1_claimed_at ? 1 : 0);
    renderAccounts();
  }

  function transactionTimestamp(tx) {
    const value = tx?.createdAt || tx?.date;
    if (!value) return 0;
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function newestFirst(list) {
    return list.slice().sort((a, b) => {
      const difference = transactionTimestamp(b) - transactionTimestamp(a);
      if (difference) return difference;
      // Stable tie-breaker for legacy records without creation timestamps.
      const aId = Number(a.id), bId = Number(b.id);
      if (Number.isFinite(aId) && Number.isFinite(bId) && aId !== bId) return bId - aId;
      return 0;
    });
  }

  function formatTransactionDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Unavailable';
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    }).format(date);
  }

  const txRead = () => read(txKey);
  const transactionBelongsToAccount = (tx, item) => {
    const id = String(item.id);
    const name = String(label(item)).trim().toLowerCase();
    return String(tx.accountId ?? '') === id ||
      String(tx.fromAccountId ?? '') === id ||
      String(tx.toAccountId ?? '') === id ||
      (!tx.accountId && String(tx.accountName || '').trim().toLowerCase() === name) ||
      (!tx.fromAccountId && String(tx.fromAccountName || '').trim().toLowerCase() === name) ||
      (!tx.toAccountId && String(tx.toAccountName || '').trim().toLowerCase() === name);
  };
  const announceTransactionsChanged = () => {
    window.dispatchEvent(new CustomEvent('krynttrack:transactions-updated'));
    if (typeof window.renderDashboard === 'function') window.renderDashboard();
  };
  const txSave = list => localStorage.setItem(txKey, JSON.stringify(list));
  const save = () => localStorage.setItem(accountKey, JSON.stringify(accounts));

  const currencyCode = () => window.ktGetCurrency ? window.ktGetCurrency() : 'PHP';
  const money = value =>
    window.ktFormatMoney ? window.ktFormatMoney(value) : currencyCode() + ' ' + Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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

  function logoHTML(item, variant = 'picker') {
    const service = services[item.type] || { name: 'Wallet', color: '#7e22ce' };
    const logoClass = variant === 'account' ? 'kt-account-logo' : 'kt-picker-logo';
    const size = variant === 'account' ? 40 : 32;
    const fallback = badge((service.name || 'W').trim().charAt(0).toUpperCase(), service.color || '#7e22ce');
    const rawLogo = service.logo || '';
    const isRemoteLogo = rawLogo.startsWith('https://') || rawLogo.startsWith('http://');
    const logoSrc = rawLogo
      ? (isRemoteLogo ? rawLogo.replace(/=w\d+-h\d+(?:-[^?]*)?$/, '=s256-rw') : new URL(rawLogo, logoAssetBase).href)
      : fallback;
    return `<img class="${logoClass}" src="${logoSrc}" alt="${safe(service.name)}"
      width="${size}" height="${size}" loading="eager" decoding="async"
      onerror="this.onerror=null;this.src='${fallback}';"
      style="display:block;width:${size}px;height:${size}px;min-width:${size}px;min-height:${size}px;object-fit:contain;flex-shrink:0;">`;
  }

  function styles() {
    if (document.getElementById('ktAccountStyles')) return;

    const style = document.createElement('style');
    style.id = 'ktAccountStyles';

    style.textContent = `
      .kt-transaction-type-tabs { scroll-snap-type:x mandatory; display:flex; align-items:stretch; width:100%; min-width:0; gap:8px; margin:0 0 4px; padding:5px; overflow-x:auto; overflow-y:hidden; overscroll-behavior-x:contain; scrollbar-width:none; -webkit-overflow-scrolling:touch; background:#0b0811; border:1px solid rgba(168,85,247,.18); border-radius:11px; } .kt-transaction-type-tabs::-webkit-scrollbar { display:none; }
      .kt-transaction-type-tab { display:flex; flex:0 0 calc((100% - 16px) / 3); align-items:center; justify-content:center; box-sizing:border-box; width:auto; min-width:0; min-height:44px; padding:10px 4px; scroll-snap-align:start; border:0; border-radius:8px; background:transparent; color:#b9a9c7; font:600 13px Inter,sans-serif; white-space:nowrap; cursor:pointer; transition:background .18s,color .18s; }
      .kt-transaction-type-tab.active { color:#fff; background:linear-gradient(110deg,#7e22ce,#a855f7); box-shadow:0 3px 12px rgba(168,85,247,.2); }
      #transactionDate, #transactionTime { color-scheme:dark; }
      #ktTransactionModal .kt-modal-box { width:min(100%,480px); max-height:calc(100dvh - 24px); overflow-y:auto; padding:clamp(14px,3.5vw,22px); }
      #ktTransactionModal #transactionForm { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; width:100%; }
      #ktTransactionModal #transactionForm .form-group { width:100%; min-width:0; margin:0; }
      #ktTransactionModal #transactionForm .primary-button { width:100%; min-height:46px; }
      @media(max-width:360px) { .kt-transaction-type-tabs { gap:4px; padding:4px; } .kt-transaction-type-tab { font-size:12px; min-height:44px; } }
      .kt-accounts-panel { margin:0 0 22px; padding:21px; background:rgba(19,14,28,.94); border:1px solid rgba(168,85,247,.2); border-radius:13px; }
      .kt-accounts-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:17px; }
      .kt-accounts-heading h3 { font-size:17.25px; margin:0 0 5px; }
      .kt-accounts-heading p, .kt-account-label { color:#95899f; font-size:11.5px; }
      .kt-account-total { font-size:25.3px; font-weight:800; margin:7px 0 18px; }
      .kt-account-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; }
      .kt-account-card { min-width:0; padding:15px; background:linear-gradient(145deg,#21152d,#100b18); border:1px solid rgba(168,85,247,.17); border-radius:11px; cursor:pointer; touch-action:pan-y; user-select:none; -webkit-user-select:none; transition:border-color .18s,transform .18s,box-shadow .18s; }
      .kt-account-card:active { transform:scale(.985); }
      .kt-account-card:focus-visible { outline:2px solid #c084fc; outline-offset:3px; }
      .kt-account-hint { margin-top:10px; color:#95899f; font-size:10.5px; line-height:1.4; }
      .kt-account-open-indicator { display:block; margin-top:7px; color:#c084fc; font-size:11px; font-weight:700; }
      .kt-history-actions { flex-wrap:wrap; }
      .kt-history-actions button { min-height:42px; }
      .kt-history-actions .kt-history-add { flex:1.3; }
      .kt-delete-account-modal .kt-confirm-delete { background:#be3454; }
      .kt-account-top { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
      .kt-account-title-wrap { min-width:0; flex:1; }
      .kt-account-logo, .kt-picker-logo { display:block; flex-shrink:0; border-radius:10px; object-fit:contain; background:transparent; }
      .kt-account-logo { width:40px; height:40px; }
      .kt-picker-logo { width:32px; height:32px; }
      .kt-picker-fallback { display:inline-grid; place-items:center; color:white; font-weight:800; background:#a855f7; }
      .kt-account-name { font-size:12.65px; font-weight:700; }
      .kt-account-balance { font-size:19.55px; font-weight:800; }
      .kt-account-actions { display:flex; gap:7px; margin-top:13px; }
      .kt-account-actions button, .kt-add-button { padding:8px 11px; border:1px solid rgba(168,85,247,.2); border-radius:7px; background:rgba(168,85,247,.1); color:#d8b4fe; font-size:11.5px; }
      .kt-add-button { background:linear-gradient(110deg,#7e22ce,#a855f7); color:white; font-weight:700; }
      .kt-account-actions .kt-remove { color:#fb7185; }
      .kt-empty { padding:20px; text-align:center; color:#95899f; font-size:12.65px; border:1px dashed rgba(168,85,247,.2); border-radius:9px; }
      .kt-modal { position:fixed; inset:0; z-index:10000; display:none; align-items:center; justify-content:center; padding:16px; background:#000b; }
      .kt-modal.open { display:flex; }
      .kt-modal-box { width:100%; max-width:430px; max-height:90vh; overflow:auto; padding:22px; background:#130e1c; border:1px solid #56346d; border-radius:14px; }
      .kt-modal-box h3 { margin:0 0 8px; }
      .kt-modal-box p { color:#95899f; font-size:12.65px; margin-bottom:16px; }
      .kt-modal-box label { display:block; margin:12px 0 6px; color:#cfc3d8; font-size:12.65px; }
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
      .kt-transfer-badge { color:#60a5fa; font-size:10.35px; font-weight:800; letter-spacing:.7px; }
      .kt-transaction-account { color:#95899f; font-size:11.5px; margin-top:4px; }
      .kt-account-history-list { max-height:55vh; overflow:auto; }
      .kt-account-history-actions { display:flex; gap:7px; flex:0 0 auto; margin-left:8px; }
      .kt-account-history-actions button { min-height:34px; padding:6px 11px; border:1px solid rgba(168,85,247,.25); border-radius:8px; color:#d8b4fe; background:rgba(168,85,247,.1); font-size:11px; font-weight:700; cursor:pointer; }
      .kt-account-history-actions .kt-history-delete { color:#fb7185; border-color:rgba(251,113,133,.25); background:rgba(190,52,84,.1); }
      body[data-theme="pink"] .kt-account-history-actions button { color:#9d315f; background:#f5e0e9; border-color:#e2b8ca; }
      body[data-theme="pink"] .kt-account-history-actions .kt-history-delete { color:#be3454; }
      @media(max-width:420px) { .kt-account-history-actions { margin:8px 0 0; width:100%; } .kt-account-history-actions button { flex:1; } }
      @media(max-width:600px) {
        .kt-accounts-panel { padding:16px; }
        .kt-account-grid { gap:9px; }
        .kt-account-card { padding:12px; }
        .kt-account-balance { font-size:17.25px; }
      }
    `;

    document.head.appendChild(style);
  }

  function renderAccounts() {
    const wallets = walletAccounts();
    const savings = savingsAccounts();
    const renderGroup = (items, gridId, totalId, emptyText) => {
      const total = items.reduce((sum, item) => sum + Number(item.balance || 0), 0);
      const totalElement = document.getElementById(totalId);
      if (totalElement) totalElement.textContent = money(total);
      const grid = document.getElementById(gridId);
      if (!grid) return;
      grid.replaceChildren();
      if (!items.length) {
        grid.innerHTML = '<div class="kt-empty" style="grid-column:1/-1">' + emptyText + '</div>';
        return;
      }
      items.forEach(item => {
        const service = services[item.type];
        const card = document.createElement('article');
        card.className = 'kt-account-card';
        card.dataset.accountId = String(item.id);
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', 'Open transaction history for ' + label(item));
        const accountTitle = item.nickname || service.name;
        const serviceSubtitle = item.nickname && item.nickname !== service.name
          ? '<div class="kt-account-label">' + safe(service.name) + '</div>' : '';
        card.innerHTML = '<div class="kt-account-top">' + logoHTML(item, 'account') +
          '<div class="kt-account-title-wrap"><div class="kt-account-name">' +
          safe(accountTitle) + '</div>' + serviceSubtitle + '</div></div>' +
          '<div class="kt-account-balance">' + money(item.balance) + '</div>';
        grid.appendChild(card);
      });
    };

    renderGroup(wallets, 'ktAccountGrid', 'ktAccountTotal', 'No wallet accounts yet. Add your first wallet.');
    renderGroup(savings, 'ktSavingsAccountGrid', 'ktSavingsAccountTotal', 'No savings accounts yet. Add your first savings account.');

    const atLimit = accounts.length >= MAX_ACCOUNT_SLOTS;
    const walletAdd = document.getElementById('ktAddAccount');
    if (walletAdd) {
      walletAdd.disabled = false;
      walletAdd.removeAttribute('aria-disabled');
      walletAdd.title = atLimit ? 'Your maximum account slots are full.' : 'Add a wallet account';
    }
    const savingsAdd = document.getElementById('ktAddSavingsAccount');
    if (savingsAdd) {
      savingsAdd.disabled = false;
      savingsAdd.removeAttribute('aria-disabled');
      savingsAdd.title = atLimit ? 'Your maximum account slots are full.' : 'Add a savings account';
    }

    const limitNote = document.getElementById('ktAccountLimit');
    if (limitNote) {
      limitNote.textContent = accountIsPremium
        ? 'Unlimited account slots · Premium'
        : (atLimit ? 'You have used all ' + MAX_ACCOUNT_SLOTS + ' account slots.' : accounts.length + ' of ' + MAX_ACCOUNT_SLOTS + ' account slots used.');
    }

    refreshAccountPickers();
    window.dispatchEvent(new CustomEvent('krynttrack:accounts-updated'));
    if (typeof window.renderDashboard === 'function') window.renderDashboard();
  }

  function panelHTML() {
    return `
      <section class="kt-accounts-panel">
        <div class="kt-accounts-heading">
          <div><h3>Wallets</h3><p>Your cash and digital wallet balances</p></div>
          <button class="kt-add-button" id="ktAddAccount">+ Add Wallet</button>
        </div>
        <div style="color:#95899f;font-size:11.5px">Total Wallet Balance</div>
        <div class="kt-account-total" id="ktAccountTotal">${money(0)}</div>
        <div class="kt-account-grid" id="ktAccountGrid"></div>
        <p class="kt-account-limit" id="ktAccountLimit" aria-live="polite"></p>
      </section>
      <section class="kt-accounts-panel" id="ktSavingsPanel">
        <div class="kt-accounts-heading">
          <div><h3>Savings Accounts</h3><p>Your bank and savings balances</p></div>
          <button class="kt-add-button" id="ktAddSavingsAccount">+ Add Savings</button>
        </div>
        <div style="color:#95899f;font-size:11.5px">Total Savings Balance</div>
        <div class="kt-account-total" id="ktSavingsAccountTotal">${money(0)}</div>
        <div class="kt-account-grid" id="ktSavingsAccountGrid"></div>
      </section>`;
  }

  function createAccountPanel() {
    const accountsPage = document.getElementById('accounts');
    if (!accountsPage) return;

    let panel = document.getElementById('ktAccountsPanel');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'ktAccountsPanel';
      panel.className = 'kt-accounts-panel';
      accountsPage.appendChild(panel);
    }

    panel.innerHTML = panelHTML();
  }

  function createBankPanel() { return; }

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

          <label>Current balance (${currencyCode()})</label>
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

      if (accounts.length >= MAX_ACCOUNT_SLOTS) {
        element.classList.remove('open');
        renderAccounts();
        return alert('Your maximum number of accounts is full.');
      }

      const sameTypeCount = accounts.filter(item => item.type === type).length;
      const accountNickname = nickname || (sameTypeCount ? services[type].name + ' ' + (sameTypeCount + 1) : '');
      const newAccount = { id: Date.now() + Math.floor(Math.random() * 1000), type, nickname: accountNickname, balance };
      accounts.push(newAccount);

      // Record the starting balance as an opening deposit so it appears
      // in both this wallet's history and the overall transaction history.
      if (balance > 0) {
        const history = txRead();
        history.unshift({
          id: Date.now() + 1,
          type: 'income',
          description: 'Initial Deposit',
          amount: round2(balance),
          accountId: newAccount.id,
          accountName: nickname || services[type].name,
          date: new Date().toISOString(),
          isInitialDeposit: true
        });
        txSave(history);
      }

      save();
      element.classList.remove('open');
      renderAccounts();
    };
  }

  function populateAccountTypeOptions(category) {
    const select = document.getElementById('ktAccountType');
    select.innerHTML = '<option value="">Choose account</option>';
    Object.entries(services).forEach(([key, service]) => {
      const isSavings = SAVINGS_TYPES.has(key);
      if ((category === 'savings') !== isSavings) return;
      select.add(new Option(service.name, key));
    });
    select.value = '';
  }

  function openAccountModal(category = 'wallet') {
    accountModalCategory = category;
    if (accounts.length >= MAX_ACCOUNT_SLOTS) {
      renderAccounts();
      alert('Your maximum number of accounts is full.');
      return;
    }
    const select = document.getElementById('ktAccountType');
    populateAccountTypeOptions(category);

    select.value = '';
    select.disabled = false;

    document.getElementById('ktAccountNickname').value = '';
    document.getElementById('ktAccountBalance').value = '';
    document.getElementById('ktAccountModalTitle').textContent = 'Add Account';

    document.getElementById('ktAccountModal').classList.add('open');
  }

  function openAccountHistory(id) {
    const item = account(id);
    if (!item) return;

    const entries = newestFirst(
      txRead().filter(tx => transactionBelongsToAccount(tx, item))
    );

    const box = document.createElement('div');
    box.className = 'kt-modal open';
    box.innerHTML = `
      <div class="kt-modal-box">
        <h3>${safe(label(item))} History</h3>
        <p>Every inflow, outflow, and transfer recorded for this account.</p>
        <div class="kt-account-history-list"></div>
        <div class="kt-modal-actions kt-history-actions">
          <button type="button" class="cancel">Close</button>
          <button type="button" class="kt-history-delete-account">Delete Account</button>
          <button type="button" class="kt-add-button kt-history-add">+ Add Transaction</button>
        </div>
      </div>`;
    const list = box.querySelector('.kt-account-history-list');

    if (!entries.length) {
      list.innerHTML = '<div class="kt-empty">No transactions for this account yet.</div>';
    } else {
      entries.forEach(tx => {
        const row = document.createElement('div');
        row.className = 'record-item';
        const isTransfer = tx.type === 'transfer';
        const incoming = isTransfer && String(tx.toAccountId) === String(id);
        const amountClass = isTransfer ? 'kt-transfer-record'
          : tx.type === 'income' ? 'income-amount' : 'expense-amount';
        const sign = isTransfer ? (incoming ? '+ ' : '− ')
          : tx.type === 'income' ? '+ ' : '− ';
        const description = isTransfer
          ? (incoming
            ? 'Transfer from ' + (label(account(tx.fromAccountId)) || tx.fromAccountName || 'another account')
            : 'Transfer to ' + (label(account(tx.toAccountId)) || tx.toAccountName || 'another account'))
          : (tx.description || 'Transaction');
        const main = document.createElement('div');
        main.className = 'record-main';
        const title = document.createElement('strong');
        title.textContent = description;
        const date = document.createElement('small');
        date.textContent = formatTransactionDate(tx.date || tx.createdAt);
        main.append(title, date);
        const value = document.createElement('span');
        value.className = 'record-amount ' + amountClass;
        value.textContent = sign + money(tx.amount);
        const actions = document.createElement('div');
        actions.className = 'kt-account-history-actions';
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.onclick = () => { box.remove(); editTx(tx.id, () => openAccountHistory(id)); };
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'kt-history-delete';
        deleteButton.onclick = () => { box.remove(); deleteTx(tx.id, () => openAccountHistory(id)); };
        actions.append(editButton, deleteButton);
        row.append(main, value, actions);
        list.appendChild(row);
      });
    }

    box.querySelector('.cancel').onclick = () => box.remove();
    box.querySelector('.kt-history-delete-account').onclick = () => {
      box.remove();
      showDeleteAccountPrompt(item.id);
    };
    box.querySelector('.kt-history-add').onclick = () => {
      box.remove();
      openWalletTransaction(item.id);
    };
    box.addEventListener('click', event => {
      if (event.target === box) box.remove();
    });
    document.body.appendChild(box);
  }

  function showDeleteAccountPrompt(id) {
    const item = account(id);
    if (!item) return;
    const linkedCount = txRead().filter(tx => transactionBelongsToAccount(tx, item)).length;
    const prompt = document.createElement('div');
    prompt.className = 'kt-modal open kt-delete-account-modal';
    prompt.innerHTML = `
      <div class="kt-modal-box">
        <h3>Delete ${safe(label(item))}?</h3>
        <p>This will permanently remove this account and its ${linkedCount} linked transaction record(s). This action cannot be undone.</p>
        <div class="kt-modal-actions">
          <button type="button" class="cancel">Cancel</button>
          <button type="button" class="kt-confirm-delete">Delete Account</button>
        </div>
      </div>`;
    prompt.querySelector('.cancel').onclick = () => prompt.remove();
    prompt.querySelector('.kt-confirm-delete').onclick = () => {
      prompt.remove();
      removeAccount(id);
    };
    prompt.addEventListener('click', event => {
      if (event.target === prompt) prompt.remove();
    });
    document.body.appendChild(prompt);
  }

  function removeAccount(id) {
    const item = account(id);
    if (!item) return;

    const history = txRead();
    // Remove every transaction attached to this account, including transfers
    // and its opening deposit, after the user confirms in the long-press prompt.
    txSave(history.filter(transaction => !transactionBelongsToAccount(transaction, item)));

    accounts = accounts.filter(item =>
      String(item.id) !== String(id)
    );

    save();
    announceTransactionsChanged();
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

  function addTransactionModal() {
    const form = document.getElementById('transactionForm');
    if (!form || document.getElementById('ktTransactionModal')) return;
    const overlay = document.createElement('div');
    overlay.id = 'ktTransactionModal';
    overlay.className = 'kt-modal';
    overlay.innerHTML = `
      <div class="kt-modal-box">
        <h3>Wallet Transaction</h3>
        <p id="ktTransactionWalletName">Record activity for this account.</p>
        <div id="ktTransactionFormHost"></div>
        <div class="kt-modal-actions">
          <button type="button" class="cancel" id="ktCloseTransaction">Close</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#ktTransactionFormHost').appendChild(form);
    overlay.addEventListener('click', event => {
      if (event.target === overlay) overlay.classList.remove('open');
    });
    overlay.querySelector('#ktCloseTransaction').onclick = () => overlay.classList.remove('open');
  }

  let activeTransactionAccountId = null;

  function openWalletTransaction(id) {
    const item = account(id);
    if (!item) return;
    activeTransactionAccountId = String(item.id);
    const modal = document.getElementById('ktTransactionModal');
    const form = document.getElementById('transactionForm');
    if (!modal || !form) return;
    form.reset();
    resetTransactionDateTime();
    setPicker('transactionAccount', item.id);
    setPicker('transferFrom', item.id);
    const accountButton = document.getElementById('transactionAccountButton');
    if (accountButton) accountButton.disabled = true;
    const fromButton = document.getElementById('transferFromButton');
    if (fromButton) fromButton.disabled = true;
    const walletName = document.getElementById('ktTransactionWalletName');
    if (walletName) walletName.textContent = label(item) + ' · ' + services[item.type].name;
    syncTransferFields();
    modal.classList.add('open');
    document.getElementById('transactionType')?.focus({ preventScroll: true });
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

  // Adds "Transfer" to the Transaction Type list, after Outflow
  function addTransferOption() {
    const type = document.getElementById('transactionType');
    const accountField = document.getElementById('ktTransactionAccountField');
    if (!type || !accountField) return;

    if (!Array.from(type.options).some(option => option.value === 'transfer')) {
      type.add(new Option('Transfer', 'transfer'));
    }

    // LeMoneyD-style horizontal transaction type selector.
    let tabs = document.getElementById('ktTransactionTypeTabs');
    if (!tabs) {
      tabs = document.createElement('div');
      tabs.id = 'ktTransactionTypeTabs';
      tabs.className = 'kt-transaction-type-tabs';
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Transaction type');
      const transactionForm = document.getElementById('transactionForm');
      if (transactionForm) transactionForm.insertBefore(tabs, transactionForm.firstChild);
      type.parentElement.style.display = 'none';
      [['income', 'Inflow'], ['expense', 'Outflow'], ['transfer', 'Transfer']].forEach(([value, title]) => {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'kt-transaction-type-tab';
        tab.dataset.type = value;
        tab.textContent = title;
        tab.setAttribute('aria-pressed', value === type.value ? 'true' : 'false');
        tab.addEventListener('click', () => {
          type.value = value;
          syncTransferFields();
        });
        tabs.appendChild(tab);
      });
    }

    let fields = document.getElementById('ktTransferFields');
    if (!fields) {
      fields = document.createElement('div');
      fields.id = 'ktTransferFields';
      accountField.after(fields);
      addPicker(fields, 'From account *', 'transferFrom');
      addPicker(fields, 'To account *', 'transferTo');
    }

    if (!type.dataset.transferHandler) {
      type.addEventListener('change', syncTransferFields);
      type.dataset.transferHandler = 'true';
    }
    syncTransferFields();
  }

  function syncTransferFields() {
    const selectedType = document.getElementById('transactionType').value;
    const isTransfer = selectedType === 'transfer';
    document.querySelectorAll('.kt-transaction-type-tab').forEach(tab => {
      const active = tab.dataset.type === selectedType;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const description = document.getElementById('transactionDescription');
    const button = document.getElementById('transactionSubmit');

    const transferFields = document.getElementById('ktTransferFields');
    const accountField = document.getElementById('ktTransactionAccountField');
    if (transferFields) transferFields.style.display = isTransfer ? '' : 'none';
    if (accountField) accountField.style.display = (isTransfer || activeTransactionAccountId) ? 'none' : '';

    description.required = false;
    description.placeholder = isTransfer ? 'Note (optional), e.g. Move savings' : 'Description (optional), e.g. Salary';
    const caption = document.querySelector('label[for="transactionDescription"]');
    if (caption) caption.textContent = isTransfer ? 'Note (optional)' : 'Description';
    if (button) button.textContent = isTransfer ? 'Transfer Money' : 'Add Transaction';
  }

  function transactionDateValue() {
    const dateField = document.getElementById('transactionDate');
    const timeField = document.getElementById('transactionTime');
    const now = new Date();
    const datePart = dateField && dateField.value ? dateField.value : now.toISOString().slice(0, 10);
    const timePart = timeField && timeField.value ? timeField.value : now.toTimeString().slice(0, 5);
    const chosen = new Date(datePart + 'T' + timePart);
    return Number.isNaN(chosen.getTime()) ? now.toISOString() : chosen.toISOString();
  }

  function resetTransactionDateTime() {
    const dateField = document.getElementById('transactionDate');
    const timeField = document.getElementById('transactionTime');
    if (!dateField || !timeField) return;
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    const localValue = local.toISOString();
    dateField.value = localValue.slice(0, 10);
    timeField.value = localValue.slice(11, 16);
  }

  function round2(value) {
    return Math.round(Number(value) * 100) / 100;
  }

  function submitTransaction(event) {
    event.preventDefault();
    event.stopImmediatePropagation();

    const type = document.getElementById('transactionType').value;
    if (type === 'transfer') return submitTransfer(event.target);

    const description = document.getElementById('transactionDescription').value.trim();
    const amount = round2(document.getElementById('transactionAmount').value);
    const selected = account(document.getElementById('transactionAccount').value);

    if (!selected) return alert('Please select an account.');
    if (!(amount > 0)) {
      return alert('Enter a valid amount.');
    }
    if (type === 'expense' && amount > round2(selected.balance)) {
      return alert('Invalid: insufficient balance in ' + label(selected) + '.');
    }

    selected.balance = round2(Number(selected.balance) +
      (type === 'income' ? amount : -amount));
    save();

    const list = txRead();
    list.unshift({
      id: Date.now(), createdAt: new Date().toISOString(), type, description, amount,
      accountId: selected.id,
      accountName: label(selected),
      date: transactionDateValue()
    });
    txSave(list);
    announceTransactionsChanged();

    event.target.reset();
    syncTransferFields();
    setPicker('transactionAccount', '');
    renderAccounts();
    document.getElementById('ktTransactionModal')?.classList.remove('open');
  }

  function transferText(from, to, note) {
    return `Transferred from ${label(from)} to ${label(to)}` +
      (note ? ' — ' + note : '');
  }

  function submitTransfer(form) {
    const from = account(document.getElementById('transferFrom').value);
    const to = account(document.getElementById('transferTo').value);
    const amount = round2(document.getElementById('transactionAmount').value);
    const note = document.getElementById('transactionDescription').value.trim();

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
      id: Date.now(), createdAt: new Date().toISOString(), type: 'transfer', amount, note,
      description: transferText(from, to, note),
      fromAccountId: from.id,
      toAccountId: to.id,
      fromAccountName: label(from),
      toAccountName: label(to),
      date: transactionDateValue()
    });
    txSave(list);
    announceTransactionsChanged();

    form.reset();
    syncTransferFields();
    setPicker('transferFrom', '');
    setPicker('transferTo', '');
    renderAccounts();
    document.getElementById('ktTransactionModal')?.classList.remove('open');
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

      const monthSelect = document.getElementById('historyMonth');
      const yearSelect = document.getElementById('historyYear');
      if (monthSelect && yearSelect && !yearSelect.dataset.initialized) {
        const now = new Date();
        monthSelect.value = String(now.getMonth());
        const years = new Set([now.getFullYear()]);
        transactions.forEach(tx => {
          const d = new Date(tx.date || tx.createdAt || 0);
          if (!Number.isNaN(d.getTime())) years.add(d.getFullYear());
        });
        [...years].sort((x, y) => y - x).forEach(year => {
          const option = document.createElement('option');
          option.value = String(year);
          option.textContent = String(year);
          yearSelect.append(option);
        });
        yearSelect.value = String(now.getFullYear());
        yearSelect.dataset.initialized = 'true';
        monthSelect.addEventListener('change', () => window.renderDashboard());
        yearSelect.addEventListener('change', () => window.renderDashboard());
      }

      const selectedMonth = monthSelect ? Number(monthSelect.value) : null;
      const selectedYear = yearSelect ? Number(yearSelect.value) : null;
      // Without explicit period controls, Transaction History must show every saved record.
      const periodTransactions = (monthSelect || yearSelect)
        ? transactions.filter(tx => {
            const d = new Date(tx.date || tx.createdAt || 0);
            if (Number.isNaN(d.getTime())) return false;
            return (selectedMonth === null || d.getMonth() === selectedMonth) &&
              (selectedYear === null || d.getFullYear() === selectedYear);
          })
        : transactions;
      const monthlyIncome = periodTransactions.filter(tx => tx.type === 'income')
        .reduce((total, tx) => total + Number(tx.amount || 0), 0);
      const monthlyExpenses = periodTransactions.filter(tx => tx.type === 'expense')
        .reduce((total, tx) => total + Number(tx.amount || 0), 0);
      put('historyMonthIncome', money(monthlyIncome));
      put('historyMonthExpenses', money(monthlyExpenses));
      put('historyMonthNet', money(monthlyIncome - monthlyExpenses));
      const periodLabel = document.getElementById('historyPeriodLabel');
      if (periodLabel) {
        periodLabel.textContent = (monthSelect || yearSelect)
          ? (monthSelect && yearSelect
              ? new Date(selectedYear, selectedMonth, 1)
                  .toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })
              : String(selectedYear ?? selectedMonth)) + ' transactions'
          : 'All recorded transactions';
      }

      const yearTransactions = transactions.filter(tx => {
        const d = new Date(tx.date || tx.createdAt || 0);
        return !Number.isNaN(d.getTime()) && d.getFullYear() === selectedYear;
      });
      const yearlyIncome = yearTransactions.filter(tx => tx.type === 'income')
        .reduce((total, tx) => total + Number(tx.amount || 0), 0);
      const yearlyExpenses = yearTransactions.filter(tx => tx.type === 'expense')
        .reduce((total, tx) => total + Number(tx.amount || 0), 0);
      put('historyYearIncome', money(yearlyIncome));
      put('historyYearExpenses', money(yearlyExpenses));
      put('historyYearNet', money(yearlyIncome - yearlyExpenses));

      const yearBreakdown = document.getElementById('historyYearBreakdown');
      if (yearBreakdown) {
        yearBreakdown.replaceChildren();
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December'];
        monthNames.forEach((monthName, monthIndex) => {
          const monthItems = yearTransactions.filter(tx => {
            const d = new Date(tx.date || tx.createdAt || 0);
            return d.getMonth() === monthIndex;
          });
          const income = monthItems.filter(tx => tx.type === 'income')
            .reduce((total, tx) => total + Number(tx.amount || 0), 0);
          const expenses = monthItems.filter(tx => tx.type === 'expense')
            .reduce((total, tx) => total + Number(tx.amount || 0), 0);
          const row = document.createElement('tr');
          [monthName, money(income), money(expenses), money(income - expenses)].forEach(value => {
            const cell = document.createElement('td');
            cell.style.padding = '12px';
            cell.textContent = value;
            row.appendChild(cell);
          });
          yearBreakdown.appendChild(row);
        });
      }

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
            make('small', '', formatTransactionDate(item.date || item.createdAt))
          );
          if (item.type !== 'transfer') {
            const owner = account(item.accountId);
            main.append(make('small', 'kt-transaction-account',
              'Account: ' + (owner ? label(owner) : item.accountName || 'Unassigned')));
          }

          const style = item.type === 'income' ? ['income-amount', '+']
            : item.type === 'transfer' ? ['kt-transfer-record', '⇄ ']
            : ['expense-amount', '−'];
          actions.append(make('span', 'record-amount ' + style[0],
            style[1] + money(item.amount)));
          if (item.type === 'transfer') {
            actions.append(make('small', 'kt-transfer-badge', 'TRANSFER'));
          }

          row.append(main, actions);
          element.append(row);
        });
      }

      const filteredHistory = historyFilter === 'all' ? periodTransactions
        : periodTransactions.filter(tx => tx.type === historyFilter);
      renderList('transactionHistory', newestFirst(filteredHistory), false);
      const historyFilterBar = document.querySelector('.kt-history-filters');
      if (historyFilterBar && !historyFilterBar.dataset.bound) {
        historyFilterBar.dataset.bound = 'true';
        historyFilterBar.addEventListener('click', event => {
          const button = event.target.closest('[data-history-filter]');
          if (!button) return;
          historyFilter = button.dataset.historyFilter || 'all';
          historyFilterBar.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === button));
          window.renderDashboard?.();
        });
      }

      renderList('recentTransactions', newestFirst(transactions).slice(0, 5), false);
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

  function deleteTx(id, afterChange) {
    const list = txRead();
    const item = list.find(t => String(t.id) === String(id));
    if (!item) return;
    if (!confirm('Delete this transaction? The account balance will be reversed.')) {
      if (typeof afterChange === 'function') afterChange();
      return;
    }
    if (!changeBalances(item, null)) {
      if (typeof afterChange === 'function') afterChange();
      return;
    }

    txSave(list.filter(t => t !== item));
    announceTransactionsChanged();
    renderAccounts();
    if (typeof afterChange === 'function') afterChange();
  }

  function editTx(id, afterChange) {
    const list = txRead();
    const item = list.find(t => String(t.id) === String(id));
    if (!item) return;

    const isTransfer = item.type === 'transfer';
    const linked = item.accountId != null || item.accountName != null || item.type !== 'transfer';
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
          <label>${isTransfer ? 'Note (optional)' : 'Description (optional)'}</label>
          <input name="text" maxlength="80"
            value="${safe(isTransfer ? note : item.description)}">
          <label>Amount (${currencyCode()})</label>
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
      if (!(amount > 0)) {
        return alert('Enter a valid amount.');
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
      announceTransactionsChanged();
      renderAccounts();
      if (typeof afterChange === 'function') afterChange();
    };
  }

  // Add/Edit Account window: tabs, with a list of wallets and logos
  function showTypeLogos() {
    const select = document.getElementById('ktAccountType');
    select.style.display = 'none';
    select.required = false;
    if (select.previousElementSibling) {
      select.previousElementSibling.style.display = 'none';
    }

    let box = document.getElementById('ktTypeList');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ktTypeList';
      select.after(box);
    }

    const pinkTheme = document.body.dataset.theme === 'pink';
    const palette = pinkTheme
      ? { panel:'#fff3f7', border:'#edc4d5', text:'#74334f', muted:'#98677d', active:'#c83f78', hover:'#fbe2ec', divider:'#f0d1df' }
      : { panel:'#0b0811', border:'#352743', text:'#ffffff', muted:'#95899f', active:'#7e22ce', hover:'#352044', divider:'#352743' };

    const tabs = document.createElement('div');
    tabs.style.cssText = 'display:flex;gap:4px;overflow-x:auto;padding:4px;' +
      'background:' + palette.panel + ';border:1px solid ' + palette.border + ';border-radius:10px';
    const list = document.createElement('div');
    list.style.cssText = 'max-height:240px;overflow-y:auto;margin-top:8px;' +
      'background:' + (pinkTheme ? '#fffafd' : '#171020') + ';border:1px solid ' + palette.border + ';border-radius:9px';
    box.replaceChildren(tabs, list);

    function showWallets() {
      const values = Array.from(select.options).map(o => o.value)
        .filter(value => value && (!select.disabled || value === select.value))
        .sort((x, y) => x === 'cash' ? -1 : y === 'cash' ? 1 :
          services[x].name.localeCompare(services[y].name));
      list.replaceChildren();
      values.forEach(value => {
        const name = services[value].name;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'kt-picker-option';
        row.style.borderBottom = '1px solid ' + palette.divider;
        row.style.color = palette.text;
        row.style.background = value === select.value ? palette.hover : 'transparent';
        row.innerHTML = logoHTML({ type: value }) + `<span>${safe(name)}</span>`;
        row.onclick = () => {
          select.value = value;
          list.querySelectorAll('button').forEach(other => {
            other.style.background = other === row ? palette.hover : 'transparent';
          });
        };
        list.appendChild(row);
      });
    }

    ['Wallet', 'Savings', 'Investments', 'Assets', 'Receivables'].forEach((text, index) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.textContent = text;
      tab.style.cssText = 'flex:1;border:0;border-radius:7px;padding:9px 10px;' +
        'font-size:12.65px;font-weight:700;color:' + palette.text + ';background:' +
        (index === (accountModalCategory === 'savings' ? 1 : 0) ? palette.active : 'transparent');
      tab.onclick = () => {
        tabs.querySelectorAll('button').forEach(other => {
          other.style.background = other === tab ? palette.active : 'transparent';
        });
        if (index === 0 || index === 1) {
          accountModalCategory = index === 1 ? 'savings' : 'wallet';
          populateAccountTypeOptions(accountModalCategory);
          showWallets();
          return;
        }
        if (!select.disabled) select.value = '';
        list.innerHTML = `<div class="kt-empty">${text} coming soon.</div>`;
      };
      tabs.appendChild(tab);
    });

    showWallets();
  }

  // Round + button at the bottom center: goes straight to Add Transaction
  function addPlusButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '+';
    button.setAttribute('aria-label', 'Add transaction');
    button.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);' +
      'bottom:calc(18px + env(safe-area-inset-bottom, 0px));z-index:90;' +
      'width:58px;height:58px;border:0;border-radius:50%;color:white;' +
      'font-size:34.5px;line-height:1;cursor:pointer;' +
      'background:linear-gradient(110deg,#7e22ce,#a855f7);' +
      'box-shadow:0 8px 24px #0009';

    button.onclick = () => {
      document.querySelector('.nav-item[data-page="transactions"]')?.click();
      document.getElementById('transactionType')?.focus({ preventScroll: true });
    };

    document.body.appendChild(button);
    // Space so the button doesn't cover the bottom of the page
    document.body.style.paddingBottom = '90px';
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
    addTransferOption();
    patchDashboard();
    addTransactionModal();
    resetTransactionDateTime();

    let longPressTimer = null;
    let longPressTriggered = false;
    let activePressCard = null;
    const clearLongPress = () => {
      if (longPressTimer) clearTimeout(longPressTimer);
      longPressTimer = null;
      activePressCard = null;
    };

    document.addEventListener('pointerdown', event => {
      const card = event.target.closest('.kt-account-card');
      if (!card || event.target.closest('button, input, select, a')) return;
      longPressTriggered = false;
      activePressCard = card;
      longPressTimer = setTimeout(() => {
        longPressTriggered = true;
        const id = card.dataset.accountId;
        if (id) showDeleteAccountPrompt(id);
        if (navigator.vibrate) navigator.vibrate(35);
      }, 650);
    });
    document.addEventListener('pointerup', clearLongPress);
    document.addEventListener('pointercancel', clearLongPress);
    document.addEventListener('pointermove', clearLongPress);
    document.addEventListener('contextmenu', event => {
      if (event.target.closest('.kt-account-card')) event.preventDefault();
    });

    document.addEventListener('click', event => {
      const card = event.target.closest('.kt-account-card');
      if (card) {
        if (longPressTriggered) {
          longPressTriggered = false;
          event.preventDefault();
          return;
        }
        if (card.dataset.accountId) openAccountHistory(card.dataset.accountId);
      }
      const add = event.target.closest('#ktAddAccount, #ktAddSavingsAccount, #ktAddAccountBank');

      if (add) {
        const category = add.id === 'ktAddSavingsAccount' ? 'savings' : 'wallet';
        openAccountModal(category);
        showTypeLogos();
      }
    });

    document.getElementById('transactionForm')
      ?.addEventListener('submit', submitTransaction, true);

    renderAccounts();
    window.addEventListener('kt-currency-changed', renderAccounts);
    window.addEventListener('krynttrack:account-slots-updated', async () => {
      const sessionResult = await window.KryntAuth?.client?.auth.getSession();
      const userId = sessionResult?.data?.session?.user?.id;
      if (userId) {
        const {data: entitlement} = await window.KryntAuth.client
          .from('kt_account_entitlements').select('day1_claimed_at,is_premium').eq('user_id', userId).maybeSingle();
        applyAccountEntitlement(entitlement);
      } else renderAccounts();
    });
    if (window.KryntAuth?.client) {
      window.KryntAuth.client.auth.getSession().then(async ({data}) => {
        const userId = data?.session?.user?.id;
        if (!userId) return;
        const {data: entitlement} = await window.KryntAuth.client
          .from('kt_account_entitlements').select('day1_claimed_at,is_premium').eq('user_id', userId).maybeSingle();
        applyAccountEntitlement(entitlement);
      }).catch(() => {});
    }
  }

  window.addEventListener('krynttrack:entitlement-updated', event => {
    accountIsPremium = event.detail?.isPremium === true;
    if (accountIsPremium) MAX_ACCOUNT_SLOTS = Infinity;
    else window.dispatchEvent(new CustomEvent('krynttrack:account-slots-updated'));
    renderAccounts();
  });

  window.addEventListener('krynttrack:cloud-data-loaded', () => {
    // Migrate the account's old username-keyed wallet list to its permanent UID.
    // Never overwrite an existing UID record; the UID namespace is authoritative.
    if (accountUserId && !localStorage.getItem(accountKey)) {
      const legacyWallets = localStorage.getItem(legacyAccountKey);
      if (legacyWallets !== null) localStorage.setItem(accountKey, legacyWallets);
    }
    accounts = read(accountKey).filter(item => services[item.type]);
    renderAccounts();
    if (typeof window.renderDashboard === 'function') window.renderDashboard();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
