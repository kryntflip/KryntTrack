/* KRYNTTRACK AUTH + GUEST MODE + CLOUD STORAGE */
(() => {
  "use strict";

  const SUPABASE_URL = "https://fhoxxhpfwjmjmecrrsqv.supabase.co";
  const SUPABASE_KEY = "sb_publishable_Eety9mq5liP8G3aOPlqAOA_9LOzlznc";
  const APP_BASE = "https://krynttrack.site/";
  const MODE_KEY = "kryntTrackAccessMode";
  const GUEST_SNAPSHOT_KEY = "kryntTrackGuestSnapshot";
  const resetPage = location.pathname.toLowerCase().endsWith("/reset-password.html");

  if (!window.supabase?.createClient) {
    console.error("Supabase JavaScript library did not load.");
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false
    }
  });

  const recoveryClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      storageKey: "kryntTrackRecoverySession",
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: resetPage
    }
  });

  const dataKey = key =>
    key.startsWith("kryntTrack") &&
    key !== MODE_KEY &&
    key !== GUEST_SNAPSHOT_KEY &&
    key !== "kryntTrackTermsAccepted" &&
    key !== "kryntTrackTermsAcceptedAt" &&
    !key.startsWith("kryntTrackRecovery");

  function collectAppData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && dataKey(key)) data[key] = localStorage.getItem(key);
    }
    return data;
  }

  function clearAppData() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && dataKey(key)) keys.push(key);
    }
    keys.forEach(key => localStorage.removeItem(key));
  }

  function saveGuestSnapshot(data = collectAppData()) {
    if (Object.keys(data).length) {
      localStorage.setItem(GUEST_SNAPSHOT_KEY, JSON.stringify(data));
    }
  }

  function restoreGuestSnapshot() {
    let snapshot = null;
    try {
      snapshot = JSON.parse(localStorage.getItem(GUEST_SNAPSHOT_KEY) || "null");
    } catch (_) {}
    // Prefer current local guest data on a normal reload. A saved snapshot is
    // restored only when the active app-data namespace is empty.
    if (!Object.keys(collectAppData()).length &&
        snapshot && typeof snapshot === "object" && !Array.isArray(snapshot)) {
      Object.entries(snapshot).forEach(([key, value]) => {
        if (dataKey(key) && typeof value === "string") localStorage.setItem(key, value);
      });
    }
    localStorage.removeItem(GUEST_SNAPSHOT_KEY);
    const guestKey = "kryntTrackAccounts_Guest";
    const oldKey = "kryntTrackAccounts_Admin";
    if (!localStorage.getItem(guestKey) && localStorage.getItem(oldKey)) {
      localStorage.setItem(guestKey, localStorage.getItem(oldKey));
    }
  }

  function prepareLocalDataForAccount() {
    const mode = localStorage.getItem(MODE_KEY);
    const localData = collectAppData();
    if (Object.keys(localData).length && mode !== "account") {
      saveGuestSnapshot(localData);
    }
  }

  async function callEdge(action, body = {}, accessToken = "") {
    const headers = {};
    if (accessToken) headers.Authorization = "Bearer " + accessToken;

    const { data, error: invokeError } = await client.functions.invoke("krynt-auth", {
      body: { action, ...body },
      headers
    });

    if (invokeError) {
      let payload = {};
      try {
        if (invokeError.context && typeof invokeError.context.clone === "function") {
          payload = await invokeError.context.clone().json();
        }
      } catch (_) {}

      const message = payload.error ||
        (invokeError.name === "FunctionsFetchError"
          ? "Could not connect to KryntTrack's secure service. Check your internet connection and try again."
          : invokeError.message || "The authentication request could not be completed.");
      const error = new Error(message);
      error.code = payload.code || "";
      error.bannedUntil = payload.bannedUntil || "";
      error.remaining = payload.remaining || "";
      throw error;
    }

    if (data?.error) {
      const error = new Error(data.error);
      error.code = data.code || "";
      error.bannedUntil = data.bannedUntil || "";
      error.remaining = data.remaining || "";
      throw error;
    }
    return data || {};
  }

  function setMessage(element, message, isError = false) {
    if (!element) return;
    element.textContent = message || "";
    element.dataset.state = isError ? "error" : "success";
  }

  function showResetSuccess(message) {
    const panel = document.getElementById("resetPanel");
    const status = document.getElementById("resetMessage");
    const title = document.getElementById("resetHeadingTitle");
    const intro = document.getElementById("resetIntro");
    const mark = document.getElementById("resetSuccessMark");
    if (panel) panel.hidden = true;
    if (status) status.textContent = "";
    if (title) title.textContent = "Password updated";
    if (intro) intro.textContent = message || "Your password has been changed successfully.";
    if (mark) mark.hidden = false;
    const link = document.getElementById("returnToLogin");
    if (link) {
      link.hidden = false;
      link.textContent = "Back to Log In";
    }
  }

  async function finishAccountLogin(result) {
    if (!result?.session?.access_token || !result?.session?.refresh_token) {
      throw new Error("The account was created, but a secure session could not be started. Please log in.");
    }
    prepareLocalDataForAccount();
    const { error } = await client.auth.setSession({
      access_token: result.session.access_token,
      refresh_token: result.session.refresh_token
    });
    if (error) throw error;
    localStorage.setItem(MODE_KEY, "account");
    if (result.session.username) {
      sessionStorage.setItem("kryntTrackUsername", result.session.username);
      if (!localStorage.getItem("kryntTrackProfileUsername")) {
        localStorage.setItem("kryntTrackProfileUsername", result.session.username);
      }
    }
    location.replace("dashboard.html");
  }

  function initAuthPage() {
    const root = document.getElementById("authApp");
    if (!root) return;

    const loginPanel = document.getElementById("loginPanel");
    const signupPanel = document.getElementById("signupPanel");
    const forgotPanel = document.getElementById("forgotPanel");
    const warning = document.getElementById("guestWarning");
    const message = document.getElementById("authMessage");

    const show = panel => {
      [loginPanel, signupPanel, forgotPanel].forEach(item => {
        if (item) item.hidden = item !== panel;
      });
      setMessage(message, "");
    };

    document.getElementById("showSignupButton")?.addEventListener("click", () => show(signupPanel));
    document.getElementById("showLoginButton")?.addEventListener("click", () => show(loginPanel));
    document.getElementById("showForgotButton")?.addEventListener("click", () => show(forgotPanel));
    document.getElementById("backToLoginButton")?.addEventListener("click", () => show(loginPanel));

    document.querySelectorAll("[data-toggle-password]").forEach(button => {
      button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
        button.setAttribute("aria-label", input.type === "password" ? "Show password" : "Hide password");
      });
    });

    document.getElementById("loginForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const button = document.getElementById("loginSubmit");
      const identifier = document.getElementById("loginIdentifier")?.value || "";
      const password = document.getElementById("loginPassword")?.value || "";
      if (button) { button.disabled = true; button.classList.add("kt-checking"); button.innerHTML = '<span class="kt-login-spinner" aria-hidden="true"></span>Checking account'; }
      setMessage(message, "Checking your account...");
      try {
        const result = await callEdge("login", { identifier, password });
        if (button) { button.classList.remove("kt-checking"); button.classList.add("kt-verified"); button.textContent = "✓ Verified"; }
        setMessage(message, "Account verified. Opening KryntTrack...");
        await new Promise(resolve => window.setTimeout(resolve, 550));
        await finishAccountLogin(result);
      } catch (error) {
        setMessage(message, error.code === "ACCOUNT_BANNED" ? "You are banned" : (error.message || "Unable to log in."), true);
        if (button) { button.classList.remove("kt-checking", "kt-verified"); button.textContent = "Log In"; }
      } finally {
        if (button && !button.classList.contains("kt-verified")) { button.disabled = false; button.textContent = "Log In"; }
      }
    });

    let pendingSignup = null;
    const termsOverlay = document.getElementById("signupTermsOverlay");
    const termsAccept = document.getElementById("acceptSignupTerms");
    const termsCheckbox = document.getElementById("signupTermsCheckbox");
    document.getElementById("signupForm")?.addEventListener("submit", event => {
      event.preventDefault();
      const username = document.getElementById("signupUsername")?.value || "";
      const password = document.getElementById("signupPassword")?.value || "";
      const confirmPassword = document.getElementById("signupConfirmPassword")?.value || "";
      if (password !== confirmPassword) {
        setMessage(message, "The passwords do not match. Remember that passwords are case-sensitive.", true);
        return;
      }
      pendingSignup = { username, password };
      if (termsCheckbox) termsCheckbox.checked = false;
      if (termsAccept) termsAccept.disabled = true;
      if (termsOverlay) termsOverlay.hidden = false;
    });
    termsCheckbox?.addEventListener("change", () => {
      if (termsAccept) termsAccept.disabled = !termsCheckbox.checked;
    });
    document.getElementById("cancelSignupTerms")?.addEventListener("click", () => {
      pendingSignup = null;
      if (termsOverlay) termsOverlay.hidden = true;
    });
    termsAccept?.addEventListener("click", async () => {
      if (!pendingSignup || !termsCheckbox?.checked) return;
      const button = document.getElementById("signupSubmit");
      const signup = pendingSignup;
      pendingSignup = null;
      if (termsOverlay) termsOverlay.hidden = true;
      if (button) { button.disabled = true; button.textContent = "Creating account..."; }
      setMessage(message, "Creating your account...");
      try {
        const result = await callEdge("signup", { ...signup, termsAccepted: true });
        await finishAccountLogin(result);
      } catch (error) {
        setMessage(message, error.message || "Unable to create the account.", true);
      } finally {
        if (button) { button.disabled = false; button.textContent = "Create Account"; }
      }
    });

    document.getElementById("forgotForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const button = document.getElementById("forgotSubmit");
      const email = document.getElementById("forgotEmail")?.value || "";
      if (button) { button.disabled = true; button.textContent = "Sending..."; }
      try {
        const result = await callEdge("request-reset", { email });
        setMessage(message, result.message || "If that verified email is connected to your account, a recovery email will be sent.");
      } catch (error) {
        setMessage(message, error.message || "Unable to request password recovery.", true);
      } finally {
        if (button) { button.disabled = false; button.textContent = "Send Recovery Email"; }
      }
    });

    document.getElementById("guestModeButton")?.addEventListener("click", () => {
      if (warning) warning.hidden = false;
    });
    document.getElementById("cancelGuestButton")?.addEventListener("click", () => {
      if (warning) warning.hidden = true;
    });
    document.getElementById("confirmGuestButton")?.addEventListener("click", async () => {
      const button = document.getElementById("confirmGuestButton");
      if (button) { button.disabled = true; button.textContent = "Opening Guest Mode..."; }
      try {
        const { data } = await client.auth.getSession();
        if (data.session) await client.auth.signOut();
        localStorage.setItem(MODE_KEY, "guest");
        restoreGuestSnapshot();
        sessionStorage.setItem("kryntTrackUsername", "Guest");
        location.replace("dashboard.html");
      } catch (error) {
        setMessage(message, "Guest Mode could not be opened: " + error.message, true);
        if (button) { button.disabled = false; button.textContent = "Continue as Guest"; }
      }
    });

    const pageParams = new URLSearchParams(location.search);
    const banUntilParam = pageParams.get("until");
    if (pageParams.get("banned") === "1") {
      let banText = "You are banned";
      if (banUntilParam) {
        const untilDate = new Date(banUntilParam);
        if (!Number.isNaN(untilDate.getTime())) {
          const remainingMs = Math.max(0, untilDate.getTime() - Date.now());
          const totalMinutes = Math.ceil(remainingMs / 60000);
          const hours = Math.floor(totalMinutes / 60);
          const minutes = totalMinutes % 60;
          const remaining = hours && minutes ? hours + " hours and " + minutes + " minutes" :
            hours ? hours + " hours" : minutes + " minutes";
          banText = "You are banned";
        }
      }
      setMessage(message, banText, true);
    }
    const resetSuccess = pageParams.get("reset");
    if (resetSuccess === "success") setMessage(message, "Your password has been changed. You can now log in.");
    client.auth.getSession().then(({ data }) => {
      if (data.session && localStorage.getItem(MODE_KEY) === "account") {
        location.replace("dashboard.html");
        return;
      }
      document.documentElement.classList.remove("kt-auth-check");
    }).catch(error => {
      console.warn("KryntTrack session check:", error);
      document.documentElement.classList.remove("kt-auth-check");
    });
  }

  let banRedirecting = false;
  async function forceBannedLogout(banInfo) {
    if (banRedirecting) return;
    banRedirecting = true;
    const existing = document.getElementById("ktBanMenu");
    if (existing) return;
    const overlay = document.createElement("div");
    overlay.id = "ktBanMenu";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "ktBanTitle");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:22px;background:rgba(5,3,9,.94);backdrop-filter:blur(10px);";
    overlay.innerHTML = '<section style="width:min(100%,420px);padding:30px 24px;border:1px solid rgba(251,113,133,.45);border-radius:18px;background:#130b16;color:#fff;text-align:center;box-shadow:0 24px 80px rgba(0,0,0,.55)"><div style="width:58px;height:58px;margin:0 auto 18px;border-radius:18px;display:grid;place-items:center;background:rgba(251,113,133,.14);color:#fb7185;font-size:28px">!</div><h2 id="ktBanTitle" style="margin:0 0 10px;font-size:23px">Ban Notice</h2><p style="margin:0 0 22px;color:#fda4af;font-size:16px;font-weight:700">You are banned</p><button id="ktBanOkay" type="button" style="width:100%;min-height:46px;border:0;border-radius:10px;background:linear-gradient(110deg,#be123c,#e11d48);color:#fff;font-weight:800;font-size:14px">Okay</button></section>';
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    document.getElementById("ktBanOkay")?.addEventListener("click", async () => {
      const button = document.getElementById("ktBanOkay");
      if (button) { button.disabled = true; button.textContent = "Signing out…"; }
      try { await client.auth.signOut({ scope: "local" }); } catch (_) {}
      clearTimeout(saveTimer);
      clearAppData();
      sessionStorage.removeItem("kryntTrackUsername");
      localStorage.setItem(MODE_KEY, "none");
      const until = encodeURIComponent(banInfo?.bannedUntil || "");
      location.replace("index.html?banned=1&until=" + until);
    }, { once: true });
    document.getElementById("ktBanOkay")?.focus();
  }

  let banMonitor = null;
  function startBanMonitor() {
    if (banMonitor) clearInterval(banMonitor);
    banMonitor = window.setInterval(async () => {
      if (banRedirecting || localStorage.getItem(MODE_KEY) !== "account") return;
      try {
        const { data } = await client.auth.getSession();
        if (!data.session) return;
        const status = await callEdge("account-status", {}, data.session.access_token);
        if (status.banned) await forceBannedLogout(status);
      } catch (error) {
        // A temporary network issue must not sign out or lock out a different account.
        console.warn("KryntTrack ban status check failed:", error);
      }
    }, 3000);
  }

  let saveTimer = null;
  let saveInProgress = Promise.resolve();
  let accountUserId = null;
  let accountName = "User";
  let accountRole = "User";
  let accountIsPremium = false;
  let accountPremiumNumber = null;
  let entitlementMonitor = null;

  async function refreshEntitlement() {
    if (!accountUserId || localStorage.getItem(MODE_KEY) !== "account") return false;
    const { data, error } = await client.from("kt_account_entitlements").select("is_premium,premium_number").eq("user_id", accountUserId).maybeSingle();
    if (error) throw error;
    const nextPremium = data?.is_premium === true;
    const nextPremiumNumber = data?.premium_number || null;
    const changed = nextPremium !== accountIsPremium || nextPremiumNumber !== accountPremiumNumber;
    accountIsPremium = nextPremium;
    accountPremiumNumber = nextPremiumNumber;
    const sessionResult = await client.auth.getSession();
    const isAdmin = sessionResult.data?.session?.user?.app_metadata?.role === "admin";
    accountRole = isAdmin ? "Admin" : (accountIsPremium ? "Premium" : "User");
    window.KryntAuthRole = accountRole;
    if (changed) {
      mountSessionControl();
      window.dispatchEvent(new CustomEvent("krynttrack:account-slots-updated"));
      window.dispatchEvent(new CustomEvent("krynttrack:entitlement-updated", { detail: { isPremium: accountIsPremium, role: accountRole, premiumNumber: accountPremiumNumber } }));
    }
    return accountIsPremium;
  }

  function startEntitlementMonitor() {
    if (entitlementMonitor) clearInterval(entitlementMonitor);
    entitlementMonitor = window.setInterval(() => refreshEntitlement().catch(error => console.warn("KryntTrack entitlement refresh:", error)), 12000);
    if (accountUserId && !window.__kryntPremiumRealtime) {
      window.__kryntPremiumRealtime = client.channel("kt-premium-" + accountUserId)
        .on("postgres_changes", {
          event: "*",
          schema: "public",
          table: "kt_account_entitlements",
          filter: "user_id=eq." + accountUserId
        }, () => refreshEntitlement().catch(error => console.warn("KryntTrack realtime entitlement refresh:", error)))
        .subscribe();
    }
  }

  function queueCloudSave() {
    if (localStorage.getItem(MODE_KEY) !== "account" || !accountUserId) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveInProgress = saveInProgress.then(syncNow).catch(error => {
        console.error("KryntTrack cloud save failed:", error);
        const status = document.getElementById("ktCloudStatus");
        setMessage(status, "Cloud save issue. Your latest changes are still on this device; check your connection.", true);
      });
    }, 700);
  }

  async function syncNow() {
    if (localStorage.getItem(MODE_KEY) !== "account" || !accountUserId) return;
    const { data: sessionData } = await client.auth.getSession();
    const session = sessionData.session;
    if (!session) throw new Error("Your session expired. Please log in again.");
    const data = collectAppData();
    try { localStorage.setItem("ktCloudCache:" + accountUserId, JSON.stringify(data)); } catch (cacheError) { console.warn("KryntTrack local cache update skipped:", cacheError); }
    const { error } = await client.from("kt_user_data").upsert({
      user_id: accountUserId,
      data,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (error) throw error;
    const status = document.getElementById("ktCloudStatus");
    if (status) setMessage(status, "All changes saved to your account.");
  }

  function installCloudStorageSync() {
    if (window.__kryntCloudStorageHooked) return;
    window.__kryntCloudStorageHooked = true;
    const originalSet = Storage.prototype.setItem;
    const originalRemove = Storage.prototype.removeItem;
    const originalClear = Storage.prototype.clear;
    Storage.prototype.setItem = function(key, value) {
      originalSet.call(this, key, value);
      if (this === localStorage && dataKey(String(key))) queueCloudSave();
    };
    Storage.prototype.removeItem = function(key) {
      originalRemove.call(this, key);
      if (this === localStorage && dataKey(String(key))) queueCloudSave();
    };
    Storage.prototype.clear = function() {
      originalClear.call(this);
      if (this === localStorage) queueCloudSave();
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        clearTimeout(saveTimer);
        saveInProgress = saveInProgress.then(syncNow).catch(error => console.warn("Cloud sync on hide:", error));
      }
    });
    window.addEventListener("pagehide", () => {
      clearTimeout(saveTimer);
      saveInProgress = saveInProgress.then(syncNow).catch(() => {});
    });
  }

  function addCloudStyles() {
    if (document.getElementById("ktAuthStyles")) return;
    const style = document.createElement("style");
    style.id = "ktAuthStyles";
    style.textContent = `
      body[data-kt-mode="account"] [data-guest-only] { display:none !important; }
      body[data-kt-mode="guest"] [data-account-only] { display:none !important; }
      .kt-auth-mount{display:flex;align-items:center;gap:10px;margin-left:auto;min-width:0;flex-shrink:0;position:relative;z-index:6}
      .kt-auth-user{display:flex;align-items:center;gap:8px;min-width:0}
      .kt-auth-username{display:block;font-size:12px;color:#f4eaff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:145px}
      .kt-auth-role-badge{display:inline-flex;align-items:center;justify-content:center;padding:4px 8px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.25px}
      .kt-auth-role-badge.user{color:#e9d5ff;background:rgba(168,85,247,.14);border:1px solid rgba(168,85,247,.35)}
      .kt-auth-role-badge.guest{color:#fcd34d;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.32)}\n      .kt-auth-role-badge.admin{color:#86efac;background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.3)}\n      .kt-auth-role-badge.premium{color:#f5d0fe;background:rgba(217,70,239,.14);border:1px solid rgba(217,70,239,.38)}\n      body[data-theme="pink"] .kt-auth-username{color:#4a1936}\n      body[data-theme="pink"] .kt-auth-role-badge.user{color:#9d315f;background:#f9e5ee;border-color:#e8bfd1}\n      body[data-theme="pink"] .kt-auth-role-badge.admin{color:#16845b;background:#ddf3e8;border-color:#b6e4cd}\n      body[data-theme="pink"] .kt-auth-role-badge.premium{color:#a21caf;background:#fce7f3;border-color:#f5c2df}\n      body[data-theme="pink"] .kt-auth-action{color:#9d315f;background:#fff3f8;border-color:#e8bfd1}
      .kt-auth-action{border:1px solid rgba(168,85,247,.3);background:rgba(168,85,247,.08);color:#e9d5ff;border-radius:9px;padding:9px 12px;font:600 11px Inter,sans-serif;cursor:pointer}
      .kt-auth-action:hover{border-color:#a855f7;background:rgba(168,85,247,.16)}
      .kt-account-panel{margin-top:16px}
      .kt-account-panel .kt-recovery-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}
      .kt-account-panel input{min-width:0;flex:1 1 220px;min-height:42px;border:1px solid #392b48;border-radius:9px;background:#0c0912;color:#f8f5ff;padding:0 12px;font:12px Inter,sans-serif}
      .kt-account-panel input:focus{outline:2px solid rgba(168,85,247,.35);border-color:#a855f7}
      .kt-account-panel .kt-account-status{font-size:11px;color:#a99bbd;line-height:1.6;margin-top:10px}
      .kt-account-panel .kt-account-status[data-state="error"]{color:#fb7185}
      .kt-email-verified{display:inline-flex;align-items:center;gap:6px;color:#86efac;font-weight:700}
      .kt-email-verified .kt-verified-check{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:rgba(34,197,94,.16);color:#4ade80;font-size:12px}
      .kt-guest-warning{border:1px solid rgba(245,158,11,.25);background:rgba(245,158,11,.06);color:#f5d9a4;border-radius:10px;padding:12px;margin-top:10px;font-size:11px;line-height:1.6}
      @media(max-width:700px){.kt-auth-username{max-width:92px}.kt-auth-role-badge{padding:4px 6px;font-size:9px}.kt-auth-action{padding:8px 9px;font-size:10px}.kt-auth-mount{gap:6px}}
    `;
    document.head.appendChild(style);
  }

  async function renderAccountSettings(statusData) {
    const host = document.getElementById("settings") || document.getElementById("businessSettings");
    if (!host || document.getElementById("ktAccountPanel")) return;
    const section = document.createElement("section");
    section.id = "ktAccountPanel";
    section.className = "panel settings-panel kt-account-panel";
    const isGuest = localStorage.getItem(MODE_KEY) === "guest";
    const storageValue = document.querySelector("#settings .settings-row strong");
    if (storageValue) storageValue.textContent = isGuest ? "This Device (Guest Mode)" : "KryntTrack Cloud · Synced across devices";

    if (isGuest) {
      section.innerHTML = `
        <h3>Guest Mode</h3>
        <p class="settings-description">You are using KryntTrack without a registered account. Your records stay on this browser and device.</p>
        <div class="kt-guest-warning"><strong>Guest data recovery:</strong> Guest records can only be recovered with the Backup &amp; Restore feature. Clearing browser data or losing this device without a backup may permanently remove your records.</div>
        <p class="kt-account-status">Backup &amp; Restore is available in Guest Mode. Guest records are not automatically transferred into registered accounts.</p>
        <div class="backup-actions"><button class="danger-button" type="button" id="ktExitGuest">Exit Guest Mode</button></div>`;
      section.querySelector("#ktExitGuest").addEventListener("click", exitCurrentMode);
    } else {
      section.innerHTML = `
        <h3>Account &amp; Recovery</h3>
        <p class="settings-description">Your records are synced to your KryntTrack account. Bind and verify an email address so you can recover your password if you forget it.</p>
        <div class="settings-row"><span>Username</span><strong id="ktAccountUsername"></strong></div>
        <div class="settings-row"><span>Premium membership</span><strong id="ktPremiumMembershipNumber">Not a Premium member</strong></div>
        <div class="settings-row"><span>Bound email</span><strong id="ktRecoveryCurrent"></strong></div>
        <div class="kt-recovery-row">
          <input id="ktRecoveryEmail" type="email" autocomplete="email" maxlength="254" placeholder="Enter an email address to bind">
          <button class="primary-button" type="button" id="ktLinkRecovery">Bind &amp; Verify email</button>
        </div>
        <p class="kt-account-status" id="ktRecoveryStatus" role="status" aria-live="polite"></p>
        <p class="kt-account-status" id="ktCloudStatus" role="status" aria-live="polite">Your account data is securely synced to the cloud.</p>
        <div class="backup-actions"><button class="danger-button" type="button" id="ktAccountSignOut">Log Out</button></div>`;
      section.querySelector("#ktAccountUsername").textContent = statusData.username || accountName;
      const premiumMembership = section.querySelector("#ktPremiumMembershipNumber");
      premiumMembership.textContent = accountIsPremium
        ? (Number(accountPremiumNumber) > 0 ? "Premium User " + String(accountPremiumNumber).padStart(3, "0") : "Premium Member")
        : "Not a Premium member";
      const currentEmail = section.querySelector("#ktRecoveryCurrent");
      if (statusData.emailExact) {
        currentEmail.innerHTML = "";
        const address = document.createElement("span");
        address.textContent = statusData.emailExact;
        const verified = document.createElement("span");
        verified.className = "kt-email-verified";
        verified.innerHTML = '<span class="kt-verified-check" aria-hidden="true">✓</span> Verified';
        currentEmail.append(address, document.createTextNode(" "), verified);
      } else {
        currentEmail.textContent = "Not connected";
      }
      const input = section.querySelector("#ktRecoveryEmail");
      const bindButton = section.querySelector("#ktLinkRecovery");
      if (statusData.emailExact) {
        input.hidden = true;
        bindButton.hidden = true;
        const lockNote = document.createElement("p");
        lockNote.className = "kt-account-status";
        lockNote.textContent = "This verified email is permanently bound to your account and cannot be unbound here. If you need it unbound, contact the KryntTrack admin.";
        section.querySelector("#ktRecoveryStatus").before(lockNote);
      }
      if (statusData.pendingEmailExact) {
        input.value = statusData.pendingEmailExact;
        setMessage(section.querySelector("#ktRecoveryStatus"),
          "Verification is pending for " + statusData.pendingEmailExact + ". Open the verification link in this same browser while you are signed in.");
      }

      if (!statusData.emailExact) section.querySelector("#ktLinkRecovery").addEventListener("click", async event => {
        const button = event.currentTarget;
        const email = input.value;
        button.disabled = true;
        button.textContent = "Sending verification...";
        const status = section.querySelector("#ktRecoveryStatus");
        try {
          const { data } = await client.auth.getSession();
          const result = await callEdge("link-recovery", { email }, data.session?.access_token || "");
          setMessage(status, result.message || "Check your email for a verification link.");
        } catch (error) {
          setMessage(status, error.message || "Unable to send the verification email.", true);
        } finally {
          button.disabled = false;
          button.textContent = "Bind & Verify email";
        }
      });
      section.querySelector("#ktAccountSignOut").addEventListener("click", signOutAccount);
    }
    host.appendChild(section);
  }

  function mountSessionControl() {
    const topbar = document.querySelector(".topbar");
    if (!topbar) return;
    const isGuest = localStorage.getItem(MODE_KEY) === "guest";
    const action = isGuest ? exitCurrentMode : signOutAccount;
    let mount = document.getElementById("ktAuthMount");
    if (!mount) {
      mount = document.createElement("div");
      mount.id = "ktAuthMount";
      mount.className = "kt-auth-mount";
      topbar.appendChild(mount);
    }
    mount.className = "kt-auth-mount";
    mount.setAttribute("aria-label", "Signed-in account");
    mount.replaceChildren();
    const info = document.createElement("button");
    info.type = "button";
    info.className = "kt-auth-user";
    info.setAttribute("aria-label", "Open Profile and Settings");
    info.style.cssText = "border:0;background:transparent;color:inherit;cursor:pointer;text-align:left;padding:4px 6px;border-radius:10px;";
    info.addEventListener("click", () => document.querySelector('[data-page="settings"]')?.click());
    const strong = document.createElement("strong");
    strong.className = "kt-auth-username";
    strong.textContent = accountName || (isGuest ? "Guest" : "User");
    const badge = document.createElement("span");
    badge.className = "kt-auth-role-badge " + (isGuest ? "guest" : String(accountRole || "User").toLowerCase());
    badge.textContent = isGuest ? "Guest" : (accountRole || "User");
    const settingsIcon = document.createElement("span");
    settingsIcon.className = "kt-auth-settings-icon";
    settingsIcon.setAttribute("aria-hidden", "true");
    settingsIcon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/><path d="m19.4 13.5 1.1.9-1.1 1.9-1.4-.5a7.9 7.9 0 0 1-1.5.9l-.2 1.5h-2.2l-.4-1.4a7.8 7.8 0 0 1-1.7 0l-.8 1.2-2-.8.2-1.5a7.8 7.8 0 0 1-1.2-1.3l-1.5.1-.7-2 1.2-.9a7.7 7.7 0 0 1-.1-1.7l-1.2-.8.8-2 1.5.2a7.8 7.8 0 0 1 1.3-1.2l-.1-1.5 2-.7.9 1.2a7.7 7.7 0 0 1 1.7-.1l.8-1.2 2 .8-.2 1.5a7.8 7.8 0 0 1 1.2 1.3l1.5-.1.7 2-1.2.9a7.7 7.7 0 0 1 .1 1.7Z"/></svg>';
    settingsIcon.style.cssText = "font-size:17px;line-height:1;color:inherit;display:inline-flex;align-items:center;justify-content:center;";
    info.append(strong, badge, settingsIcon);
    mount.append(info);
  }

  async function signOutAccount() {
    try {
      await syncNow();
    } catch (error) {
      console.error("Final cloud sync failed:", error);
      alert("KryntTrack could not confirm that your latest changes were saved to the cloud. You are still logged in. Check your connection and try logging out again.");
      return;
    }

    const { error } = await client.auth.signOut();
    if (error) {
      alert("KryntTrack could not complete sign out. Your local session and records have been kept. Please try again.");
      return;
    }

    clearAppData();
    sessionStorage.removeItem("kryntTrackUsername");
    localStorage.setItem(MODE_KEY, "none");
    location.replace("index.html");
  }

  function exitCurrentMode() {
    saveGuestSnapshot(collectAppData());
    clearAppData();
    sessionStorage.removeItem("kryntTrackUsername");
    localStorage.setItem(MODE_KEY, "none");
    location.replace("index.html");
  }

  async function bootApp() {
    addCloudStyles();
    const mode = localStorage.getItem(MODE_KEY) || "none";

    if (mode === "guest") {
      const { data: sessionData } = await client.auth.getSession();
      if (sessionData.session) await client.auth.signOut();
      restoreGuestSnapshot();
      accountName = "Guest";
      accountRole = "Guest";
      if (!localStorage.getItem("kryntTrackProfileUsername")) {
        localStorage.setItem("kryntTrackProfileUsername", "Guest");
      }
      sessionStorage.setItem("kryntTrackUsername", "Guest");
      document.body.dataset.ktMode = "guest";
      mountSessionControl();
      await renderAccountSettings({});
      return true;
    }

    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError || !sessionData.session) {
      clearAppData();
      localStorage.setItem(MODE_KEY, "none");
      location.replace("index.html");
      return false;
    }

    const token = sessionData.session.access_token;
    accountUserId = sessionData.session.user.id;
    accountName = sessionStorage.getItem("kryntTrackUsername") || sessionData.session.user.user_metadata?.username || "User";
    accountRole = sessionData.session.user.app_metadata?.role === "admin" ? "Admin" : "User";
    localStorage.setItem(MODE_KEY, "account");
    try { await refreshEntitlement(); } catch (error) { console.warn("KryntTrack Premium status could not be loaded:", error); }
    startEntitlementMonitor();

    // Restore this account's last successful cloud snapshot immediately. The cache
    // is namespaced by authenticated user ID, so another account's records never appear.
    clearAppData();
    let cached = {};
    try {
      cached = JSON.parse(localStorage.getItem("ktCloudCache:" + accountUserId) || "{}") || {};
    } catch (_) { cached = {}; }
    Object.entries(cached).forEach(([key, value]) => {
      if (dataKey(key) && typeof value === "string") localStorage.setItem(key, value);
    });

    document.body.dataset.ktMode = "account";
    installCloudStorageSync();
    mountSessionControl();

    // Finish the visible dashboard startup from the account-scoped local cache.
    // Network verification and cloud refresh continue in the background.
    window.KryntAuthUserId = accountUserId;
    const statusPromise = callEdge("account-status", {}, token).then(async statusData => {
      if (statusData.banned) {
        await forceBannedLogout(statusData);
        return;
      }
      startBanMonitor();
      accountName = statusData.username || accountName || "User";
      sessionStorage.setItem("kryntTrackUsername", accountName);
      mountSessionControl();
      if (!localStorage.getItem("kryntTrackProfileUsername")) localStorage.setItem("kryntTrackProfileUsername", accountName);
      await renderAccountSettings(statusData);
    }).catch(error => console.error("KryntTrack account verification:", error));

    const cloudPromise = client.from("kt_user_data").select("data").eq("user_id", accountUserId).maybeSingle().then(cloudResult => {
      if (cloudResult.error) throw cloudResult.error;
      const saved = cloudResult.data?.data && typeof cloudResult.data.data === "object" ? cloudResult.data.data : {};
      // When a cloud row exists, it is the authoritative account snapshot. Clear
      // stale device-only keys first so removed settings do not reappear on login.
      if (cloudResult.data) clearAppData();
      Object.entries(saved).forEach(([key, value]) => {
        if (dataKey(key) && typeof value === "string") localStorage.setItem(key, value);
      });

      // Migrate legacy wallet storage before dashboard modules are loaded.
      // The username is only used to locate old data; the permanent key is the UID.
      const uidWalletKey = "kryntTrackAccounts_UID_" + accountUserId;
      if (!localStorage.getItem(uidWalletKey)) {
        // Username may have changed more than once. Recover every legacy wallet
        // list found inside this UID's own cloud snapshot and merge by record ID.
        const legacyWalletKeys = Object.keys(saved).filter(key =>
          key.startsWith("kryntTrackAccounts_") && !key.startsWith("kryntTrackAccounts_UID_")
        );
        const merged = new Map();
        legacyWalletKeys.forEach(key => {
          try {
            const rows = JSON.parse(localStorage.getItem(key) || saved[key] || "[]");
            if (Array.isArray(rows)) rows.forEach(row => {
              if (row && row.id !== undefined) merged.set(String(row.id), row);
            });
          } catch (_) {}
        });
        if (merged.size) localStorage.setItem(uidWalletKey, JSON.stringify([...merged.values()]));
      }

      try { localStorage.setItem("ktCloudCache:" + accountUserId, JSON.stringify(collectAppData())); } catch (cacheError) { console.warn("KryntTrack local cache save skipped:", cacheError); }
      window.dispatchEvent(new CustomEvent("krynttrack:cloud-data-loaded"));
    }).catch(error => console.error("KryntTrack cloud refresh:", error));

    // Keep references for diagnostics without blocking the initial page render.
    window.KryntTrackStartupTasks = Promise.allSettled([statusPromise, cloudPromise]);
    return true;
  }

  async function bootResetPage() {
    const message = document.getElementById("resetMessage");
    const params = new URLSearchParams(location.search);
    const mode = params.get("mode");
    const token = params.get("token") || "";
    const resetForm = document.getElementById("resetPasswordForm");
    const resetPanel = document.getElementById("resetPanel");
    const linkPanel = document.getElementById("linkCompletePanel");
    const loginLink = document.getElementById("returnToLogin");

    // New Resend links use a one-time token and do not depend on a Supabase
    // recovery session or on the same browser that requested the email.
    if (token && (mode === "link" || mode === "reset")) {
      try {
        if (mode === "link") {
          const result = await callEdge("verify-link", { token });
          if (linkPanel) linkPanel.hidden = false;
          setMessage(message, result.message || "Your email address has been verified and connected.");
          if (loginLink) loginLink.hidden = false;
          return;
        }

        const check = await callEdge("validate-email-token", { token, purpose: "reset" });
        if (!check.valid) {
          setMessage(message, "This password reset link is invalid, expired, or already used. Request a new recovery email.", true);
          return;
        }
        if (resetPanel) resetPanel.hidden = false;
        if (resetForm) {
          resetForm.addEventListener("submit", async event => {
            event.preventDefault();
            const password = document.getElementById("newPassword")?.value || "";
            const confirmPassword = document.getElementById("confirmNewPassword")?.value || "";
            const submit = document.getElementById("resetSubmit");
            if (password !== confirmPassword) {
              setMessage(message, "The passwords do not match.", true);
              return;
            }
            if (password.length < 8 || password.length > 128) {
              setMessage(message, "Your password must be between 8 and 128 characters.", true);
              return;
            }
            if (submit) { submit.disabled = true; submit.textContent = "Updating..."; }
            try {
              const result = await callEdge("complete-reset", { token, password });
              if (resetPanel) resetPanel.hidden = true;
              showResetSuccess("Your password has been changed successfully. You can now sign in with your new password.");
            } catch (error) {
              setMessage(message, error.message || "Unable to update the password.", true);
            } finally {
              if (submit) { submit.disabled = false; submit.textContent = "Save New Password"; }
            }
          }, { once: true });
        }
        return;
      } catch (error) {
        setMessage(message, error.message || "This secure email link could not be completed.", true);
        return;
      }
    }

    // Compatibility for older Supabase Auth links that were sent before
    // Resend was connected. New emails will always use the token flow above.
    await new Promise(resolve => setTimeout(resolve, 250));
    const { data: recoveryData, error: recoveryError } = await recoveryClient.auth.getSession();
    const recoverySession = recoveryData?.session;
    if (recoveryError || !recoverySession) {
      setMessage(message, "This verification or recovery link is invalid or has expired. Request a new email and open its link again.", true);
      return;
    }

    if (mode === "link") {
      try {
        const { data: primaryData } = await client.auth.getSession();
        if (!primaryData.session) {
          setMessage(message, "email was verified, but this browser is not signed in to the KryntTrack account. Sign in on the same browser, then request email verification again.", true);
          return;
        }
        await callEdge("finish-link", {
          recoveryAccessToken: recoverySession.access_token
        }, primaryData.session.access_token);
        await recoveryClient.auth.signOut();
        if (linkPanel) linkPanel.hidden = false;
        setMessage(message, "Your email address has been verified and connected to your KryntTrack account.");
      } catch (error) {
        setMessage(message, error.message || "Unable to finish linking email.", true);
      }
      return;
    }

    if (mode === "reset") {
      if (resetPanel) resetPanel.hidden = false;
      if (resetForm) {
        resetForm.addEventListener("submit", async event => {
          event.preventDefault();
          const password = document.getElementById("newPassword")?.value || "";
          const confirmPassword = document.getElementById("confirmNewPassword")?.value || "";
          const submit = document.getElementById("resetSubmit");
          if (password !== confirmPassword) {
            setMessage(message, "The passwords do not match.", true);
            return;
          }
          if (submit) { submit.disabled = true; submit.textContent = "Updating..."; }
          try {
            await callEdge("complete-reset", { password }, recoverySession.access_token);
            await recoveryClient.auth.signOut();
            if (resetPanel) resetPanel.hidden = true;
            showResetSuccess("Your password has been changed successfully. You can now sign in with your new password.");
          } catch (error) {
            setMessage(message, error.message || "Unable to update the password.", true);
          } finally {
            if (submit) { submit.disabled = false; submit.textContent = "Save New Password"; }
          }
        }, { once: true });
      }
      return;
    }

    setMessage(message, "The link type is not recognized. Return to KryntTrack and request a new email.", true);
  }

  window.addEventListener("krynttrack:entitlement-updated", event => {
    const node = document.getElementById("ktPremiumMembershipNumber");
    if (node) node.textContent = event.detail?.isPremium
      ? (Number(event.detail.premiumNumber) > 0 ? "Premium User " + String(event.detail.premiumNumber).padStart(3, "0") : "Premium Member")
      : "Not a Premium member";
  });

  async function resetPersonalModeCloudData() {
    if (!accountUserId) throw new Error("Please sign in again before resetting Personal Mode.");
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData.session) throw new Error("Your session expired. Please sign in again.");

    const { data: row, error: readError } = await client.from("kt_user_data")
      .select("data").eq("user_id", accountUserId).maybeSingle();
    if (readError) throw readError;

    const saved = row?.data && typeof row.data === "object" ? row.data : {};
    const businessKey = key => key === "kryntTrackBusiness" ||
      key.startsWith("kryntTrackBusiness_") ||
      key === "kryntTrackBusinessInventory" || key === "kryntTrackBusinessSales";
    const retained = {};
    Object.entries(saved).forEach(([key, value]) => {
      if (businessKey(key)) retained[key] = value;
    });

    const { error: writeError } = await client.from("kt_user_data").upsert({
      user_id: accountUserId,
      data: retained,
      updated_at: new Date().toISOString()
    }, { onConflict: "user_id" });
    if (writeError) throw writeError;

    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && dataKey(key) && !businessKey(key)) keys.push(key);
    }
    keys.forEach(key => localStorage.removeItem(key));
    Object.entries(retained).forEach(([key, value]) => {
      if (typeof value === "string") localStorage.setItem(key, value);
    });
    localStorage.setItem("ktCloudCache:" + accountUserId, JSON.stringify(retained));
    return true;
  }

  window.KryntAuth = {
    client,
    recoveryClient,
    refreshEntitlement,
    bootApp,
    bootResetPage,
    callEdge,
    syncNow,
    resetPersonalModeCloudData,
    initAuthPage
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuthPage, { once: true });
  } else {
    initAuthPage();
  }
})();