/* KRYNTTRACK — OTHER TRACKER
   Private personal logs stored locally on this device only. */
(() => {
  'use strict';
  if (document.getElementById('other-tracker')) return;
  const sidebar=document.querySelector('.sidebar-nav');
  const pages=document.querySelector('.page-container');
  if(!sidebar||!pages)return;

  const nav=document.createElement('button');
  nav.type='button';nav.className='nav-item';nav.dataset.page='other-tracker';
  nav.innerHTML='<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span>Other Tracker</span>';
  const suggestions=sidebar.querySelector('[data-page="suggestions"]');
  if(suggestions)suggestions.insertAdjacentElement('beforebegin',nav);else sidebar.appendChild(nav);

  const page=document.createElement('section');
  page.id='other-tracker';page.className='page-section';
  page.innerHTML=`
    <div class="section-heading"><div><h2>Other Tracker</h2><p>Keep track of personal routines and activities.</p></div></div>
    <div class="kt-ot-tabs" role="tablist" aria-label="Other trackers">
      <button class="kt-ot-tab active" type="button" data-kind="poop" role="tab" aria-selected="true"><span aria-hidden="true">🌿</span> Poop Tracker</button>
      <button class="kt-ot-tab" type="button" data-kind="intimacy" role="tab" aria-selected="false"><span aria-hidden="true">♡</span> Making Love Tracker</button>
      <button class="kt-ot-tab" type="button" data-kind="workout" role="tab" aria-selected="false"><span aria-hidden="true">⌁</span> Workout Tracker</button>
    </div>
    <div class="kt-ot-panel">
      <div class="kt-ot-heading"><div><h3 id="ktOtTitle">Poop Tracker</h3><p id="ktOtDescription">Notice patterns in frequency and comfort.</p></div><span class="kt-ot-private" title="Stored only on this device"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg> Private</span></div>
      <form id="ktOtForm" class="kt-ot-form">
        <label class="kt-ot-field"><span>Date</span><input id="ktOtDate" type="date" required></label>
        <label class="kt-ot-field"><span>Time</span><input id="ktOtTime" type="time" required></label>
        <div id="ktOtExtra" class="kt-ot-extra"></div>
        <label class="kt-ot-field kt-ot-full"><span>Notes <small>(optional)</small></span><textarea id="ktOtNotes" rows="2" maxlength="500" placeholder="Add a note…"></textarea></label>
        <div class="kt-ot-actions"><button class="kt-ot-save" type="submit">Save entry</button><span id="ktOtStatus" role="status" aria-live="polite"></span></div>
      </form>
      <div class="kt-ot-history-head"><h3>History</h3><span id="ktOtCount">0 entries</span></div>
      <div id="ktOtHistory" class="kt-ot-history"></div>
      <p class="kt-ot-footnote">Your entries are saved in this browser on this device. They are not synced to your KryntTrack account or Supabase.</p>
    </div>`;
  pages.appendChild(page);

  const $=id=>document.getElementById(id);
  const definitions={
    poop:{title:'Poop Tracker',description:'Notice patterns in frequency and comfort.',extra:`<label class="kt-ot-field"><span>Consistency</span><select id="ktOtConsistency"><option value="">Choose (optional)</option><option>Hard / lumpy</option><option>Firm / formed</option><option>Soft / smooth</option><option>Mushy</option><option>Watery</option></select></label><label class="kt-ot-field"><span>Comfort</span><select id="ktOtComfort"><option value="">Choose (optional)</option><option>Comfortable</option><option>Strained</option><option>Urgent</option><option>Discomfort</option></select></label>`},
    intimacy:{title:'Making Love Tracker',description:'A discreet, private log of intimate activity.',extra:`<label class="kt-ot-field"><span>Entry</span><select id="ktOtActivity"><option>Intimate activity</option><option>Date night</option><option>Affection / intimacy</option></select></label><label class="kt-ot-field"><span>Protection</span><select id="ktOtProtection"><option value="">Prefer not to say</option><option>Used</option><option>Not used</option><option>Not applicable</option></select></label>`},
    workout:{title:'Workout Tracker',description:'Record your training and build consistency.',extra:`<label class="kt-ot-field"><span>Workout</span><input id="ktOtExercise" maxlength="80" placeholder="e.g. Walking, strength training" required></label><label class="kt-ot-field"><span>Duration (minutes)</span><input id="ktOtDuration" type="number" min="1" max="1440" placeholder="30" required></label><label class="kt-ot-field"><span>Intensity</span><select id="ktOtIntensity"><option value="">Choose (optional)</option><option>Light</option><option>Moderate</option><option>Vigorous</option></select></label>`}
  };
  const keys={poop:'kryntTrackOtherTrackerPoop',intimacy:'kryntTrackOtherTrackerIntimacy',workout:'kryntTrackOtherTrackerWorkout'};
  let kind='poop';
  const read=()=>{try{const v=JSON.parse(localStorage.getItem(keys[kind])||'[]');return Array.isArray(v)?v:[]}catch{return []}};
  const write=rows=>localStorage.setItem(keys[kind],JSON.stringify(rows));
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateNow=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
  $('ktOtDate').value=dateNow();$('ktOtTime').value=new Date().toTimeString().slice(0,5);

  function render(){
    const def=definitions[kind];
    $('ktOtTitle').textContent=def.title;$('ktOtDescription').textContent=def.description;
    $('ktOtExtra').innerHTML=def.extra;
    const rows=read().sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
    $('ktOtCount').textContent=rows.length+' '+(rows.length===1?'entry':'entries');
    $('ktOtHistory').innerHTML=rows.length?rows.map(row=>{
      const details=Object.entries(row.details||{}).filter(([,v])=>v).map(([k,v])=>'<span>'+escape(k)+': '+escape(v)+'</span>').join('');
      return '<article class="kt-ot-entry"><div class="kt-ot-entry-main"><strong>'+escape(row.date)+'</strong><time>'+escape(row.time)+'</time></div><div class="kt-ot-entry-details">'+details+'</div>'+(row.notes?'<p>'+escape(row.notes)+'</p>':'')+'<button type="button" class="kt-ot-delete" data-delete="'+escape(row.id)+'" aria-label="Delete entry" title="Delete entry"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg></button></article>';
    }).join(''):'<div class="kt-ot-empty"><span>✦</span><strong>No entries yet</strong><p>Your saved entries will appear here.</p></div>';
  }
  function open(){
    sessionStorage.setItem('kryntTrackCurrentPage','other-tracker');
    document.querySelectorAll('.page-section').forEach(s=>s.classList.toggle('active',s===page));
    document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n===nav));
    const title=document.getElementById('pageTitle');if(title)title.textContent='Other Tracker';
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebarBackdrop')?.classList.remove('visible');
    window.scrollTo({top:0,behavior:'smooth'});render();
  }
  nav.addEventListener('click',open);
  page.querySelectorAll('.kt-ot-tab').forEach(tab=>tab.addEventListener('click',()=>{
    kind=tab.dataset.kind;
    page.querySelectorAll('.kt-ot-tab').forEach(t=>{const active=t===tab;t.classList.toggle('active',active);t.setAttribute('aria-selected',String(active));});
    $('ktOtForm').reset();$('ktOtDate').value=dateNow();$('ktOtTime').value=new Date().toTimeString().slice(0,5);$('ktOtStatus').textContent='';render();
  }));
  $('ktOtForm').addEventListener('submit',e=>{
    e.preventDefault();
    const date=$('ktOtDate').value,time=$('ktOtTime').value;
    if(!date||!time)return;
    const details={};
    const add=(id,label)=>{const el=$(id);if(el?.value)details[label]=el.value;};
    if(kind==='poop'){add('ktOtConsistency','Consistency');add('ktOtComfort','Comfort');}
    if(kind==='intimacy'){add('ktOtActivity','Activity');add('ktOtProtection','Protection');}
    if(kind==='workout'){add('ktOtExercise','Workout');add('ktOtDuration','Duration (min)');add('ktOtIntensity','Intensity');}
    const rows=read();rows.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),date,time,details,notes:$('ktOtNotes').value.trim()});
    try{write(rows);$('ktOtForm').reset();$('ktOtDate').value=dateNow();$('ktOtTime').value=new Date().toTimeString().slice(0,5);$('ktOtStatus').textContent='Entry saved.';render();}
    catch{$('ktOtStatus').textContent='Could not save. Device storage may be full.';}
  });
  $('ktOtHistory').addEventListener('click',e=>{
    const b=e.target.closest('[data-delete]');if(!b)return;
    if(!confirm('Delete this entry?'))return;
    write(read().filter(row=>row.id!==b.dataset.delete));render();
  });
  render();
})();