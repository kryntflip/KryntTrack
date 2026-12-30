/* Premium-only Pink Theme with server-timed new-account trial and Day 7 reward. */
(() => {
  "use strict";
  const client = window.KryntAuth?.client;
  const STORAGE = "kryntTrackTheme";
    const pinkChoice = document.querySelector('input[name="dashboardTheme"][value="pink"]');
  const pinkLabel = pinkChoice?.closest(".theme-choice");
  const status = document.getElementById("ktPinkThemeStatus");
  let allowed = false, expiry = null, premium = false, trialClaimed = false, channel = null;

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
      status.textContent = "Free Pink Theme trial · " + Math.floor(left / 60000) + "m " + Math.floor((left % 60000) / 1000) + "s remaining";
    } else if (trialClaimed) status.textContent = "Your free Pink Theme trial has already been used. Premium is required to unlock Pink Theme again.";
    else status.textContent = "Pink Theme is a Premium feature. Redeem your one-time 15-minute trial in Settings.";
  }

  async function refresh() {
    const sessionResult = await client?.auth.getSession();
    const user = sessionResult?.data?.session?.user;
    const mode = document.body.dataset.ktMode || localStorage.getItem("kryntTrackAccessMode") || "";
    premium = false; expiry = null; trialClaimed = false;
    if (user && mode === "account") {
      const { data, error } = await client.from("kt_account_entitlements")
        .select("is_premium,pink_theme_trial_claimed_at,pink_theme_trial_until,pink_theme_reward_until")
        .eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      premium = data?.is_premium === true;
      trialClaimed = !!data?.pink_theme_trial_claimed_at;
      const trialExpiry = data?.pink_theme_trial_until ? new Date(data.pink_theme_trial_until).getTime() : 0;
      const rewardExpiry = data?.pink_theme_reward_until ? new Date(data.pink_theme_reward_until).getTime() : 0;
      expiry = Math.max(trialExpiry, rewardExpiry) || null;
      allowed = premium || (!!expiry && expiry > Date.now());
      if (!channel) channel = client.channel("kt-pink-theme-" + user.id)
        .on("postgres_changes", {event:"*",schema:"public",table:"kt_account_entitlements",filter:"user_id=eq."+user.id}, () => refresh().catch(console.warn))
        .subscribe();
    } else {
      allowed = false;
    }
    renderAccess();
    setTheme(localStorage.getItem(STORAGE) === "pink" ? "pink" : "default", false);
    window.KryntPinkThemeAllowed = allowed;
    window.dispatchEvent(new CustomEvent("krynttrack:pink-theme-access", {detail:{allowed,premium,expiresAt:expiry}}));
  }

  async function redeemTrial() {
    const button = document.getElementById("ktRedeemPinkTrial");
    const message = document.getElementById("ktPinkTrialMessage");
    const sessionResult = await client?.auth.getSession();
    const user = sessionResult?.data?.session?.user;
    if (!user || (document.body.dataset.ktMode || localStorage.getItem("kryntTrackAccessMode")) !== "account") {
      if (message) message.textContent = "Please sign in with a registered account to redeem this trial.";
      return;
    }
    if (premium) {
      if (message) message.textContent = "You already have Premium. Pink Theme is unlocked.";
      return;
    }
    if (button) { button.disabled = true; button.textContent = "Redeeming…"; }
    if (message) message.textContent = "Activating your 15-minute Pink Theme trial…";
    try {
      const { data, error } = await client.rpc("kt_claim_pink_theme_trial");
      if (error) throw error;
      expiry = data ? new Date(data).getTime() : null;
      allowed = !!expiry && expiry > Date.now();
      renderAccess();
      trialClaimed = true;
      if (message) message.textContent = "Your free 15-minute Pink Theme trial is now active. Select Pink Theme above to use it.";
      setTheme("pink");
      window.KryntPinkThemeAllowed = allowed;
      window.dispatchEvent(new CustomEvent("krynttrack:pink-theme-access", {detail:{allowed,premium,expiresAt:expiry}}));
    } catch (error) {
      if (message) message.textContent = error.message || "Could not redeem the Pink Theme trial.";
    } finally {
      if (button) { button.disabled = false; button.textContent = "Redeem 15-Minute Trial"; }
    }
  }

  document.querySelectorAll('input[name="dashboardTheme"]').forEach(choice => choice.addEventListener("change", () => {
    if (!choice.checked) return;
    if (choice.value === "pink" && !allowed) { setTheme("default"); renderAccess(); return; }
    setTheme(choice.value);
  }));
  document.getElementById("ktRedeemPinkTrial")?.addEventListener("click", () => redeemTrial());
  window.addEventListener("krynttrack:entitlement-updated", () => refresh().catch(console.warn));
  window.addEventListener("focus", () => refresh().catch(console.warn));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh().catch(console.warn); });
  const savedTheme = localStorage.getItem(STORAGE) === "pink" ? "pink" : "default";
  document.body.classList.add("kt-theme-pending");
  refresh().then(() => {
    if (savedTheme === "pink" && allowed) setTheme("pink", false);
    else setTheme("default", false);
  }).catch(error => {
    console.warn("Pink Theme access check failed:", error);
    allowed = false; renderAccess(); setTheme("default", false);
  }).finally(() => document.body.classList.remove("kt-theme-pending"));
  window.setInterval(() => {
    if (expiry && expiry <= Date.now()) { allowed = false; renderAccess(); setTheme("default"); }
    else renderAccess();
  }, 60000);
})();