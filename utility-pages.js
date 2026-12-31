/* KRYNTTRACK SUGGESTIONS */
(() => {
  "use strict";
  const client = window.KryntAuth?.client;
  const guest = localStorage.getItem("kryntTrackAccessMode") === "guest";
  const $ = id => document.getElementById(id);
  const container = document.querySelector(".page-container");
  if (!container) return;

  const suggestions = document.createElement("section");
  suggestions.id = "suggestions";
  suggestions.className = "page-section";
  suggestions.innerHTML = `
    <div class="section-heading"><div><h2>Suggestions</h2><p>Share ideas that can make KryntTrack better.</p></div></div>
    <div class="panel" style="max-width:760px">
      <form id="ktSuggestionForm" class="data-form">
        <div class="form-group" style="grid-column:1/-1"><label for="ktSuggestionText">Your suggestion</label><textarea id="ktSuggestionText" rows="4" maxlength="2000" minlength="5" required placeholder="Tell us what feature or improvement you would like…"></textarea></div>
        <button class="primary-button" id="ktSuggestionSubmit" type="submit">Submit Suggestion</button>
        <p id="ktSuggestionStatus" role="status" aria-live="polite"></p>
      </form>
    </div>
    <div class="panel" style="max-width:760px"><div class="panel-heading"><h3>Community Suggestions</h3><button type="button" class="secondary-button" id="ktSuggestionRefresh">Refresh</button></div><div id="ktSuggestionList" style="display:grid;gap:10px"><p style="color:var(--muted)">Loading suggestions…</p></div></div>`;
  const status = (message, bad = false) => {
    const el = $("ktSuggestionStatus");
    if (el) { el.textContent = message; el.style.color = bad ? "#fb7185" : "var(--muted)"; }
  };
  const localKey = "kryntTrackGuestSuggestions";
  const username = () => sessionStorage.getItem("kryntTrackUsername") || localStorage.getItem("kryntTrackProfileUsername") || (guest ? "Guest" : "KryntTrack User");
  function guestRows() { try { return JSON.parse(localStorage.getItem(localKey) || "[]"); } catch (_) { return []; } }
  function renderRows(rows) {
    const list = $("ktSuggestionList"); list.replaceChildren();
    if (!rows.length) { const p=document.createElement("p");p.textContent="No suggestions yet. Be the first to share an idea.";p.style.color="var(--muted)";list.append(p);return; }
    rows.forEach(row => {
      const card=document.createElement("article");card.style.cssText="padding:13px;border:1px solid var(--border);border-radius:12px;display:grid;gap:8px";
      const meta=document.createElement("small");meta.textContent=(row.username||"KryntTrack User")+" · "+new Date(row.created_at).toLocaleString("en-PH",{dateStyle:"medium",timeStyle:"short"});meta.style.color="var(--muted)";
      const body=document.createElement("p");body.textContent=row.content;body.style.margin="0";card.append(meta,body);
      const own=guest ? row.local_guest===true : row.user_id===window.KryntAuthUserId;
      if(own){
        const actions=document.createElement("div");actions.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
        const edit=document.createElement("button");edit.type="button";edit.className="secondary-button";edit.textContent="Edit";
        const del=document.createElement("button");del.type="button";del.className="danger-button";del.textContent="Delete";
        edit.addEventListener("click",async()=>{const next=prompt("Edit your suggestion:",row.content);if(next===null)return;const value=next.trim();if(value.length<5||value.length>2000){status("Suggestion must be 5–2,000 characters.",true);return;}if(guest){const all=guestRows().map(x=>x.id===row.id?{...x,content:value,updated_at:new Date().toISOString()}:x);localStorage.setItem(localKey,JSON.stringify(all));loadSuggestions();}else{const {error}=await client.from("kt_suggestions").update({content:value}).eq("id",row.id).eq("user_id",window.KryntAuthUserId);if(error){status(error.message,true);return;}loadSuggestions();}});
        del.addEventListener("click",async()=>{if(!confirm("Delete this suggestion?"))return;if(guest){localStorage.setItem(localKey,JSON.stringify(guestRows().filter(x=>x.id!==row.id)));loadSuggestions();}else{const {error}=await client.from("kt_suggestions").delete().eq("id",row.id).eq("user_id",window.KryntAuthUserId);if(error){status(error.message,true);return;}loadSuggestions();}});
        actions.append(edit,del);card.append(actions);
      }
      list.append(card);
    });
  }
  async function loadSuggestions() {
    if (guest || !client) { renderRows(guestRows().map(x=>({...x,local_guest:true})).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)));return; }
    const {data,error}=await client.from("kt_suggestions").select("id,user_id,username,content,created_at").order("created_at",{ascending:false}).limit(100);
    if(error){$("ktSuggestionList").textContent=error.message||"Could not load suggestions.";return;}
    renderRows(data||[]);
  }
  $("ktSuggestionForm").addEventListener("submit",async event=>{
    event.preventDefault();const input=$("ktSuggestionText"),content=input.value.trim(),button=$("ktSuggestionSubmit");
    if(content.length<5||content.length>2000){status("Suggestion must be 5–2,000 characters.",true);return;}
    button.disabled=true;
    try{
      if(guest){const rows=guestRows();rows.unshift({id:"guest-"+Date.now(),username:"Guest",content,created_at:new Date().toISOString(),local_guest:true});localStorage.setItem(localKey,JSON.stringify(rows));}
      else {if(!client||!window.KryntAuthUserId)throw new Error("Please sign in again to submit a suggestion.");const {error}=await client.from("kt_suggestions").insert({user_id:window.KryntAuthUserId,username:username(),content});if(error)throw error;}
      input.value="";status("Your suggestion was submitted.");await loadSuggestions();
    }catch(error){status(error.message||"Could not submit suggestion.",true);}
    finally{button.disabled=false;}
  });
  $("ktSuggestionRefresh").addEventListener("click",loadSuggestions);
  loadSuggestions();

  window.addEventListener("focus",()=>{if(document.getElementById("ktSuggestionList"))loadSuggestions();});
})();
