/* KRYNTTRACK ADMIN PREMIUM MANAGEMENT */
(() => {
  "use strict";
  const client = window.KryntAuth?.client;
  const nav = document.getElementById("ktAdminNav");
  const form = document.getElementById("ktPremiumSearchForm");
  const input = document.getElementById("ktPremiumSearch");
  const results = document.getElementById("ktPremiumResults");
  const status = document.getElementById("ktPremiumAdminStatus");
  if (!client || !nav || !form || !input || !results || !status) return;
  let isAdmin = false;
  const say = (message, bad = false) => { status.textContent = message || ""; status.style.color = bad ? "#fb7185" : ""; };

  async function checkAdmin() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    isAdmin = data.session?.user?.app_metadata?.role === "admin";
    nav.hidden = !isAdmin;
    nav.style.setProperty("display", isAdmin ? "" : "none", "important");
    const section = document.getElementById("admin");
    if (section) {
      section.hidden = !isAdmin;
      section.style.setProperty("display", isAdmin ? "" : "none", "important");
    }
    if (isAdmin) say("Admin access verified. Search by username to manage Premium.");
  }

  function renderRows(rows) {
    results.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.textContent = "No matching accounts found.";
      empty.style.color = "var(--muted)";
      results.append(empty);
      return;
    }
    rows.forEach(row => {
      const card = document.createElement("article");
      card.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px;border:1px solid var(--border,rgba(168,85,247,.25));border-radius:12px";
      const info = document.createElement("div");
      info.style.cssText = "display:grid;gap:5px;min-width:0";
      const name = document.createElement("strong");
      name.textContent = row.username || "Unnamed account";
      const detail = document.createElement("small");
      detail.style.color = "var(--muted)";
      detail.textContent = row.is_premium
        ? "Premium User " + String(row.premium_number || 0).padStart(3, "0") + " · Granted " + (row.premium_granted_at ? new Date(row.premium_granted_at).toLocaleString() : "date unavailable")
        : "Standard User";
      info.append(name, detail);
      const action = document.createElement("button");
      action.type = "button";
      action.className = row.is_premium ? "danger-button" : "primary-button";
      action.textContent = row.is_premium ? "Remove Premium" : "Grant Premium";
      action.addEventListener("click", async () => {
        if (!isAdmin) return;
        const enabled = !row.is_premium;
        if (!window.confirm((enabled ? "Grant Premium to " : "Remove Premium from ") + row.username + "?")) return;
        action.disabled = true;
        say((enabled ? "Granting" : "Removing") + " Premium for " + row.username + "…");
        try {
          const { data, error } = await client.rpc("kt_admin_set_premium", { p_user_id: row.user_id, p_enabled: enabled });
          if (error) throw error;
          const updated = Array.isArray(data) ? data[0] : data;
          if (!updated || updated.is_premium !== enabled) throw new Error("The database did not confirm the Premium change.");
          let welcomeMessage = "";
          if (enabled) {
            try {
              const { data: welcome, error: welcomeError } = await client.functions.invoke("premium-welcome", { body: { userId: row.user_id } });
              if (welcomeError) throw welcomeError;
              welcomeMessage = welcome?.sent
                ? " The thank-you email was sent."
                : " The in-app thank-you letter is available; " + (welcome?.message || "email delivery is unavailable.");
            } catch (welcomeError) {
              console.warn("Premium welcome email could not be sent:", welcomeError);
              welcomeMessage = " The in-app thank-you letter is available, but the email could not be sent."; 
            }
          }
          if (row.user_id === window.KryntAuthUserId) await window.KryntAuth.refreshEntitlement();
          await searchAccounts();
          say(enabled
            ? row.username + " is now " + "Premium User " + String(updated.premium_number || 0).padStart(3, "0") + "." + welcomeMessage
            : "Premium was removed from " + row.username + ".");
        } catch (error) {
          console.error("Premium assignment failed:", error);
          say(error.message || "Could not update Premium access.", true);
          action.disabled = false;
        }
      });
      card.append(info, action);
      results.append(card);
    });
  }

  async function searchAccounts() {
    if (!isAdmin) throw new Error("Admin access required.");
    const term = input.value.trim();
    if (term.length < 2) throw new Error("Enter at least 2 characters of a username.");
    const button = document.getElementById("ktPremiumSearchButton");
    if (button) { button.disabled = true; button.textContent = "Searching…"; }
    say("Searching registered accounts…");
    try {
      const { data, error } = await client.rpc("kt_admin_search_accounts", { p_search: term });
      if (error) throw error;
      renderRows(data || []);
      say((data || []).length + " account(s) found.");
    } finally {
      if (button) { button.disabled = false; button.textContent = "Search"; }
    }
  }
  form.addEventListener("submit", event => { event.preventDefault(); searchAccounts().catch(error => say(error.message || "Search failed.", true)); });
  checkAdmin().catch(error => {
    isAdmin = false;
    nav.hidden = true;
    nav.style.setProperty("display", "none", "important");
    const section = document.getElementById("admin");
    if (section) { section.hidden = true; section.style.setProperty("display", "none", "important"); }
    say(error.message || "Admin verification failed.", true);
  });
})();