/* Premium-only Pink Theme with server-timed new-account trial and Day 7 reward. */
(() => {
  "use strict";
  const client = window.KryntAuth?.client;
  const STORAGE = "kryntTrackTheme";
  const GUEST_TRIAL = "kryntTrackGuestPinkTrialStartedAt";
  const TRIAL_MS = 6 * 60 * 60 * 1000;
  const pinkChoice = document.querySelector('input[name="dashboardTheme"][value="pink"]');
  const pinkLabel = pinkChoice?.closest(".theme-choice");
  const status = document.getElementById("ktPinkThemeStatus");
  let allowed = false, expiry = null, premium = false, channel = null;

  function setTheme(theme, persist = true) {
    const selected = theme === "pink" && allowed ? "pink" : "default";
    document.body.dataset.theme = selected;
    const logo = document.querySelector(".sidebar-logo img");
    if (logo) {
      logo.src = selected === "pink" ? "assets/logos/krynttrack-pink.svg" : "assets/logos/krynttrack.svg";
      logo.alt = selected === "pink" ? "KryntTrack pink logo" : "KryntTrack logo";
    }
    document.querySelectorAll('input[name="dashboardTheme"]').forEach(choice => choice.checked = choice.value === selected);
    if (persist) try { localStorage.setItem(STORAGE, selected); } catch (_) {}
  }

  function renderAccess() {
    if (pinkChoice) { pinkChoice.disabled = !allowed; pinkChoice.setAttribute("aria-disabled", String(!allowed)); }
    if (pinkLabel) {
      pinkLabel.classList.toggle("kt-pink-locked", !allowed);
      pinkLabel.title = allowed ? "Pink Theme is available" : "Pink Theme requires Premium or an active trial";
    }
    if (!status) return;
    if (premium) status.textContent = "Pink Theme unlocked · Premium member";
    else if (expiry && expiry > Date.now()) {
      const left = expiry - Date.now();
      status.textContent = "Free Pink Theme trial · " + Math.floor(left / 3600000) + "h " + Math.floor((left % 3600000) / 60000) + "m remaining";
    } else status.textContent = "Pink Theme is a Premium feature. New accounts receive 6 hours of free access.";
  }

  async function refresh() {
    const sessionResult = await client?.auth.getSession();
    const user = sessionResult?.data?.session?.user;
    const mode = document.body.dataset.ktMode || localStorage.getItem("kryntTrackAccessMode") || "";
    premium = false; expiry = null;
    if (user && mode === "account") {
      const [accountResult, entitlementResult] = await Promise.all([
        client.from("kt_accounts").select("created_at").eq("user_id", user.id).maybeSingle(),
        client.from("kt_account_entitlements").select("is_premium,pink_theme_reward_until").eq("user_id", user.id).maybeSingle()
      ]);
      if (accountResult.error) throw accountResult.error;
      if (entitlementResult.error) throw entitlementResult.error;
      premium = entitlementResult.data?.is_premium === true;
      const createdAt = accountResult.data?.created_at ? new Date(accountResult.data.created_at).getTime() : NaN;
      const trialExpiry = Number.isFinite(createdAt) ? createdAt + TRIAL_MS : 0;
      const rewardExpiry = entitlementResult.data?.pink_theme_reward_until ? new Date(entitlementResult.data.pink_theme_reward_until).getTime() : 0;
      expiry = Math.max(trialExpiry, rewardExpiry) || null;
      allowed = premium || (!!expiry && expiry > Date.now());
      if (!channel) channel = client.channel("kt-pink-theme-" + user.id)
        .on("postgres_changes", {event:"*",schema:"public",table:"kt_account_entitlements",filter:"user_id=eq."+user.id}, () => refresh().catch(console.warn))
        .subscribe();
    } else {
      if (mode === "guest") {
        let started = Number(localStorage.getItem(GUEST_TRIAL) || 0);
        if (!started) { started = Date.now(); localStorage.setItem(GUEST_TRIAL, String(started)); }
        expiry = started + TRIAL_MS;
      }
      allowed = !!expiry && expiry > Date.now();
    }
    renderAccess();
    setTheme(localStorage.getItem(STORAGE) === "pink" ? "pink" : "default", false);
    window.KryntPinkThemeAllowed = allowed;
    window.dispatchEvent(new CustomEvent("krynttrack:pink-theme-access", {detail:{allowed,premium,expiresAt:expiry}}));
  }

  document.querySelectorAll('input[name="dashboardTheme"]').forEach(choice => choice.addEventListener("change", () => {
    if (!choice.checked) return;
    if (choice.value === "pink" && !allowed) { setTheme("default"); renderAccess(); return; }
    setTheme(choice.value);
  }));
  window.addEventListener("krynttrack:entitlement-updated", () => refresh().catch(console.warn));
  window.addEventListener("focus", () => refresh().catch(console.warn));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh().catch(console.warn); });
  setTheme("default", false);
  refresh().catch(error => { console.warn("Pink Theme access check failed:", error); allowed = false; renderAccess(); setTheme("default", false); });
  window.setInterval(() => {
    if (expiry && expiry <= Date.now()) { allowed = false; renderAccess(); setTheme("default"); }
    else renderAccess();
  }, 60000);
})();