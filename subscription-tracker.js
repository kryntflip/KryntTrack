/* KRYNTTRACK SUBSCRIPTION TRACKER — local device storage */
(() => {
'use strict';
const currentUsername=()=>sessionStorage.getItem('kryntTrackUsername')||'Guest';
const key=()=> 'kryntTrackSubscriptions_'+currentUsername();
const $=id=>document.getElementById(id);
const money=n=>window.ktFormatMoney?window.ktFormatMoney(n):'₱'+Number(n||0).toFixed(2);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d;};
function read(){try{const v=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}}
function save(rows){localStorage.setItem(key(),JSON.stringify(rows));}
function days(date){return Math.ceil((new Date(date+'T00:00:00')-today())/86400000);}
function render(){
 const rows=read(),list=$('ktSubscriptionList');if(!list)return;
 const active=rows.filter(x=>x.status!=='cancelled');
 const monthly=active.reduce((s,x)=>s+Number(x.cost||0)*(x.cycle==='yearly'?1/12:x.cycle==='weekly'?52/12:1),0);
 $('ktSubMonthlyTotal').textContent=money(monthly);$('ktSubActiveCount').textContent=String(active.length);
 $('ktSubUpcomingCount').textContent=String(active.filter(x=>days(x.nextDate)<=7&&days(x.nextDate)>=0).length);
 if(!rows.length){list.innerHTML='<p style="color:var(--muted)">No subscriptions yet. Add your first subscription above.</p>';return;}
 rows.sort((a,b)=>a.nextDate.localeCompare(b.nextDate));
 list.innerHTML=rows.map(x=>{const left=days(x.nextDate),cancel=x.status==='cancelled',label=cancel?'Cancelled':left<0?'Overdue':left===0?'Due today':left+' day'+(left===1?'':'s')+' left';return '<article class="kt-sub-card" style="border:1px solid var(--border);border-radius:12px;padding:14px"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div style="width:38px;height:38px;display:grid;place-items:center;border-radius:10px;background:rgba(168,85,247,.14);font-size:20px">↻</div><div style="flex:1;min-width:120px"><strong>'+esc(x.name)+'</strong><small style="display:block;color:var(--muted);margin-top:4px">'+esc(x.cycle)+' · Next payment / expiry '+new Date(x.nextDate+'T00:00:00').toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric'})+'</small>'+(x.notes?'<small style="display:block;color:var(--muted);margin-top:3px">'+esc(x.notes)+'</small>':'')+'</div><div style="text-align:right"><strong>'+money(x.cost)+'</strong><small style="display:block;color:'+(left<=7&&!cancel?'#fbbf24':'var(--muted)')+'">'+label+'</small></div></div><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:12px">'+(cancel?'':'<button type="button" class="secondary-button" data-sub-paid="'+esc(x.id)+'">Renewed / Paid</button><button type="button" class="secondary-button" data-sub-cancel="'+esc(x.id)+'">Cancel</button>')+'<button type="button" class="danger-button" data-sub-delete="'+esc(x.id)+'">Delete</button></div></article>';}).join('');
}
$('ktSubscriptionForm')?.addEventListener('submit',e=>{e.preventDefault();const name=$('ktSubName').value.trim(),cost=Number($('ktSubCost').value),date=$('ktSubDate').value,cycle=$('ktSubCycle').value;if(!name||!Number.isFinite(cost)||cost<0||!date)return;const rows=read();rows.unshift({id:crypto.randomUUID(),name,cost,cycle,nextDate:date,notes:$('ktSubNotes').value.trim(),status:'active',createdAt:new Date().toISOString()});save(rows);e.currentTarget.reset();$('ktSubDate').value=new Date().toISOString().slice(0,10);render();$('ktSubStatus').textContent=localStorage.getItem('kryntTrackAccessMode')==='guest'?'Subscription saved on this device.':'Subscription saved to your KryntTrack account.';});
$('ktSubscriptionList')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const rows=read(),id=b.dataset.subPaid||b.dataset.subCancel||b.dataset.subDelete,item=rows.find(x=>x.id===id);if(!item)return;if(b.dataset.subDelete){if(!confirm('Delete '+item.name+'?'))return;save(rows.filter(x=>x.id!==id));}else if(b.dataset.subCancel){if(!confirm('Mark '+item.name+' as cancelled?'))return;item.status='cancelled';save(rows);}else{const d=new Date(item.nextDate+'T00:00:00');if(item.cycle==='yearly')d.setFullYear(d.getFullYear()+1);else if(item.cycle==='weekly')d.setDate(d.getDate()+7);else d.setMonth(d.getMonth()+1);item.nextDate=d.toISOString().slice(0,10);save(rows);$('ktSubStatus').textContent=item.name+' renewal date updated.';}render();});
const dateInput=$('ktSubDate');if(dateInput&&!dateInput.value)dateInput.value=new Date().toISOString().slice(0,10);render();
window.addEventListener('krynttrack:cloud-data-loaded',()=>{render();const note=$('ktSubscriptionStorageNote');if(note)note.textContent=localStorage.getItem('kryntTrackAccessMode')==='guest'?'Saved on this device':'Synced with your KryntTrack account';});
const storageNote=$('ktSubscriptionStorageNote');if(storageNote)storageNote.textContent=localStorage.getItem('kryntTrackAccessMode')==='guest'?'Saved on this device':'Synced with your KryntTrack account';
})();