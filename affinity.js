/* KRYNTTRACK AFFINITY SAVING GOALS */
(() => {
'use strict';
const client=window.KryntAuth?.client,host=document.getElementById('ktAffinityApp');
if(!client||!host)return;
const $=s=>host.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=v=>window.ktFormatMoney?window.ktFormatMoney(v):'PHP '+Number(v||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const currencyCode=()=>window.ktGetCurrency?window.ktGetCurrency():'PHP';
const labels={soulbound:'Soulbound',day_ones:'Day Ones',besties:'Besties',confidants:'Confidants'};
const affinityIdentity=type=>{
 const icons={
  soulbound:'<path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20Z"/><path d="M4 5.5 7 7m13-1.5L17 7"/>',
  day_ones:'<path d="m8 12 2.2 2.2a2 2 0 0 0 2.8 0l1.4-1.4"/><path d="m4 10 3-3 4 1 2-1 4 1 3 3-3 3-2-1-2 2-2-1-2 1-3-3Z"/><path d="m3 9 2 2m16-2-2 2"/>',
  besties:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
  confidants:'<path d="M4 5.5h16v11H11l-4.5 3v-3H4Z"/><path d="M12 13.8s-3.2-2-3.2-4.1a1.8 1.8 0 0 1 3.2-1 1.8 1.8 0 0 1 3.2 1c0 2.1-3.2 4.1-3.2 4.1Z"/>'
 };
 const name=labels[type]||String(type||'Affinity');
 const colors={soulbound:'#ec4899',day_ones:'#3b82f6',besties:'#f59e0b',confidants:'#8b5cf6'};
 const color=colors[type]||'#8b5cf6';
 const iconShape={soulbound:'heart',day_ones:'handshake',besties:'star',confidants:'chat-heart'}[type]||'chat-heart';
 return '<span class="kt-affinity-brand kt-affinity-'+String(type||'confidants')+' kt-affinity-icon-'+iconShape+'" style="display:inline-flex;align-items:center;gap:7px;font-weight:750;color:'+color+'"><span style="width:30px;height:30px;display:inline-grid;place-items:center;border-radius:'+(type==='besties'?'50%':type==='day_ones'?'50%':'9px')+';background:'+color+'18;border:1.5px solid '+color+'66;box-shadow:0 2px 7px '+color+'22"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[type]||icons.confidants)+'</svg></span>'+name+'</span>';
};
let me=null,myName='You';
function say(msg,bad=false){const e=$('#ktAffinityStatus');if(e){e.textContent=msg;e.classList.toggle('error',bad);}}
function shell(){
 if(localStorage.getItem('kryntTrackAccessMode')==='guest'){host.innerHTML='<div class="panel"><h3>Register to use Affinity</h3><p class="kt-affinity-muted">Sign in to invite someone and share savings progress. Guest records remain on this device.</p></div>';return;}
 host.innerHTML=`
 <div class="kt-affinity-grid">
  <section class="kt-affinity-card"><h3>Create an Affinity Goal</h3><p class="kt-affinity-muted">Invite one person and choose whether to save together or compete separately.</p>
   <form id="ktAffinityCreate" class="kt-affinity-form">
    <div class="kt-affinity-field full"><label for="kaName">Goal name</label><input id="kaName" maxlength="80" placeholder="e.g. Summer trip" required></div>
    <div class="kt-affinity-field"><label for="kaRelation">Relationship</label><select id="kaRelation"><option value="soulbound">Soulbound</option><option value="day_ones">Day Ones</option><option value="besties">Besties</option><option value="confidants">Confidants</option></select></div>
    <div class="kt-affinity-field"><label for="kaMode">Savings mode</label><select id="kaMode"><option value="shared">Shared Account — save together</option><option value="separate">Separate Accounts — competition</option></select></div>
    <div class="kt-affinity-field"><label for="kaTarget">Target amount (${currencyCode()})</label><input id="kaTarget" type="number" min="1" step=".01" placeholder="10000" required></div>
    <div class="kt-affinity-field"><label for="kaDate">Target date (optional)</label><input id="kaDate" type="date"></div>
    <div class="kt-affinity-field full"><label for="kaPartner">Invite by exact username</label><input id="kaPartner" maxlength="32" placeholder="Their KryntTrack username" required></div>
    <div class="kt-affinity-field full"><p id="kaHelp" class="kt-affinity-muted">Shared: both members can add savings and withdrawals to one balance.</p></div>
    <div class="kt-affinity-field full"><button class="kt-affinity-btn primary" type="submit">Create goal &amp; send invite</button></div>
   </form><p id="ktAffinityStatus" class="kt-affinity-status" role="status" aria-live="polite"></p>
  </section>
  <section class="kt-affinity-card"><h3>Invitations</h3><p class="kt-affinity-muted">Accept or decline invitations from other members.</p><div id="kaInvites" class="kt-affinity-empty">Loading…</div></section>
 </div>
 <section class="kt-affinity-card" style="margin-top:14px"><h3>Your Affinity Goals</h3><p class="kt-affinity-muted">Shared goals have one combined balance. Separate goals show each person's individual progress.</p><div id="kaGoals" class="kt-affinity-empty">Loading…</div></section>`;
 $('#kaMode').addEventListener('change',e=>$('#kaHelp').textContent=e.target.value==='shared'?'Shared: both members can add savings and withdrawals to one balance.':'Separate: each member manages their own savings; both can view and compare progress.');
 $('#ktAffinityCreate').addEventListener('submit',create);
}
async function create(e){
 e.preventDefault();const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;
 try{
  const partnerName=$('#kaPartner').value.trim(),target=Number($('#kaTarget').value);
  if(!Number.isFinite(target)||target<=0)throw Error('Enter a valid target amount.');
  const {data:matches,error:findErr}=await client.from('kt_accounts').select('user_id,username').eq('username',partnerName).limit(3);
  if(findErr)throw findErr;
  const partner=(matches||[]).find(x=>x.user_id!==me);
  if(!partner)throw Error('No other account found with that exact username.');
  const {data:g,error:gErr}=await client.from('kt_affinity_goals').insert({creator_id:me,goal_name:$('#kaName').value.trim(),relationship_type:$('#kaRelation').value,mode:$('#kaMode').value,target_amount:target,target_date:$('#kaDate').value||null}).select('*').single();
  if(gErr)throw gErr;
  const {error:iErr}=await client.from('kt_affinity_invites').insert({goal_id:g.id,inviter_id:me,invitee_id:partner.user_id});
  if(iErr)throw iErr;
  e.currentTarget.reset();say('Invitation sent to '+partner.username+'. They must accept before the goal is shared.');await refresh();
 }catch(err){console.error(err);say(err.message||'Could not create goal.',true);}
 finally{btn.disabled=false;}
}
async function respond(id,decision,btn){btn.disabled=true;const {error}=await client.from('kt_affinity_invites').update({status:decision}).eq('id',id);if(error){say(error.message,true);btn.disabled=false;return;}say(decision==='accepted'?'You joined the Affinity goal.':'Invitation declined.');await refresh();}
async function contribution(goalId,amount,btn){const n=Number(amount);if(!Number.isFinite(n)||n<=0){say('Enter an amount greater than zero.',true);return;}btn.disabled=true;const note=prompt('Optional note for this record:','')||'';const {error}=await client.from('kt_affinity_contributions').insert({goal_id:goalId,user_id:me,amount:n,note:note.trim()});if(error){say(error.message,true);btn.disabled=false;return;}say('Savings contribution recorded.');await refresh();}
async function withdrawal(goalId,amount,btn){const n=Number(amount);if(!Number.isFinite(n)||n<=0){say('Enter an amount greater than zero.',true);return;}btn.disabled=true;const note=prompt('Optional note for this withdrawal:','')||'';const {error}=await client.from('kt_affinity_contributions').insert({goal_id:goalId,user_id:me,amount:-n,note:note.trim()});if(error){say(error.message,true);btn.disabled=false;return;}say('Withdrawal recorded.');await refresh();}
async function refresh(){
 const [gr,ir]=await Promise.all([client.from('kt_affinity_goals').select('*').order('created_at',{ascending:false}),client.from('kt_affinity_invites').select('id,goal_id').eq('invitee_id',me).eq('status','pending').order('created_at',{ascending:false})]);
 if(gr.error||ir.error){say((gr.error||ir.error).message,true);return;}
 await showInvites(ir.data||[]);await showGoals(gr.data||[]);
}
async function showInvites(invites){
 const box=$('#kaInvites');if(!invites.length){box.className='kt-affinity-empty';box.textContent='No pending invitations.';return;}
 const {data:gs,error}=await client.from('kt_affinity_goals').select('id,goal_name,relationship_type,mode,target_amount').in('id',invites.map(x=>x.goal_id));
 if(error){box.textContent=error.message;return;}
 const map=new Map((gs||[]).map(x=>[x.id,x]));box.className='';
 box.innerHTML=invites.map(i=>{const g=map.get(i.goal_id);return g?`<article class="kt-affinity-goal"><strong>${esc(g.goal_name)}</strong><p class="kt-affinity-muted">${affinityIdentity(g.relationship_type)} · ${g.mode==='shared'?'Shared Account':'Separate Accounts'} · Target ${cash(g.target_amount)}</p><div class="kt-affinity-actions"><button class="kt-affinity-btn primary" data-ka-accept="${i.id}">Accept</button><button class="kt-affinity-btn" data-ka-decline="${i.id}">Decline</button></div></article>`:''}).join('');
 box.querySelectorAll('[data-ka-accept]').forEach(b=>b.addEventListener('click',()=>respond(b.dataset.kaAccept,'accepted',b)));
 box.querySelectorAll('[data-ka-decline]').forEach(b=>b.addEventListener('click',()=>respond(b.dataset.kaDecline,'declined',b)));
}
async function showGoals(goals){
 const box=$('#kaGoals');if(!goals.length){box.className='kt-affinity-empty';box.textContent='No Affinity goals yet. Create one and invite someone.';return;}
 const ids=goals.map(g=>g.id);
 const [mr,cr]=await Promise.all([client.from('kt_affinity_goal_members').select('goal_id,user_id,member_role').in('goal_id',ids),client.from('kt_affinity_contributions').select('goal_id,user_id,amount,created_at').in('goal_id',ids).order('created_at',{ascending:false})]);
 if(mr.error||cr.error){box.textContent=(mr.error||cr.error).message;return;}
 const memberIds=[...new Set((mr.data||[]).map(m=>m.user_id))];
 const {data:accounts}=await client.from('kt_accounts').select('user_id,username').in('user_id',memberIds);
 const names=new Map((accounts||[]).map(a=>[a.user_id,a.username]));
 box.className='';
 box.innerHTML=goals.map(g=>{
  const ms=(mr.data||[]).filter(m=>m.goal_id===g.id),cs=(cr.data||[]).filter(c=>c.goal_id===g.id);
  const totals=ms.map(m=>({id:m.user_id,name:m.user_id===me?myName+' (You)':(names.get(m.user_id)||'Member'),saved:cs.filter(c=>g.mode==='shared'||c.user_id===m.user_id).reduce((s,c)=>s+Number(c.amount),0)}));
  const combined=cs.reduce((s,c)=>s+Number(c.amount),0),target=Number(g.target_amount);
  const pct=Math.min(100,Math.round((g.mode==='shared'?Math.max(0,combined):Math.max(0,...totals.map(x=>x.saved)))/target*100));
  const cards=totals.map(t=>`<div class="kt-affinity-member"><strong>${esc(t.name)}</strong><span>${cash(g.mode==='shared'?combined:t.saved)} saved</span></div>`).join('');
  const myMembership=ms.some(m=>m.user_id===me);
  const controls=g.status==='active'&&myMembership?'<div class="kt-affinity-actions"><button class="kt-affinity-btn primary" data-ka-add="'+g.id+'">Add savings</button><button class="kt-affinity-btn" data-ka-withdraw="'+g.id+'">Withdraw</button></div>':'';
  const due=g.target_date?' · Due '+new Date(g.target_date+'T00:00:00').toLocaleDateString('en-PH'):'';
  return `<article class="kt-affinity-goal"><div class="kt-affinity-goal-head"><div><h3>${esc(g.goal_name)}</h3><p class="kt-affinity-muted">${affinityIdentity(g.relationship_type)} · ${g.mode==='shared'?'Shared Account':'Separate Accounts'}${due}</p></div><span class="kt-affinity-pill">${g.status.toUpperCase()}</span></div><div class="kt-affinity-member-row">${cards||'<span class="kt-affinity-muted">Waiting for invited member to accept.</span>'}</div><div class="kt-affinity-progress"><span style="width:${pct}%"></span></div><p class="kt-affinity-muted">${g.mode==='shared'?'Combined savings: '+cash(combined):'Separate savings balances · target per member: '+cash(target)}</p>${controls}</article>`;
 }).join('');
 box.querySelectorAll('[data-ka-add]').forEach(b=>b.addEventListener('click',()=>{const a=prompt('How much would you like to add? ('+currencyCode()+')');if(a!==null)contribution(b.dataset.kaAdd,a,b);}));
 box.querySelectorAll('[data-ka-withdraw]').forEach(b=>b.addEventListener('click',()=>{const a=prompt('How much would you like to withdraw? ('+currencyCode()+')');if(a!==null)withdrawal(b.dataset.kaWithdraw,a,b);}));
}
async function init(){
 shell();if(localStorage.getItem('kryntTrackAccessMode')==='guest')return;
 const {data,error}=await client.auth.getUser();if(error||!data.user){host.innerHTML='<div class="panel"><p>Please sign in to use Affinity Saving Goals.</p></div>';return;}
 me=data.user.id;const {data:a}=await client.from('kt_accounts').select('username').eq('user_id',me).maybeSingle();myName=a?.username||'You';await refresh();
}
window.addEventListener('kt-currency-changed',()=>{if(me)refresh().catch(e=>say(e.message||'Unable to refresh currency display.',true));});
init().catch(e=>{console.error('Affinity init error',e);say(e.message||'Unable to load Affinity goals.',true);});
})();