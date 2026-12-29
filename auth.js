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
    const headers = {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY
    };
    if (accessToken) headers.Authorization = "Bearer " + accessToken;
    const response = await fetch(SUPABASE_URL + "/functions/v1/krynt-auth", {
      method: "POST",
      headers,
      body: JSON.stringify({ action, ...body })
    });
    let result = {};
    try { result = await response.json(); } catch (_) {}
    if (!response.ok || result.error) {
      const error = new Error(result.error || "The authentication request could not be completed.");
      error.code = result.code || "";
      error.bannedUntil = result.bannedUntil || "";
      error.remaining = result.remaining || "";
      throw error;
    }
    return result;
  }

  function setMessage(element, message, isError = false) {
    if (!element) return;
    element.textContent = message || "";
    element.dataset.state = isError ? "error" : "success";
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
    if (result.session.username) sessionStorage.setItem("kryntTrackUsername", result.session.username);
    location.replace("dashboard.html");
  }

  function initAuthPage() {
    const root = document.getElementById("authApp");
    if (!root) return;
    startActivityTracking();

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
      if (button) { button.disabled = true; button.textContent = "Logging in..."; }
      setMessage(message, "Checking your account...");
      try {
        const result = await callEdge("login", { identifier, password });
        await finishAccountLogin(result);
      } catch (error) {
        setMessage(message, error.message || "Unable to log in.", true);
      } finally {
        if (button) { button.disabled = false; button.textContent = "Log In"; }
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
        setMessage(message, result.message || "If that exact verified recovery Gmail is connected, a recovery email will be sent.");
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
      let banText = "Your account is banned. You have been signed out. You can log in with another account.";
      if (banUntilParam) {
        const untilDate = new Date(banUntilParam);
        if (!Number.isNaN(untilDate.getTime())) {
          const remainingMs = Math.max(0, untilDate.getTime() - Date.now());
          const totalMinutes = Math.ceil(remainingMs / 60000);
          const hours = Math.floor(totalMinutes / 60);
          const minutes = totalMinutes % 60;
          const remaining = hours && minutes ? hours + " hours and " + minutes + " minutes" :
            hours ? hours + " hours" : minutes + " minutes";
          banText = "Your account is banned. Time remaining: " + remaining +
            ". Ban ends " + untilDate.toLocaleString() + ". You have been signed out; you may log in with another account.";
        }
      }
      setMessage(message, banText, true);
    }
    const resetSuccess = pageParams.get("reset");
    if (resetSuccess === "success") setMessage(message, "Your password has been changed. You can now log in.");
    client.auth.getSession().then(({ data }) => {
      if (data.session && localStorage.getItem(MODE_KEY) === "account") {
        location.replace("dashboard.html");
      }
    });
  }

  let activityTimer = null;
  let activityStarted = false;
  function startActivityTracking() {
    if (activityStarted) return;
    activityStarted = true;

    // Add ?activityDemo=1 when recording a video. Demo numbers are clearly
    // identified as simulated and are never stored as real visitor analytics.
    if (new URLSearchParams(location.search).get("activityDemo") === "1") {
      sessionStorage.setItem("kryntTrackActivityDemo", "1");
    }
    const demoMode = sessionStorage.getItem("kryntTrackActivityDemo") === "1";

    let sessionId = sessionStorage.getItem("kryntTrackActivitySession");
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem("kryntTrackActivitySession", sessionId);
    }

    const pill = document.createElement("div");
    pill.id = "ktActivityStats";
    pill.textContent = "Checking activity...";
    document.body.appendChild(pill);
    if (!document.getElementById("ktActivityStyle")) {
      const style = document.createElement("style");
      style.id = "ktActivityStyle";
      style.textContent = "#ktActivityStats{position:fixed;right:14px;bottom:12px;z-index:9998;padding:8px 11px;border:1px solid rgba(168,85,247,.24);border-radius:999px;background:rgba(18,13,27,.94);color:#cfc2dc;font:10px Inter,sans-serif;box-shadow:0 5px 22px rgba(0,0,0,.2);pointer-events:none;letter-spacing:.1px}#ktActivityStats .kt-demo-tag{color:#c084fc;font-weight:700}@media(max-width:600px){#ktActivityStats{font-size:9px;right:8px;bottom:8px;padding:7px 9px}}";
      document.head.appendChild(style);
    }

    let realActive = 0;
    let realToday = 0;
    let demoActive = 94 + Math.floor(Math.random() * 49);
    const render = () => {
      if (demoMode) {
        pill.innerHTML = '<span class="kt-demo-tag">DEMO</span> Active: ' + (demoActive + realActive) +
          ' <span style="opacity:.65">•</span> Real sessions: ' + realActive +
          ' <span style="opacity:.65">•</span> Today: ' + realToday;
      } else {
        pill.textContent = "Active sessions: " + realActive + "  •  Today: " + realToday;
      }
    };
    const ping = async () => {
      try {
        const result = await callEdge("activity-ping", { sessionId });
        realActive = Number(result.activeNow) || 0;
        realToday = Number(result.activeToday) || 0;
        render();
      } catch (_) {
        if (!demoMode) pill.textContent = "Activity count unavailable";
        else render();
      }
    };

    ping();
    activityTimer = window.setInterval(ping, 30000);
    if (demoMode) {
      window.setInterval(() => {
        // Small changes every five seconds keep the demo number moving naturally.
        const movement = 1 + Math.floor(Math.random() * 3);
        const direction = Math.random() < 0.5 ? -1 : 1;
        demoActive = Math.max(94, Math.min(142, demoActive + movement * direction));
        render();
      }, 5000);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") ping();
    });
    window.addEventListener("pagehide", () => {
      if (activityTimer) clearInterval(activityTimer);
    }, { once: true });
  }

  let banRedirecting = false;
  async function forceBannedLogout(banInfo) {
    if (banRedirecting) return;
    banRedirecting = true;
    try { await client.auth.signOut({ scope: "local" }); } catch (_) {}
    clearTimeout(saveTimer);
    clearAppData();
    sessionStorage.removeItem("kryntTrackUsername");
    localStorage.setItem(MODE_KEY, "none");
    const until = encodeURIComponent(banInfo?.bannedUntil || "");
    location.replace("index.html?banned=1&until=" + until);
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
    }, 15000);
  }

  let saveTimer = null;
  let saveInProgress = Promise.resolve();
  let accountUserId = null;
  let accountName = "User";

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
      .kt-auth-mount{display:flex;align-items:center;gap:10px;margin-left:auto;min-width:0}
      .kt-auth-user{display:flex;flex-direction:column;gap:2px;min-width:0}
      .kt-auth-user strong{font-size:12px;color:#f4eaff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
      .kt-auth-user span{font-size:10px;color:#a99bbd}
      .kt-auth-action{border:1px solid rgba(168,85,247,.3);background:rgba(168,85,247,.08);color:#e9d5ff;border-radius:9px;padding:9px 12px;font:600 11px Inter,sans-serif;cursor:pointer}
      .kt-auth-action:hover{border-color:#a855f7;background:rgba(168,85,247,.16)}
      .kt-account-panel{margin-top:16px}
      .kt-account-panel .kt-recovery-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}
      .kt-account-panel input{min-width:0;flex:1 1 220px;min-height:42px;border:1px solid #392b48;border-radius:9px;background:#0c0912;color:#f8f5ff;padding:0 12px;font:12px Inter,sans-serif}
      .kt-account-panel input:focus{outline:2px solid rgba(168,85,247,.35);border-color:#a855f7}
      .kt-account-panel .kt-account-status{font-size:11px;color:#a99bbd;line-height:1.6;margin-top:10px}
      .kt-account-panel .kt-account-status[data-state="error"]{color:#fb7185}
      .kt-guest-warning{border:1px solid rgba(245,158,11,.25);background:rgba(245,158,11,.06);color:#f5d9a4;border-radius:10px;padding:12px;margin-top:10px;font-size:11px;line-height:1.6}
      @media(max-width:700px){.kt-auth-user strong{max-width:100px}.kt-auth-action{padding:8px 9px;font-size:10px}.kt-auth-mount{gap:6px}}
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
    if (storageValue) storageValue.textContent = isGuest ? "This device only (Guest Mode)" : "Supabase cloud account";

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
        <p class="settings-description">Your records are synced to your KryntTrack account. Connect a verified Gmail address so you can recover your password if you forget it.</p>
        <div class="settings-row"><span>Username</span><strong id="ktAccountUsername"></strong></div>
        <div class="settings-row"><span>Recovery Gmail</span><strong id="ktRecoveryCurrent"></strong></div>
        <div class="kt-recovery-row">
          <input id="ktRecoveryEmail" type="email" autocomplete="email" maxlength="254" placeholder="Enter your Gmail address">
          <button class="primary-button" type="button" id="ktLinkRecovery">Connect &amp; Verify Gmail</button>
        </div>
        <p class="kt-account-status" id="ktRecoveryStatus" role="status" aria-live="polite"></p>
        <p class="kt-account-status" id="ktCloudStatus" role="status" aria-live="polite">Your account data is securely synced to the cloud.</p>
        <div class="backup-actions"><button class="danger-button" type="button" id="ktAccountSignOut">Log Out</button></div>`;
      section.querySelector("#ktAccountUsername").textContent = statusData.username || accountName;
      section.querySelector("#ktRecoveryCurrent").textContent = statusData.emailExact || "Not connected";
      const input = section.querySelector("#ktRecoveryEmail");
      if (statusData.pendingEmailExact) {
        input.value = statusData.pendingEmailExact;
        setMessage(section.querySelector("#ktRecoveryStatus"),
          "Verification is pending for " + statusData.pendingEmailExact + ". Open the verification link in this same browser while you are signed in.");
      } else if (statusData.emailExact) {
        input.value = statusData.emailExact;
      }

      section.querySelector("#ktLinkRecovery").addEventListener("click", async event => {
        const button = event.currentTarget;
        const email = input.value;
        button.disabled = true;
        button.textContent = "Sending verification...";
        const status = section.querySelector("#ktRecoveryStatus");
        try {
          const { data } = await client.auth.getSession();
          const result = await callEdge("link-recovery", { email }, data.session?.access_token || "");
          setMessage(status, result.message || "Check your Gmail for a verification link.");
        } catch (error) {
          setMessage(status, error.message || "Unable to send the verification email.", true);
        } finally {
          button.disabled = false;
          button.textContent = "Connect & Verify Gmail";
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
    const label = isGuest ? "Guest Mode · Local storage" : "Registered account · Cloud sync";

    // Business Mode already has a user capsule; reuse it instead of showing a duplicate.
    const existingUser = topbar.querySelector(".topbar-user");
    if (existingUser) {
      const display = existingUser.querySelector("#displayUsername");
      const avatar = existingUser.querySelector("#userAvatar");
      const caption = existingUser.querySelector(".user-info span");
      if (display) display.textContent = accountName;
      if (avatar) avatar.textContent = accountName.charAt(0).toUpperCase();
      if (caption) caption.textContent = isGuest ? "Guest Mode" : "Registered Account";
      let button = existingUser.querySelector("#ktAuthAction");
      if (!button) {
        button = document.createElement("button");
        button.id = "ktAuthAction";
        button.className = "kt-auth-action";
        button.type = "button";
        existingUser.appendChild(button);
      }
      button.textContent = isGuest ? "Exit Guest" : "Log Out";
      button.onclick = action;
      return;
    }

    const old = document.getElementById("ktAuthMount");
    if (old) old.remove();
    const mount = document.createElement("div");
    mount.id = "ktAuthMount";
    mount.className = "kt-auth-mount";
    const info = document.createElement("div");
    info.className = "kt-auth-user";
    const strong = document.createElement("strong");
    strong.textContent = accountName;
    const small = document.createElement("span");
    small.textContent = label;
    info.append(strong, small);
    const button = document.createElement("button");
    button.className = "kt-auth-action";
    button.type = "button";
    button.textContent = isGuest ? "Exit Guest" : "Log Out";
    button.addEventListener("click", action);
    mount.append(info, button);
    topbar.appendChild(mount);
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
    startActivityTracking();
    const mode = localStorage.getItem(MODE_KEY) || "none";

    if (mode === "guest") {
      const { data: sessionData } = await client.auth.getSession();
      if (sessionData.session) await client.auth.signOut();
      restoreGuestSnapshot();
      accountName = "Guest";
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
    const statusData = await callEdge("account-status", {}, token);
    if (statusData.banned) {
      await forceBannedLogout(statusData);
      return false;
    }
    startBanMonitor();
    accountUserId = sessionData.session.user.id;
    accountName = statusData.username || "User";
    sessionStorage.setItem("kryntTrackUsername", accountName);
    localStorage.setItem(MODE_KEY, "account");

    clearAppData();
    const { data: cloudRow, error: cloudError } = await client
      .from("kt_user_data").select("data").eq("user_id", accountUserId).maybeSingle();
    if (cloudError) throw cloudError;
    const saved = cloudRow?.data && typeof cloudRow.data === "object" ? cloudRow.data : {};
    Object.entries(saved).forEach(([key, value]) => {
      if (dataKey(key) && typeof value === "string") localStorage.setItem(key, value);
    });

    document.body.dataset.ktMode = "account";
    installCloudStorageSync();
    if (!localStorage.getItem("kryntTrackProfileUsername")) {
      localStorage.setItem("kryntTrackProfileUsername", accountName);
    }
    mountSessionControl();
    await renderAccountSettings(statusData);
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
          setMessage(message, result.message || "Your Gmail address has been verified and connected.");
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
              setMessage(message, result.message || "Password updated successfully. You can now log in.");
              if (loginLink) loginLink.hidden = false;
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
          setMessage(message, "Gmail was verified, but this browser is not signed in to the KryntTrack account. Sign in on the same browser, then request Gmail verification again.", true);
          return;
        }
        await callEdge("finish-link", {
          recoveryAccessToken: recoverySession.access_token
        }, primaryData.session.access_token);
        await recoveryClient.auth.signOut();
        if (linkPanel) linkPanel.hidden = false;
        setMessage(message, "Your Gmail address has been verified and connected to your KryntTrack account.");
      } catch (error) {
        setMessage(message, error.message || "Unable to finish linking Gmail.", true);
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
            setMessage(message, "Password updated successfully. You can now log in using your username or verified Gmail.");
            if (loginLink) loginLink.hidden = false;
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

  window.KryntAuth = {
    client,
    recoveryClient,
    bootApp,
    bootResetPage,
    callEdge,
    syncNow,
    initAuthPage
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuthPage, { once: true });
  } else {
    initAuthPage();
  }
})();