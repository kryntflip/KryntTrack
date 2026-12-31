/* KryntTrack feature pack: all-account overview, suggestions, profile editing, rewards and logout. */
(() => {
  'use strict';
  const client = window.KryntAuth?.client;
  const $ = id => document.getElementById(id);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const style = document.createElement('style');
  style.textContent = `
    .kt-feature-panel{margin:0 0 20px;padding:18px;background:rgba(19,14,28,.94);border:1px solid rgba(168,85,247,.2);border-radius:13px}
    .kt-feature-panel h3{margin:0 0 8px}.kt-feature-muted{color:#a99bb6;font-size:12px}
    .kt-all-filter{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}
    .kt-all-filter button,.kt-feature-button{border:1px solid rgba(168,85,247,.3);border-radius:8px;padding:8px 12px;color:#e9d5ff;background:rgba(168,85,247,.1);font-weight:650}
    .kt-all-filter button.active,.kt-feature-button.primary{background:linear-gradient(110deg,#7e22ce,#a855f7);color:white}
    .kt-all-grid{display:grid;grid-template-columns:1fr;gap:9px}
    .kt-all-card{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid rgba(168,85,247,.2);border-radius:11px;background:linear-gradient(110deg,rgba(35,23,49,.98),rgba(16,11,24,.98));min-width:0;min-height:76px;transition:border-color .18s,transform .18s}
    .kt-all-card:active{transform:scale(.99)}.kt-all-card-main{display:flex;align-items:center;gap:11px;flex:1;min-width:0}.kt-all-card-copy{min-width:0}.kt-all-card strong{display:block;overflow-wrap:anywhere;font-size:13px}.kt-all-card-logo{width:38px;height:38px;object-fit:contain;flex:0 0 38px}.kt-all-card-balance{font-size:14px;font-weight:800;text-align:right;white-space:nowrap}.kt-all-card .kt-type-pill{display:inline-block;margin:0 0 4px;padding:3px 8px;border-radius:20px;background:rgba(168,85,247,.18);color:#d8b4fe;font-size:10px}
    .kt-suggestion{padding:13px;border:1px solid rgba(168,85,247,.2);border-radius:10px}.kt-suggestion p{white-space:pre-wrap;overflow-wrap:anywhere}
    .kt-suggestion-actions{display:flex;gap:8px;flex-wrap:wrap}
    .kt-feature-panel input,.kt-feature-panel textarea{box-sizing:border-box;width:100%;padding:11px;border-radius:8px;border:1px solid #49345a;background:#0b0811;color:#fff}
    .kt-feature-panel textarea{min-height:110px;resize:vertical}
    #ktLogoutButton{margin-top:6px;color:#fb7185!important}
    @media(max-width:420px){.kt-all-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  // Cache sidebar containers once; keep them in the outer scope for later feature setup.
  const navBottom = document.querySelector('.sidebar-bottom');

  // Sidebar logout is intentionally placed immediately after Settings.
  const settingsNav = document.querySelector('.sidebar-bottom [data-page="settings"]');
  if (settingsNav && !document.getElementById('ktLogoutButton')) {
    const logout = document.createElement('button');
    logout.id='ktLogoutButton'; logout.type='button'; logout.className='nav-item';
    logout.innerHTML='<span class="nav-icon">↪</span><span>Log Out</span>';
    logout.addEventListener('click', async () => {
      if (!confirm('Log out of KryntTrack?')) return;
      try {
        if (localStorage.getItem('kryntTrackAccessMode') === 'guest') {
          localStorage.removeItem('kryntTrackAccessMode');
          sessionStorage.removeItem('kryntTrackUsername');
        } else if (client) {
          const {error}=await client.auth.signOut();
          if(error) throw error;
        }
        location.href='index.html';
      } catch(e) { alert(e.message || 'Unable to log out. Please try again.'); }
    });
    settingsNav.insertAdjacentElement('afterend',logout);
  }

  // Unified overview with type filters. Original Wallets/Savings pages remain intact.
  const overview=$('overview');
  if(overview && ! $('ktOverviewAllAccounts')) {
    const panel=document.createElement('section'); panel.id='ktOverviewAllAccounts'; panel.className='kt-feature-panel';
    panel.innerHTML='<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><div><h3>All Accounts</h3><p class="kt-feature-muted">Every account in one view, including its account type.</p></div><strong id="ktAllAccountsCount"></strong></div><div class="kt-all-filter" id="ktAllAccountFilters"></div><div class="kt-all-grid" id="ktAllAccountGrid"></div>';
    const anchor=overview.querySelector('.stats-grid'); anchor?.insertAdjacentElement('afterend',panel);
    const savings=new Set('afsplai atome aub bankcom banko bdo bankofmakati bpi cbs cebuana chinabank cimb citysavings cooperativebank ctbc dbp diskartech eastwest farmbank gotyme hsbc komo landbank maribank maya maybank metrobank netbank ofbank ownbank pagibig palawan pbb pbcom pnb psbank rcbc ruralbank salmon securitybank singlife tonik unionbank uniondigital unobank'.split(' '));
    let filter='All';
    const filters=$('ktAllAccountFilters'),grid=$('ktAllAccountGrid');
    const types=['All','Wallet','Savings','Credit','Loans','Investments'];
    types.forEach(type=>{const b=document.createElement('button');b.type='button';b.textContent=type;b.className=type==='All'?'active':'';b.addEventListener('click',()=>{filter=type;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));renderAll();});filters.appendChild(b);});
    function readAccounts(){
      const user=sessionStorage.getItem('kryntTrackUsername')||'Guest';
      const uid=window.KryntAuthUserId||'';
      const key=uid?'kryntTrackAccounts_UID_'+uid:'kryntTrackAccounts_'+user;
      try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}
    }
    function kind(a){return a.category||a.accountCategory||(savings.has(String(a.type||'').toLowerCase())?'Savings':'Wallet');}
    function renderAll(){
      if(!grid)return; const all=readAccounts(); const shown=all.filter(a=>filter==='All'||kind(a).toLowerCase()===filter.toLowerCase());
      $('ktAllAccountsCount').textContent=shown.length+' account'+(shown.length===1?'':'s');
      grid.replaceChildren();
      if(!shown.length){grid.innerHTML='<p class="kt-feature-muted">No accounts in this category yet.</p>';return;}
      shown.forEach(a=>{
        const card=document.createElement('button');card.type='button';card.className='kt-all-card';card.style.textAlign='left';card.style.color='inherit';
        const name=a.nickname||String(a.type||'Account').replace(/\b\w/g,c=>c.toUpperCase());
        const original=Array.from(document.querySelectorAll('.kt-account-card')).find(x=>x.dataset.accountId===String(a.id));
        const existingLogo=original?.querySelector('img');
        const logo=document.createElement('img');
        logo.className='kt-all-card-logo';logo.alt=name+' logo';logo.loading='eager';
        const domainByType={cash:'',shopeepay:'shopee.ph',lazada:'lazada.com.ph',tiktok:'tiktok.com',gcash:'gcash.com',gotyme:'gotyme.com.ph',maya:'maya.ph',palawan:'palawanpay.com',paypal:'paypal.com',maribank:'maribank.ph',autosweep:'autosweeprfid.com',beep:'beep.com.ph',grabpay:'grab.com',hellomoney:'aub.com.ph',hellopagibig:'pagibigfund.gov.ph',joyridepay:'joyride.com.ph',marcopay:'marcopay.com',mcash:'mlhuillier.com',pandapay:'foodpanda.ph',payoneer:'payoneer.com',peddlr:'peddlr.io',raketph:'raket.ph',shopback:'shopback.ph',starbucks:'starbucks.com.ph',tripko:'tripko.com.ph',vybe:'bpi.com.ph',afsplai:'afpslai.com',atome:'atome.ph',aub:'aub.com.ph',bankcom:'bankcom.com.ph',banko:'banko.com.ph',bdo:'bdo.com.ph',bankofmakati:'bankofmakati.com.ph',bpi:'bpi.com.ph',cbs:'cbs.com.ph',cebuana:'cebuanalhuillier.com',chinabank:'chinabank.ph',cimb:'cimbbank.com.ph',citysavings:'citysavings.com.ph',cooperativebank:'coopbank.com.ph',ctbc:'ctbcbank.com.ph',dbp:'dbp.ph',diskartech:'diskartech.ph',eastwest:'eastwestbanker.com',farmbank:'farmbank.com.ph',hsbc:'hsbc.com.ph',komo:'komo.ph',landbank:'landbank.com',maybank:'maybank.com.ph',metrobank:'metrobank.com.ph',netbank:'netbank.ph',ofbank:'ofbank.com.ph',ownbank:'ownbank.com.ph',pagibig:'pagibigfund.gov.ph',pbb:'pbb.com.ph',pbcom:'pbcom.com.ph',pnb:'pnb.com.ph',psbank:'psbank.com.ph',rcbc:'rcbc.com',ruralbank:'bsp.gov.ph',salmon:'salmon.ph',securitybank:'securitybank.com',singlife:'singlife.com',tonik:'tonikbank.com',unionbank:'unionbankph.com',uniondigital:'uniondigitalbank.io',unobank:'unobank.asia',wise:'wise.com'};
        const type=String(a.type||'').toLowerCase();
        if(existingLogo?.src)logo.src=existingLogo.src;
        else if(type==='cash')logo.src='assets/logos/cash.svg';
        else if(domainByType[type])logo.src='https://www.google.com/s2/favicons?domain='+domainByType[type]+'&sz=128';
        else logo.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#7e22ce"/><text x="24" y="31" text-anchor="middle" font-size="22" font-family="sans-serif" fill="white">'+String(name).charAt(0).toUpperCase()+'</text></svg>');
        logo.onerror=()=>{logo.onerror=null;logo.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#7e22ce"/><text x="24" y="31" text-anchor="middle" font-size="22" font-family="sans-serif" fill="white">'+String(name).charAt(0).toUpperCase()+'</text></svg>');};
        card.innerHTML='<div class="kt-all-card-main"><div class="kt-all-card-copy"><span class="kt-type-pill">'+safe(kind(a))+'</span><strong>'+safe(name)+'</strong><small class="kt-feature-muted">Open account</small></div></div><div class="kt-all-card-balance">'+(window.ktFormatMoney?window.ktFormatMoney(a.balance):Number(a.balance||0).toFixed(2))+'</div>';
        const main=card.querySelector('.kt-all-card-main');main.insertBefore(logo,main.firstChild);
        card.addEventListener('click',()=>{
          document.querySelector('[data-page="accounts"]')?.click();
          const target=Array.from(document.querySelectorAll('.kt-account-card')).find(x=>x.dataset.accountId===String(a.id));
          target?.click();
        }); grid.appendChild(card);
      });
    }
    renderAll();
    document.addEventListener('krynttrack:accounts-updated',renderAll);
    window.addEventListener('kt-currency-changed',renderAll);
  }

  // Suggestions: public reading, authenticated ownership, or private guest edit token.
  if(navBottom && !$('ktSuggestionsNav')){
    const b=document.createElement('button');b.id='ktSuggestionsNav';b.type='button';b.className='nav-item';b.dataset.page='suggestions';
    b.innerHTML='<span class="nav-icon">✎</span><span>Suggestions</span>';
    const settingsNav=navBottom.querySelector('[data-page="settings"]');if(settingsNav)settingsNav.insertAdjacentElement('beforebegin',b);else navBottom.appendChild(b);
    const section=document.createElement('section');section.className='page-section';section.id='suggestions';
    section.innerHTML='<div class="section-heading"><h2>Suggestions</h2></div><div class="kt-feature-panel"><h3>Share an idea</h3><p class="kt-feature-muted">Guests and registered users can suggest improvements. Please do not include private information.</p><p class="kt-feature-muted" id="ktSuggestionPostingAs"></p><form id="ktSuggestionForm" style="display:grid;gap:10px"><textarea id="ktSuggestionText" minlength="5" maxlength="2000" required placeholder="Write your suggestion..."></textarea><button class="kt-feature-button primary" type="submit">Submit Suggestion</button><p id="ktSuggestionStatus" class="kt-feature-muted" role="status"></p></form></div><div class="kt-feature-panel"><h3>Community Suggestions</h3><div id="ktSuggestionList" style="display:grid;gap:10px">Loading suggestions…</div></div>';
    const settingsSection=$('settings');if(settingsSection)settingsSection.insertAdjacentElement('beforebegin',section);else document.querySelector('.page-container')?.appendChild(section);
    const guestTokenKey='ktGuestEditToken';
    function guestToken(){let t=localStorage.getItem(guestTokenKey);if(!t){const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);t=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(guestTokenKey,t);}return t;}
    const isGuest=localStorage.getItem('kryntTrackAccessMode')==='guest';
    const suggestionUsername=()=>{const stored=(sessionStorage.getItem('kryntTrackUsername')||'').trim();return stored||'Guest';};
    $('ktSuggestionPostingAs').textContent='Posting as: '+suggestionUsername();
    async function loadSuggestions(){
      const list=$('ktSuggestionList');if(!client){list.textContent='Suggestions are temporarily unavailable.';return;}
      const {data,error}=await client.from('kt_suggestions').select('id,user_id,username,content,created_at,updated_at').order('created_at',{ascending:false}).limit(100);
      if(error){list.textContent=error.message;return;}
      if(!data?.length){list.textContent='No suggestions yet. Be the first to share an idea.';return;}
      const {data:sess}=await client.auth.getSession();const uid=sess?.session?.user?.id;
      const ownedGuest = (!uid && isGuest) ? await client.rpc('kt_guest_owned_suggestion_ids',{p_edit_token:guestToken()}) : {data:[]};
      const guestOwnedIds = new Set((ownedGuest.data||[]).map(String));
      list.replaceChildren();
      data.forEach(row=>{
        const own=(uid && row.user_id===uid)||(!uid&&isGuest&&guestOwnedIds.has(String(row.id)));
        const article=document.createElement('article');article.className='kt-suggestion';
        const title=document.createElement('strong');title.textContent=row.username||'KryntTrack User';
        const body=document.createElement('p');body.textContent=row.content;
        const date=document.createElement('small');date.className='kt-feature-muted';date.textContent=new Date(row.created_at).toLocaleString('en-PH');
        article.append(title,body,date);
        if(own){
          const actions=document.createElement('div');actions.className='kt-suggestion-actions';
          const edit=document.createElement('button');edit.type='button';edit.className='kt-feature-button';edit.textContent='Edit';
          const del=document.createElement('button');del.type='button';del.className='kt-feature-button';del.textContent='Delete';
          edit.onclick=async()=>{const next=prompt('Edit your suggestion:',row.content);if(next===null)return;if(next.trim().length<5||next.trim().length>2000){alert('Suggestion must be 5 to 2,000 characters.');return;}let result;if(isGuest&&!uid)result=await client.rpc('kt_manage_guest_suggestion',{p_id:row.id,p_edit_token:guestToken(),p_content:next,p_delete:false});else result=await client.from('kt_suggestions').update({content:next.trim()}).eq('id',row.id);if(result.error)alert(result.error.message);else loadSuggestions();};
          del.onclick=async()=>{if(!confirm('Delete your suggestion?'))return;let result;if(isGuest&&!uid)result=await client.rpc('kt_manage_guest_suggestion',{p_id:row.id,p_edit_token:guestToken(),p_content:'',p_delete:true});else result=await client.from('kt_suggestions').delete().eq('id',row.id);if(result.error)alert(result.error.message);else loadSuggestions();};
          actions.append(edit,del);article.appendChild(actions);
        }
        list.appendChild(article);
      });
    }
    $('ktSuggestionForm').addEventListener('submit',async e=>{
      e.preventDefault();const status=$('ktSuggestionStatus');const text=$('ktSuggestionText').value.trim();const name=suggestionUsername();
      if(text.length<5||text.length>2000){status.textContent='Suggestion must be 5 to 2,000 characters.';return;}
      status.textContent='Submitting…';
      try{
        const {data:sess}=await client.auth.getSession();const uid=sess?.session?.user?.id;
        let result;
        if(uid)result=await client.from('kt_suggestions').insert({user_id:uid,username:name,content:text});
        else result=await client.rpc('kt_submit_guest_suggestion',{p_username:name,p_content:text,p_edit_token:guestToken()});
        if(result.error)throw result.error;
        $('ktSuggestionText').value='';status.textContent='Your suggestion has been submitted.';loadSuggestions();
      }catch(err){status.textContent=err.message||'Could not submit suggestion.';}
    });
    b.addEventListener('click',()=>{document.querySelectorAll('.page-section').forEach(x=>x.classList.toggle('active',x.id==='suggestions'));document.querySelectorAll('.nav-item[data-page]').forEach(x=>x.classList.toggle('active',x===b));if($('pageTitle'))$('pageTitle').textContent='Suggestions';document.getElementById('sidebar')?.classList.remove('open');document.getElementById('sidebarBackdrop')?.classList.remove('visible');loadSuggestions();});loadSuggestions();
  }


  // Built-in calculator (safe parser; no eval or dynamic code execution).
  const calcNav=document.createElement('button');
  calcNav.type='button';calcNav.id='ktCalculatorNav';calcNav.className='nav-item';calcNav.dataset.page='calculator';
  calcNav.innerHTML='<span class="nav-icon">⌗</span><span>Calculator</span>';
  navBottom?.querySelector('[data-page="suggestions"]')?.insertAdjacentElement('afterend',calcNav);
  calcNav.addEventListener('click',()=>{document.querySelectorAll('.page-section').forEach(x=>x.classList.toggle('active',x.id==='calculator'));document.querySelectorAll('.nav-item[data-page]').forEach(x=>x.classList.toggle('active',x===calcNav));if($('pageTitle'))$('pageTitle').textContent='Calculator';document.getElementById('sidebar')?.classList.remove('open');document.getElementById('sidebarBackdrop')?.classList.remove('visible');});
  const calcSection=document.createElement('section');calcSection.className='page-section';calcSection.id='calculator';
  calcSection.innerHTML='<div class="section-heading"><h2>Calculator</h2></div><div class="kt-feature-panel" style="max-width:420px"><input id="ktCalcDisplay" aria-label="Calculator display" inputmode="decimal" placeholder="0" style="font-size:25px;text-align:right;margin-bottom:12px"><div id="ktCalcKeys" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div><p id="ktCalcStatus" class="kt-feature-muted" role="status"></p></div>';
  const calcAnchor=$('settings');if(calcAnchor)calcAnchor.insertAdjacentElement('beforebegin',calcSection);else document.querySelector('.page-container')?.appendChild(calcSection);
  const display=$('ktCalcDisplay'),keys=$('ktCalcKeys');
  [['C','clear'],['⌫','back'],['÷','/'],['×','*'],['7','7'],['8','8'],['9','9'],['−','-'],['4','4'],['5','5'],['6','6'],['+','+'],['1','1'],['2','2'],['3','3'],['=','equals'],['0','0'],['.','.'],['(', '('],[')',' )']].forEach(([label,value])=>{
    const key=document.createElement('button');key.type='button';key.className='kt-feature-button';key.textContent=label;
    key.addEventListener('click',()=>{
      if(value==='clear'){display.value='';$('ktCalcStatus').textContent='';return;}
      if(value==='back'){display.value=display.value.slice(0,-1);return;}
      if(value==='equals'){try{display.value=String(parseCalc(display.value));$('ktCalcStatus').textContent='';}catch(err){$('ktCalcStatus').textContent=err.message;}return;}
      display.value+=value.trim();
    });keys.appendChild(key);
  });
  function parseCalc(source){
    const input=String(source).replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
    if(!input.trim()||!/^[0-9+*/().\s-]+$/.test(input))throw new Error('Enter a valid arithmetic expression.');
    let i=0;
    function space(){while(/\s/.test(input[i]||''))i++;}
    function factor(){space();if(input[i]==='+'){i++;return factor();}if(input[i]==='-'){i++;return -factor();}if(input[i]==='('){i++;const v=expr();space();if(input[i++]!==')')throw new Error('Missing closing parenthesis.');return v;}const m=input.slice(i).match(/^(?:\d+\.?\d*|\.\d+)/);if(!m)throw new Error('Check the expression.');i+=m[0].length;return Number(m[0]);}
    function term(){let v=factor();while(true){space();const op=input[i];if(op!=='*'&&op!=='/')break;i++;const n=factor();if(op==='/'&&n===0)throw new Error('Cannot divide by zero.');v=op==='*'?v*n:v/n;}return v;}
    function expr(){let v=term();while(true){space();const op=input[i];if(op!=='+'&&op!=='-')break;i++;const n=term();v=op==='+'?v+n:v-n;}return v;}
    const result=expr();space();if(i!==input.length||!Number.isFinite(result))throw new Error('Invalid calculation.');return Number(result.toFixed(10));
  }
  display?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();keys.querySelector('button:nth-child(16)')?.click();}});

  // Daily reward is collapsed by default; users open it from a compact Overview button.
  const overviewHost=$('overview');
  if(overviewHost&&!$('ktDailyRewards')){
    const rewardToggle=document.createElement('button');
    rewardToggle.id='ktDailyRewardToggle';rewardToggle.type='button';rewardToggle.className='kt-feature-button primary';
    rewardToggle.setAttribute('aria-expanded','false');rewardToggle.setAttribute('aria-controls','ktDailyRewards');
    rewardToggle.textContent='🎁 Daily Reward · 7 Days';
    rewardToggle.setAttribute('aria-label','Open daily login rewards');
    rewardToggle.style.cssText='display:flex;align-items:center;gap:8px;margin:0 0 14px;padding:11px 15px;cursor:pointer';
    const panel=document.createElement('section');
    panel.id='ktDailyRewards';panel.className='kt-feature-panel';panel.hidden=true;
    panel.innerHTML='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h3>7-Day Login Rewards</h3><p class="kt-feature-muted">Your login reward details.</p></div><strong id="ktRewardStatus" class="kt-feature-muted">Checking reward…</strong></div><div id="ktRewardDays" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px;margin-top:14px"></div><p id="ktRewardMessage" class="kt-feature-muted" style="margin:12px 0 0">Day 1: +1 account slot. Days 2–7: Not assigned.</p>';
    rewardToggle.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;rewardToggle.setAttribute('aria-expanded',String(open));rewardToggle.textContent=open?'🎁 Hide Daily Reward':'🎁 Daily Reward · 7 Days';});
    const stats=overviewHost.querySelector('.stats-grid');
    if(stats){stats.insertAdjacentElement('beforebegin',rewardToggle);rewardToggle.insertAdjacentElement('afterend',panel);}else{overviewHost.prepend(panel);overviewHost.prepend(rewardToggle);}
    const days=$('ktRewardDays');
    for(let day=1;day<=7;day++){
      const item=document.createElement('div');
      item.style.cssText='padding:10px 4px;text-align:center;border:1px solid rgba(168,85,247,.25);border-radius:9px;background:rgba(168,85,247,.08);min-width:0';
      item.innerHTML='<strong style="display:block;font-size:12px">Day '+day+'</strong><span style="display:block;font-size:10px;color:#b9a9c8;margin-top:5px">'+(day===1?'+1 Slot':'Not assigned')+'</span>';
      if(day===1)item.style.borderColor='rgba(168,85,247,.7)';
      days.appendChild(item);
    }
    const status=$('ktRewardStatus'),message=$('ktRewardMessage');
    const userId = window.KryntAuthUserId || null;
    const cacheKey = userId ? 'ktDailyRewardCache:' + userId : '';
    let cachedEntitlement = null;
    if(cacheKey){
      try{cachedEntitlement=JSON.parse(localStorage.getItem(cacheKey)||'null');}catch(_){}
    }
    const paintReward = ent => {
      if(!ent?.day1_claimed_at)return false;
      status.textContent='Day 1 claimed';
      message.textContent='You received your one-time Day 1 reward. Your account limit is now 4 slots. Days 2–7: Not assigned.';
      days.firstElementChild.style.background='rgba(34,197,94,.12)';
      days.firstElementChild.querySelector('span').textContent='Claimed ✓';
      return true;
    };
    if(localStorage.getItem('kryntTrackAccessMode')==='guest'||!client){
      status.textContent='Registered login required';
      message.textContent='Day 1 reward: +1 account slot for registered accounts. Days 2–7 are not assigned.';
    }else{
      const cachedClaimed=paintReward(cachedEntitlement);
      if(!cachedClaimed)status.textContent='Checking reward…';
      (async()=>{
        try{
          const resolvedUserId=userId || (await client.auth.getSession()).data?.session?.user?.id;
          if(!resolvedUserId){status.textContent='Log in to claim';return;}
          const {data:ent,error}=await client.from('kt_account_entitlements').select('base_slots,bonus_slots,day1_claimed_at').eq('user_id',resolvedUserId).maybeSingle();
          if(error)throw error;
          let finalEnt=ent;
          if(!finalEnt?.day1_claimed_at){
            const result=await client.rpc('kt_claim_day1_account_slot');
            if(result.error)throw result.error;
            const claimed=Array.isArray(result.data)?result.data[0]:result.data;
            if(claimed?.claimed){
              finalEnt={...(finalEnt||{}),day1_claimed_at:new Date().toISOString(),base_slots:3,bonus_slots:1};
              window.dispatchEvent(new CustomEvent('krynttrack:account-slots-updated'));
            }
          }
          try{localStorage.setItem('ktDailyRewardCache:'+resolvedUserId,JSON.stringify(finalEnt||{}));}catch(_){}
          if(!paintReward(finalEnt)){
            status.textContent='Reward pending';
            message.textContent='Day 1: +1 account slot. Days 2–7: Not assigned.';
          }
        }catch(error){
          if(!cachedClaimed)status.textContent='Could not load rewards';
          message.textContent=error.message||'Please refresh and try again.';
          console.error('Daily rewards:',error);
        }
      })();
    }
  }

  // Permanent account deletion is handled by the authenticated KryntTrack Cloud Edge Function.
  const deleteAccountButton=$('deleteWebsiteAccountButton');
  if(deleteAccountButton){
    deleteAccountButton.addEventListener('click',async()=>{
      if(localStorage.getItem('kryntTrackAccessMode')==='guest'){alert('Guest Mode does not have a registered website account to delete.');return;}
      if(!client){alert('The secure account service is unavailable. Please try again later.');return;}
      if(!confirm('Permanently delete your KryntTrack website account and all personal data stored in KryntTrack Cloud? This cannot be undone.'))return;
      const password=prompt('For security, enter your current KryntTrack password to confirm account deletion:');
      if(password===null)return;
      if(!password){alert('Your password is required to delete your account.');return;}
      const status=$('deleteWebsiteAccountStatus');
      deleteAccountButton.disabled=true;
      deleteAccountButton.textContent='Deleting account…';
      if(status)status.textContent='Verifying your password and deleting your account securely…';
      try{
        await window.KryntAuth.syncNow();
        const {data:sessionData,error:sessionError}=await client.auth.getSession();
        if(sessionError||!sessionData?.session)throw new Error('Your session has expired. Please sign in again.');
        await window.KryntAuth.callEdge('delete-account',{password},sessionData.session.access_token);
        await client.auth.signOut({scope:'local'}).catch(()=>{});
        localStorage.removeItem('kryntTrackAccessMode');
        sessionStorage.removeItem('kryntTrackUsername');
        location.replace('index.html');
      }catch(error){
        if(status)status.textContent=error.message||'The account could not be deleted. No changes were made.';
        alert(error.message||'The account could not be deleted. Please try again.');
        deleteAccountButton.disabled=false;
        deleteAccountButton.textContent='Delete My Website Account';
      }
    });
  }

  // Keep the username and account-role badge in the topbar.
  // Sign-out remains available from the sidebar; never remove the identity mount.
  document.querySelector('#ktAuthMount #ktAuthAction')?.remove();
  document.querySelector('.topbar-user #ktAuthAction')?.remove();
  document.querySelector('.topbar-user')?.remove();


  // Keep existing username save logic; add an explicit Edit step before it.
  const input=$('profileUsernameInput'),save=$('saveProfileUsernameButton');
  if(input&&save&&!$('ktEditUsernameButton')){
    const edit=document.createElement('button');edit.type='button';edit.id='ktEditUsernameButton';edit.className='secondary-button';edit.textContent='Edit';
    save.insertAdjacentElement('beforebegin',edit);save.hidden=true;input.disabled=true;
    edit.onclick=()=>{if(input.disabled){input.disabled=false;input.focus();edit.textContent='Cancel';save.hidden=false;}else{input.disabled=true;edit.textContent='Edit';save.hidden=true;}};
    save.addEventListener('click',()=>{setTimeout(()=>{if($('profileUsernameStatus')?.textContent){input.disabled=true;edit.textContent='Edit';save.hidden=true;}},300);});
  }

  // Rating comment controls: star scores remain immutable. Authors may edit/delete only their comment.
  const reviewList=$('websiteRatingList');
  if(reviewList && client){
    const guestTokenKey='ktGuestEditToken';
    function guestToken(){let t=localStorage.getItem(guestTokenKey);if(!t){const a=new Uint8Array(32);crypto.getRandomValues(a);t=Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(guestTokenKey,t);}return t;}
    async function addReviewControls(){
      const {data:sess}=await client.auth.getSession();const uid=sess?.session?.user?.id;const isGuest=localStorage.getItem('kryntTrackAccessMode')==='guest';
      const ownedGuest = (!uid && isGuest) ? await client.rpc('kt_guest_owned_rating_ids',{p_edit_token:guestToken()}) : {data:[]};
      const guestOwnedIds = new Set((ownedGuest.data||[]).map(String));
      reviewList.querySelectorAll('article[data-review-id]').forEach(article=>{
        if(article.dataset.controlsAdded)return;const id=article.dataset.reviewId;const owner=article.dataset.reviewOwner||'';
        if(!(uid&&owner===uid)&&!(isGuest&&!uid&&guestOwnedIds.has(String(id))))return;
        article.dataset.controlsAdded='1';
        const actions=document.createElement('div');actions.className='kt-suggestion-actions';
        const edit=document.createElement('button');edit.type='button';edit.className='kt-feature-button';edit.textContent='Edit Comment';
        const del=document.createElement('button');del.type='button';del.className='kt-feature-button';del.textContent='Delete Comment';
        edit.onclick=async()=>{const p=article.querySelector('[data-review-comment]');const next=prompt('Edit your comment. Your star rating will not change:',p?.textContent||'');if(next===null)return;if(next.trim().length<3||next.trim().length>1000){alert('Comment must be 3 to 1,000 characters.');return;}let res;if(isGuest&&!uid)res=await client.rpc('kt_manage_guest_rating_comment',{p_id:id,p_edit_token:guestToken(),p_comment:next,p_delete:false});else res=await client.from('kt_website_ratings').update({comment:next.trim()}).eq('id',id);if(res.error)alert(res.error.message);else location.reload();};
        del.onclick=async()=>{if(!confirm('Remove only your comment? Your star rating will remain published.'))return;let res;if(isGuest&&!uid)res=await client.rpc('kt_manage_guest_rating_comment',{p_id:id,p_edit_token:guestToken(),p_comment:'',p_delete:true});else res=await client.from('kt_website_ratings').update({comment:'[Comment removed by author]'}).eq('id',id);if(res.error)alert(res.error.message);else location.reload();};
        actions.append(edit,del);article.appendChild(actions);
      });
    }
    new MutationObserver(addReviewControls).observe(reviewList,{childList:true,subtree:true});
  }
})();