/* KRYNTTRACK SUGGESTIONS + CALCULATOR */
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
  const calculator = document.createElement("section");
  calculator.id = "calculator";
  calculator.className = "page-section";
  calculator.innerHTML = `
    <div class="section-heading"><div><h2>Calculator</h2><p>A simple calculator for everyday calculations.</p></div></div>
    <div class="panel kt-calculator" style="max-width:420px">
      <input id="ktCalcDisplay" aria-label="Calculator display" inputmode="decimal" value="0" readonly style="width:100%;text-align:right;font-size:30px;font-weight:800;padding:16px;margin-bottom:12px">
      <div id="ktCalcKeys" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px"></div>
      <div id="ktCalcHistory" style="margin-top:14px;color:var(--muted);font-size:12px"></div>
    </div>`;
  container.append(suggestions, calculator);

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

  const display=$("ktCalcDisplay"),keys=$("ktCalcKeys"),history=$("ktCalcHistory");
  let current="0",stored=null,operator=null,replace=true,entries=[];
  const update=()=>{display.value=current;history.textContent=entries.length?"Recent: "+entries.slice(-5).join(" · "):"";};
  function calculate(a,b,op){if(op==="+")return a+b;if(op==="−")return a-b;if(op==="×")return a*b;if(op==="÷")return b===0?NaN:a/b;return b;}
  function press(key){
    if(key==="AC"){current="0";stored=null;operator=null;replace=true;}
    else if(key==="DEL"){current=current.length>1?current.slice(0,-1):"0";}
    else if(key==="±"){current=String(Number(current)*-1);replace=true;}
    else if(key==="."){if(replace){current="0.";replace=false;}else if(!current.includes("."))current+=".";}
    else if(["+","−","×","÷"].includes(key)){stored=Number(current);operator=key;replace=true;}
    else if(key==="="){if(operator&&stored!==null){const a=stored,b=Number(current),result=calculate(a,b,operator);if(!Number.isFinite(result)){current="Error";}else{current=String(Number(result.toPrecision(12)));entries.push(a+" "+operator+" "+b+" = "+current);}stored=null;operator=null;replace=true;}}
    else if(/^[0-9]$/.test(key)){if(replace||current==="0"||current==="Error"){current=key;replace=false;}else if(current.length<16)current+=key;}
    update();
  }
  ["AC","DEL","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","±","0",".","="].forEach(key=>{
    const b=document.createElement("button");b.type="button";b.className=key==="="?"primary-button":"secondary-button";b.textContent=key;b.style.cssText="min-height:48px;font-size:16px;font-weight:700";b.addEventListener("click",()=>{if(key==="%"){current=String(Number(current)/100);replace=true;update();}else press(key);});keys.append(b);
  });
  update();
  window.addEventListener("focus",()=>{if(document.getElementById("ktSuggestionList"))loadSuggestions();});
})();
