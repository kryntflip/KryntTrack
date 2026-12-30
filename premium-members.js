/* PUBLIC READ-ONLY PREMIUM MEMBERS DIRECTORY */
(() => {
  "use strict";
  const client = window.KryntAuth?.client;
  const list = document.getElementById("ktPremiumUsersList");
  const heading = document.getElementById("ktPremiumUsersHeading");
  if (!client || !list) return;

  const make = (tag, value, css) => {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    if (css) node.style.cssText = css;
    return node;
  };

  async function loadMembers() {
    list.replaceChildren(make("p", "Loading Premium members…", "color:var(--muted)"));
    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData.session?.user) {
        list.replaceChildren(make("p", "Please sign in to view Premium members.", "color:var(--muted)"));
        if (heading) heading.textContent = "Premium Members";
        return;
      }

      const { data, error } = await client.rpc("kt_list_premium_members");
      if (error) throw error;
      const rows = data || [];
      if (heading) heading.textContent = "Premium Members (" + rows.length + ")";
      list.replaceChildren();
      if (!rows.length) {
        list.append(make("p", "No active Premium members yet.", "color:var(--muted)"));
        return;
      }

      rows.forEach(row => {
        const card = make("article", undefined, "display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px;border:1px solid var(--border);border-radius:12px;background:var(--panel,rgba(255,255,255,.02))");
        card.append(
          make("strong", row.username || "KryntTrack User", "overflow-wrap:anywhere"),
          make("span", "Premium User " + String(row.premium_number ?? 0).padStart(3, "0"), "color:var(--accent,#c084fc);font-size:12px;font-weight:800;white-space:nowrap")
        );
        list.append(card);
      });
    } catch (error) {
      list.replaceChildren(make("p", error.message || "Could not load Premium members. Please try again.", "color:#fb7185"));
    }
  }

  loadMembers();
  window.addEventListener("focus", loadMembers);
})();
