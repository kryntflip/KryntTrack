/* KRYNTTRACK PINK THEME — free for every user. */
(() => {
  "use strict";
  const STORAGE = "kryntTrackTheme";
  const status = document.getElementById("ktPinkThemeStatus");
  const setTheme = (theme, persist = true) => {
    const selected = theme === "pink" ? "pink" : "default";
    document.body.dataset.theme = selected;
    const logo = document.querySelector(".sidebar-logo img");
    if (logo) {
      logo.src = selected === "pink" ? "assets/logos/krynttrack-pink.svg" : "assets/logos/krynttrack.svg";
      logo.alt = selected === "pink" ? "KryntTrack pink logo" : "KryntTrack logo";
    }
    document.querySelectorAll('input[name="dashboardTheme"]').forEach(choice => {
      choice.checked = choice.value === selected;
      choice.disabled = false;
      choice.removeAttribute("aria-disabled");
      choice.closest(".theme-choice")?.classList.remove("kt-pink-locked");
    });
    if (status) status.textContent = "Pink Theme is free and available to everyone.";
    if (persist) {
      try { localStorage.setItem(STORAGE, selected); } catch (_) {}
    }
    window.KryntPinkThemeAllowed = true;
    window.dispatchEvent(new CustomEvent("krynttrack:pink-theme-access", { detail: { allowed: true, premium: false, expiresAt: null } }));
  };
  document.querySelectorAll('input[name="dashboardTheme"]').forEach(choice => {
    choice.addEventListener("change", () => { if (choice.checked) setTheme(choice.value); });
  });
  document.getElementById("ktPinkTrialPanel")?.remove();
  document.getElementById("ktRedeemPinkTrial")?.closest(".panel")?.remove();
  setTheme(localStorage.getItem(STORAGE) === "pink" ? "pink" : "default", false);
  document.body.classList.remove("kt-theme-pending");
})();