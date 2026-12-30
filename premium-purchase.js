/* KRYNTTRACK PREMIUM PURCHASE FLOW */
(() => {
  "use strict";
  const auth = window.KryntAuth;
  const client = auth?.client;
  if (!client) return;
  const $ = id => document.getElementById(id);
  const form = $("ktPremiumPaymentForm");
  const buy = $("ktBuyPremiumButton");
  const status = $("ktPremiumPaymentStatus");
  const requestPanel = $("ktPremiumRequestStatus");
  let adminId = null;
  let latestRequest = null;

  const message = (node, text, bad = false) => {
    if (!node) return;
    node.textContent = text || "";
    node.style.color = bad ? "#fb7185" : "var(--muted)";
  };

  async function getAdmin() {
    const { data, error } = await client.rpc("kt_get_admin_chat_target");
    if (error) throw error;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row?.user_id) throw new Error("The Admin chat is currently unavailable.");
    adminId = row.user_id;
    return row;
  }

  async function openAdminChat() {
    try {
      const admin = await getAdmin();
      document.dispatchEvent(new CustomEvent("krynttrack:open-private-chat", {
        detail: { userId: admin.user_id, username: admin.username || "Admin" }
      }));
    } catch (error) {
      message(status, error.message || "Could not open Admin chat.", true);
    }
  }

  function showRequest(row) {
    latestRequest = row || null;
    if (!requestPanel) return;
    if (!row) {
      requestPanel.hidden = true;
      return;
    }
    requestPanel.hidden = false;
    const title = $("ktPremiumRequestTitle");
    const body = $("ktPremiumRequestBody");
    const open = $("ktOpenAdminPremiumChat");
    if (row.status === "pending") {
      title.textContent = "Still Pending — Waiting for Admin Verification";
      body.textContent = "Your ₱15 payment details were sent to Admin. Please wait while your GCash payment is checked. You will receive an update here after review.";
      open.hidden = false;
    } else if (row.status === "approved") {
      title.textContent = "Payment Verified — Premium Activated";
      body.textContent = "Your Premium membership is active. " + (row.premium_number !== undefined && row.premium_number !== null ? "Your number is Premium User " + String(row.premium_number).padStart(3, "0") + "." : "Your membership is ready.");
      open.hidden = false;
    } else {
      title.textContent = "Payment Rejected";
      body.textContent = "Admin could not verify this payment." + (row.admin_note ? " Note: " + row.admin_note : " Please check your details and contact Admin.");
      open.hidden = false;
      if (buy) buy.hidden = false;
    }
  }

  async function refreshRequest() {
    const { data: sessionData } = await client.auth.getSession();
    if (!sessionData.session) return;
    const { data, error } = await client.from("kt_premium_purchase_requests")
      .select("id,reference_number,paid_at,status,admin_note,created_at")
      .eq("user_id", sessionData.session.user.id)
      .order("created_at", { ascending: false }).limit(1);
    if (error) throw error;
    const row = data?.[0] || null;
    const { data: entitlement } = await client.from("kt_account_entitlements")
      .select("premium_number,is_premium").eq("user_id", sessionData.session.user.id).maybeSingle();
    if (entitlement?.is_premium) {
      if (buy) buy.hidden = true;
      if (!row || row.status !== "pending") {
        showRequest({ status: "approved", premium_number: entitlement.premium_number });
        return;
      }
    }
    if (row) {
      if (row.status === "approved") {
        const { data: entitlement } = await client.from("kt_account_entitlements")
          .select("premium_number,is_premium").eq("user_id", sessionData.session.user.id).maybeSingle();
        row.premium_number = entitlement?.premium_number;
        if (entitlement?.is_premium) await auth.refreshEntitlement();
      }
      showRequest(row);
      if (buy) buy.hidden = row.status === "pending" || row.status === "approved";
    } else {
      showRequest(null);
      if (buy) buy.hidden = false;
    }
  }

  buy?.addEventListener("click", async () => {
    const { data } = await client.auth.getSession();
    if (!data.session || document.body.dataset.ktMode === "guest") {
      message(status, "Please create or log in to a KryntTrack account before purchasing Premium.", true);
      if (form) form.hidden = true;
      return;
    }
    form.hidden = false;
    buy.hidden = true;
    const date = $("ktPremiumPaidDate");
    if (date && !date.value) {
      const now = new Date();
      date.value = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
    }
  });

  $("ktCopyGcashNumber")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("09939891747");
      message(status, "GCash number copied.");
    } catch (_) {
      const input = document.createElement("textarea");
      input.value = "09939891747";
      document.body.appendChild(input);
      input.select();
      const copied = document.execCommand("copy");
      input.remove();
      message(status, copied ? "GCash number copied." : "Copy failed. Please copy 09939891747 manually.", !copied);
    }
  });

  $("ktCancelPremiumPayment")?.addEventListener("click", () => {
    form.hidden = true;
    if (buy) buy.hidden = false;
    message(status, "");
  });

  $("ktOpenAdminPremiumChat")?.addEventListener("click", openAdminChat);

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    const button = $("ktSendPremiumPayment");
    const reference = $("ktPremiumReference")?.value.trim() || "";
    const date = $("ktPremiumPaidDate")?.value || "";
    const time = $("ktPremiumPaidTime")?.value || "";
    const phone = $("ktPremiumSenderPhone")?.value.trim() || "";
    if (!reference || !date || !time || !phone) {
      message(status, "Complete all payment details first.", true);
      return;
    }
    const paidAt = new Date(date + "T" + time);
    if (Number.isNaN(paidAt.getTime())) {
      message(status, "Enter a valid payment date and time.", true);
      return;
    }
    button.disabled = true;
    button.textContent = "Sending…";
    message(status, "Submitting your payment details…");
    try {
      const { data: sessionData } = await client.auth.getSession();
      if (!sessionData.session) throw new Error("Please log in again before submitting.");
      const { data, error } = await client.rpc("kt_submit_premium_purchase", {
        p_reference_number: reference,
        p_paid_at: paidAt.toISOString(),
        p_sender_phone: phone
      });
      if (error) throw error;
      const requestId = data;
      showRequest({ id: requestId, status: "pending" });
      form.hidden = true;
      if (buy) buy.hidden = true;
      message(status, "Payment details sent. Opening your Admin chat…");
      try {
        const admin = await getAdmin();
        document.dispatchEvent(new CustomEvent("krynttrack:open-private-chat", {
          detail: { userId: admin.user_id, username: admin.username || "Admin" }
        }));
      } catch (chatError) {
        console.warn("Admin chat redirect failed:", chatError);
        message($("ktPremiumRequestBody"), "Your payment is safely submitted and pending Admin verification. Open Admin Chat when it becomes available.");
      }
      await refreshRequest();
    } catch (error) {
      message(status, error.message || "Could not submit payment details.", true);
    } finally {
      button.disabled = false;
      button.textContent = "Send Payment Details";
    }
  });

  refreshRequest().catch(error => console.warn("Premium payment status:", error));
  window.addEventListener("krynttrack:entitlement-updated", () => refreshRequest().catch(() => {}));
  window.addEventListener("focus", () => refreshRequest().catch(() => {}));
})();
