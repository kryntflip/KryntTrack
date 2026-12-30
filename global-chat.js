/* KRYNTTRACK GLOBAL CHAT */
(() => {
'use strict';
const client=window.KryntAuth?.client;
const $=id=>document.getElementById(id);
const nav=$('ktBottomNav'),friendsNav=$('ktFriendsNav'),container=document.querySelector('.page-container');
if(!nav||!friendsNav||!container||$('ktGlobalChatPage'))return;
const guest=localStorage.getItem('kryntTrackAccessMode')==='guest';
const globalNav=document.createElement('button');
globalNav.id='ktGlobalNav';globalNav.type='button';globalNav.className='kt-bottom-nav-item';
globalNav.innerHTML='<span class="kt-bottom-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.8 12h18.4M12 2.5c2.4 2.6 3.6 5.8 3.6 9.5s-1.2 6.9-3.6 9.5c-2.4-2.6-3.6-5.8-3.6-9.5S9.6 5.1 12 2.5Z"/><path d="M5.2 6.5h13.6M5.2 17.5h13.6"/></svg></span><span>Global Chat</span><span id="ktGlobalUnreadBadge" class="kt-fc-nav-badge" hidden>0</span>';
nav.insertBefore(globalNav,friendsNav);
friendsNav.innerHTML='<span class="kt-bottom-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8V6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><circle cx="12" cy="9" r="2.1"/><path d="M8.2 15a3.8 3.8 0 0 1 7.6 0"/><path d="M3 16h4l1.2 2h7.6L17 16h4"/></svg></span><span>Friends &amp; Chat</span>';
const page=document.createElement('section');
page.id='ktGlobalChatPage';page.className='page-section';
page.innerHTML=`
<div class="section-heading"><div><h2>Global Chat</h2><p class="kt-fc-muted">Talk with the KryntTrack community. Keep it respectful.</p></div></div>
${guest?`<article class="panel"><h3>Register to join Global Chat</h3><p class="kt-fc-muted">Global Chat is available to registered KryntTrack accounts. Your Guest Mode finance records remain on this device.</p></article>`:`
<div class="kt-global-layout"><section class="panel kt-global-chat-panel">
<div class="kt-fc-chat-head"><div><strong>Community conversation</strong><div class="kt-fc-muted">Messages automatically disappear 24 hours after they are posted.</div></div><span id="ktGlobalUnread" class="kt-fc-muted">0 unread</span></div>
<div id="ktGlobalMessages" class="kt-global-messages"><p class="kt-fc-muted">Loading global messages…</p></div>
<div id="ktGlobalReplyPreview" class="kt-global-reply-preview" hidden></div>
<form id="ktGlobalCompose" class="kt-global-compose"><textarea id="ktGlobalInput" class="kt-fc-input" maxlength="500" rows="2" placeholder="Message everyone…" required></textarea><button id="ktGlobalSend" class="kt-fc-btn primary" type="submit">Send</button></form>
<p id="ktGlobalStatus" class="kt-fc-muted" role="status"></p>
</section></div>`}`;
container.appendChild(page);
function showGlobal(){
 document.querySelectorAll('.page-section').forEach(x=>x.classList.toggle('active',x===page));
 document.querySelectorAll('.kt-bottom-nav-item').forEach(x=>x.classList.remove('active'));
 globalNav.classList.add('active');
 const title=$('pageTitle');if(title)title.textContent='Global Chat';
 $('sidebar')?.classList.remove('open');$('sidebarBackdrop')?.classList.remove('visible');
 window.scrollTo({top:0,behavior:'smooth'});
 if(!guest)loadMessages(true);
}
globalNav.addEventListener('click',showGlobal);
friendsNav.addEventListener('click',()=>{globalNav.classList.remove('active');});
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>globalNav.classList.remove('active')));
if(guest||!client)return;
let me=null,reply=null,cache=new Map(),names=new Map(),channel=null,loading=false;
const status=(m,bad=false)=>{const el=$('ktGlobalStatus');if(el){el.textContent=m||'';el.style.color=bad?'#fb7185':'#a99bb6';}};
const username=()=>sessionStorage.getItem('kryntTrackUsername')||'KryntTrack User';
function quoteText(id){return cache.get(id)?.body||'Earlier message';}
function bubble(m,receipt){
 const isBot=Boolean(m.is_bot),mine=!isBot&&m.sender_id===me,el=document.createElement('article');
 el.className='kt-global-bubble'+(mine?' mine':'');el.dataset.messageId=m.id;
 const head=document.createElement('div');head.className='kt-global-bubble-head';head.textContent=isBot?(m.bot_name||'Krynt Tambay Bot'):(mine?username():(names.get(m.sender_id)||'KryntTrack User'));
 el.appendChild(head);
 if(isBot){const tag=document.createElement('span');tag.className='kt-fc-read-state';tag.textContent='BOT';tag.style.marginLeft='7px';head.appendChild(tag);}
 if(m.reply_to_id){const q=document.createElement('div');q.className='kt-fc-reply-quote';q.textContent='↪ '+quoteText(m.reply_to_id);el.appendChild(q);}
 const body=document.createElement('div');body.textContent=m.body;el.appendChild(body);
 const time=document.createElement('span');time.className='kt-fc-time';time.textContent=new Date(m.created_at).toLocaleString('en-PH',{dateStyle:'short',timeStyle:'short'});el.appendChild(time);
 if(isBot){const time=document.createElement('span');time.className='kt-fc-time';time.textContent=new Date(m.created_at).toLocaleString('en-PH',{dateStyle:'short',timeStyle:'short'});el.appendChild(time);return el;}
 const actions=document.createElement('div');actions.className='kt-global-actions';
 const rb=document.createElement('button');rb.type='button';rb.textContent='Reply';rb.addEventListener('click',()=>{reply={id:m.id,body:m.body};const p=$('ktGlobalReplyPreview');p.hidden=false;p.textContent='Replying to: '+m.body.slice(0,100)+'  ·  Cancel';p.onclick=()=>{reply=null;p.hidden=true;};$('ktGlobalInput').focus();});
 const db=document.createElement('button');db.type='button';db.textContent='Delete from my inbox';db.addEventListener('click',async()=>{
  const patch={message_id:m.id,user_id:me,deleted_at:new Date().toISOString()};
  const {error}=await client.from('kt_global_message_inbox').upsert(patch,{onConflict:'message_id,user_id'});
  if(error){status(error.message||'Could not hide message.',true);return;}el.remove();status('Message removed from your inbox.');
 });
 actions.append(rb,db);el.appendChild(actions);
 if(!mine){const state=document.createElement('span');state.className='kt-fc-read-state';state.textContent=receipt?.read_at?'Read':'Unread';el.appendChild(state);}
 return el;
}
async function loadMessages(markRead=true){
 if(loading||!me)return;loading=true;
 const box=$('ktGlobalMessages');
 try{
  const [{data:messages,error},{data:inbox,error:inboxError}]=await Promise.all([
   client.from('kt_global_messages').select('id,sender_id,body,reply_to_id,created_at').gt('created_at',new Date(Date.now()-86400000).toISOString()).order('created_at',{ascending:false}).limit(150),
   client.from('kt_global_message_inbox').select('message_id,read_at,deleted_at').eq('user_id',me)
  ]);
  if(error)throw error;if(inboxError)throw inboxError;
  const {data:botMessages,error:botError}=await client.from('kt_global_bot_messages').select('id,bot_name,body,created_at').gt('created_at',new Date(Date.now()-86400000).toISOString()).order('created_at',{ascending:false}).limit(30);
  if(botError)throw botError;
  const merged=[...(messages||[]),...(botMessages||[]).map(m=>({...m,sender_id:null,reply_to_id:null,is_bot:true}))].sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  const receiptMap=new Map((inbox||[]).map(x=>[x.message_id,x]));
  const visible=merged.filter(m=>m.is_bot||!receiptMap.get(m.id)?.deleted_at);
  cache.clear();visible.forEach(m=>cache.set(m.id,m));names.clear();const senderIds=[...new Set(visible.filter(m=>!m.is_bot).map(m=>m.sender_id))];const nameResult=await client.rpc('kt_global_chat_usernames',{p_user_ids:senderIds});(nameResult.data||[]).forEach(x=>names.set(x.user_id,x.username||'KryntTrack User'));
  const unread=visible.filter(m=>!m.is_bot&&m.sender_id!==me&&!receiptMap.get(m.id)?.read_at);
  $('ktGlobalUnread').textContent=unread.length+' unread';
  const now=new Date().toISOString();
  if(unread.length&&markRead){
   const rows=unread.map(m=>({message_id:m.id,user_id:me,read_at:now}));
   const {error:readError}=await client.from('kt_global_message_inbox').upsert(rows,{onConflict:'message_id,user_id'});
   if(readError)throw readError;
   unread.forEach(m=>receiptMap.set(m.id,{...(receiptMap.get(m.id)||{}),read_at:now}));
  }
  const badge=$('ktGlobalUnreadBadge');if(badge){badge.textContent=unread.length>99?'99+':String(unread.length);badge.hidden=unread.length===0;}
  box.replaceChildren();
  if(!visible.length){const p=document.createElement('p');p.className='kt-fc-muted';p.textContent='No global messages yet. Start the conversation!';box.appendChild(p);}
  else visible.forEach(m=>box.appendChild(bubble(m,receiptMap.get(m.id))));
  box.scrollTop=box.scrollHeight;
 }catch(e){status(e.message||'Could not load global messages.',true);}
 finally{loading=false;}
}
async function initialize(){
 const {data,error}=await client.auth.getUser();
 if(error||!data?.user){status('Please sign in again to use Global Chat.',true);return;}
 me=data.user.id;await loadMessages(false);
 channel=client.channel('kt-global-live-'+me)
 .on('postgres_changes',{event:'INSERT',schema:'public',table:'kt_global_messages'},()=>{if(page.classList.contains('active'))loadMessages(true);else loadMessages(false);})
 .on('postgres_changes',{event:'INSERT',schema:'public',table:'kt_global_bot_messages'},()=>{if(page.classList.contains('active'))loadMessages(true);else loadMessages(false);})
 .subscribe();
}
$('ktGlobalCompose').addEventListener('submit',async e=>{
 e.preventDefault();const input=$('ktGlobalInput'),body=input.value.trim(),button=$('ktGlobalSend');
 if(!body||body.length>500)return;button.disabled=true;
 const {error}=await client.from('kt_global_messages').insert({sender_id:me,body,reply_to_id:reply?.id||null});
 button.disabled=false;
 if(error){status(error.message||'Message could not be sent.',true);return;}
 input.value='';reply=null;$('ktGlobalReplyPreview').hidden=true;status('Message sent.');await loadMessages();
});
initialize();
window.addEventListener('beforeunload',()=>{if(channel)client.removeChannel(channel);});
})();