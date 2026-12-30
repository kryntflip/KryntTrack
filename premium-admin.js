/* KRYNTTRACK ADMIN PREMIUM MANAGEMENT + PAYMENT VERIFICATION */
(() => {
  "use strict";
  const client = window.KryntAuth?.client;
  const nav = document.getElementById("ktAdminNav");
  const membersNav = document.getElementById("ktPremiumMembersNav");
  const form = document.getElementById("ktPremiumSearchForm");
  const input = document.getElementById("ktPremiumSearch");
  const results = document.getElementById("ktPremiumResults");
  const status = document.getElementById("ktPremiumAdminStatus");
  const requests = document.getElementById("ktPremiumRequests");
  const premiumUsers = document.getElementById("ktPremiumUsersList");
  const premiumUsersHeading = document.getElementById("ktPremiumUsersHeading");
  if (!client || !nav || !form || !input || !results || !status) return;
  let isAdmin = false;
  let refreshTimer = null;
  const say = (message, bad = false) => { status.textContent = message || ""; status.style.color = bad ? "#fb7185" : ""; };
  const make = (tag, text, css) => { const el=document.createElement(tag); if(text!==undefined)el.textContent=text; if(css)el.style.cssText=css; return el; };

  async function checkAdmin() {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    isAdmin = data.session?.user?.app_metadata?.role === "admin";
    nav.hidden = !isAdmin;
    nav.style.setProperty("display", isAdmin ? "" : "none", "important");
    if (membersNav) {
      membersNav.hidden = !isAdmin;
      membersNav.style.setProperty("display", isAdmin ? "" : "none", "important");
    }
    const section = document.getElementById("admin");
    if (section) {
      section.hidden = !isAdmin;
      section.style.setProperty("display", isAdmin ? "" : "none", "important");
    }
    if (isAdmin) {
      say("Admin access verified. Review payment requests or manage Premium memberships.");
      await Promise.all([loadRequests(), loadPremiumUsers()]);
    }
  }

  function renderRows(rows) {
    results.replaceChildren();
    if (!rows.length) { results.append(make("p","No matching accounts found.","color:var(--muted)")); return; }
    rows.forEach(row => {
      const card=make("article",undefined,"display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px;border:1px solid var(--border);border-radius:12px");
      const info=make("div",undefined,"display:grid;gap:5px;min-width:0");
      info.append(make("strong",row.username||"Unnamed account"));
      info.append(make("small",row.is_premium?"Premium User "+String(row.premium_number??0).padStart(3,"0")+" · Active":"Standard User","color:var(--muted)"));
      const action=make("button",row.is_premium?"Remove Premium":"Grant Premium");
      action.type="button";action.className=row.is_premium?"danger-button":"primary-button";
      action.addEventListener("click",async()=>{
        if(!isAdmin)return;
        const enabled=!row.is_premium;
        if(!confirm((enabled?"Grant Premium to ":"Remove Premium from ")+(row.username||"this account")+"?"))return;
        action.disabled=true;
        try{
          const {data,error}=await client.rpc("kt_admin_set_premium",{p_user_id:row.user_id,p_enabled:enabled});
          if(error)throw error;
          const updated=Array.isArray(data)?data[0]:data;
          if(!updated||updated.is_premium!==enabled)throw new Error("The database did not confirm the Premium change.");
          let emailNote="";
          if(enabled){
            try{
              const {data:welcome,error:welcomeError}=await client.functions.invoke("premium-welcome",{body:{userId:row.user_id}});
              if(welcomeError)throw welcomeError;
              emailNote=welcome?.sent?" Welcome email sent.":" In-app thank-you letter created; "+(welcome?.message||"email delivery unavailable")+".";
            }catch(e){emailNote=" In-app thank-you letter created, but email delivery failed.";}
          }
          if(row.user_id===window.KryntAuthUserId)await window.KryntAuth.refreshEntitlement();
          await Promise.all([searchAccounts(),loadPremiumUsers()]);
          say(enabled?row.username+" is now Premium User "+String(updated.premium_number??0).padStart(3,"0")+"."+emailNote:"Premium was removed from "+row.username+".");
        }catch(error){say(error.message||"Could not update Premium access.",true);action.disabled=false;}
      });
      card.append(info,action);results.append(card);
    });
  }

  async function searchAccounts(){
    if(!isAdmin)throw new Error("Admin access required.");
    const term=input.value.trim();
    if(term.length<2)throw new Error("Enter at least 2 characters of a username.");
    const button=document.getElementById("ktPremiumSearchButton");
    if(button){button.disabled=true;button.textContent="Searching…";}
    say("Searching registered accounts…");
    try{
      const {data,error}=await client.rpc("kt_admin_search_accounts",{p_search:term});
      if(error)throw error;
      renderRows(data||[]);say((data||[]).length+" account(s) found.");
    }finally{if(button){button.disabled=false;button.textContent="Search";}}
  }

  async function loadPremiumUsers(){
    if(!isAdmin||!premiumUsers)return;
    const {data,error}=await client.rpc("kt_admin_list_premium_users");
    if(error)throw error;
    premiumUsers.replaceChildren();
    if(premiumUsersHeading) premiumUsersHeading.textContent = "Premium Members ("+(data?.length||0)+")";
    if(!data?.length){premiumUsers.append(make("p","No active Premium members yet.","color:var(--muted)"));return;}
    data.forEach(row=>{
      const card=make("div",undefined,"display:flex;justify-content:space-between;gap:10px;align-items:center;padding:11px;border:1px solid var(--border);border-radius:10px");
      card.append(make("strong",row.username||"KryntTrack User"));
      card.append(make("span","Premium User "+String(row.premium_number??0).padStart(3,"0"),"color:var(--accent,#c084fc);font-size:12px;font-weight:800;white-space:nowrap"));
      premiumUsers.append(card);
    });
  }

  async function loadRequests(){
    if(!isAdmin||!requests)return;
    const {data,error}=await client.rpc("kt_admin_list_premium_requests");
    if(error)throw error;
    requests.replaceChildren();
    if(!data?.length){requests.append(make("p","No pending payment requests.","color:var(--muted)"));return;}
    data.forEach(row=>{
      const card=make("article",undefined,"display:grid;gap:8px;padding:14px;border:1px solid rgba(245,158,11,.32);border-radius:12px;background:rgba(245,158,11,.035)");
      card.append(make("strong",(row.username||"User")+" · ₱"+Number(row.amount).toFixed(2)));
      card.append(make("small","Reference: "+row.reference_number,"color:var(--muted);overflow-wrap:anywhere"));
      card.append(make("small","Submitted: "+new Date(row.created_at).toLocaleString("en-PH"),"color:var(--muted)"));
      const note=make("input");note.type="text";note.maxLength=300;note.placeholder="Optional note (especially if rejecting)";note.style.cssText="width:100%;box-sizing:border-box;";
      const actions=make("div",undefined,"display:flex;gap:8px;flex-wrap:wrap");
      const approve=make("button","Approve Payment");approve.type="button";approve.className="primary-button";
      const reject=make("button","Reject");reject.type="button";reject.className="danger-button";
      const review=async approved=>{
        const confirmText=approved?"Approve this ₱15 payment and activate Premium?":"Reject this Premium payment?";
        if(!confirm(confirmText))return;
        approve.disabled=true;reject.disabled=true;
        try{
          const {data:result,error:reviewError}=await client.rpc("kt_admin_review_premium_purchase",{p_request_id:row.request_id,p_approve:approved,p_note:note.value.trim()||null});
          if(reviewError)throw reviewError;
          const updated=Array.isArray(result)?result[0]:result;
          if(!updated)throw new Error("The database did not confirm the review.");
          let emailMessage="";
          if(approved){
            try{
              const {data:welcome,error:welcomeError}=await client.functions.invoke("premium-welcome",{body:{userId:row.user_id}});
              if(welcomeError)throw welcomeError;
              emailMessage=welcome?.sent?" Welcome email sent.":" In-app thank-you letter created; email: "+(welcome?.message||"not sent")+".";
            }catch(_){emailMessage=" In-app thank-you letter created; welcome email could not be sent.";}
          }
          if(row.user_id===window.KryntAuthUserId)await window.KryntAuth.refreshEntitlement();
          say(approved?(row.username+" approved as Premium User "+String(updated.premium_number??0).padStart(3,"0")+"."+emailMessage):(row.username+"'s payment was rejected."));
          await Promise.all([loadRequests(),loadPremiumUsers()]);
        }catch(e){say(e.message||"Could not review payment.",true);approve.disabled=false;reject.disabled=false;}
      };
      approve.addEventListener("click",()=>review(true));reject.addEventListener("click",()=>review(false));
      actions.append(approve,reject);card.append(note,actions);requests.append(card);
    });
  }

  form.addEventListener("submit",event=>{event.preventDefault();searchAccounts().catch(error=>say(error.message||"Search failed.",true));});
  checkAdmin().catch(error=>{
    isAdmin=false;nav.hidden=true;nav.style.setProperty("display","none","important");
    const section=document.getElementById("admin");
    if(section){section.hidden=true;section.style.setProperty("display","none","important");}
    say(error.message||"Admin verification failed.",true);
  });
  refreshTimer=setInterval(()=>{if(isAdmin){loadRequests().catch(()=>{});loadPremiumUsers().catch(()=>{});}},15000);
  window.addEventListener("beforeunload",()=>{if(refreshTimer)clearInterval(refreshTimer);});
})();