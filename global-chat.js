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
 if(me)client.from('kt_notifications').update({read_at:new Date().toISOString()}).eq('user_id',me).eq('notification_type','global_message').is('read_at',null).then(()=>{});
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
let me=null,reply=null,cache=new Map(),names=new Map(),roles=new Map(),photos=new Map(),channel=null,loading=false;
const status=(m,bad=false)=>{const el=$('ktGlobalStatus');if(el){el.textContent=m||'';el.style.color=bad?'#fb7185':'#a99bb6';}};
const username=()=>sessionStorage.getItem('kryntTrackUsername')||'KryntTrack User';
function quoteText(id){return cache.get(id)?.body||'Earlier message';}
function bubble(m,receipt){
 const mine=m.sender_id===me,el=document.createElement('article');
 el.className='kt-global-bubble'+(mine?' mine':'');el.dataset.messageId=m.id;
 const head=document.createElement('div');head.className='kt-global-bubble-head';const avatar=document.createElement('span');avatar.className='kt-global-avatar';avatar.style.cssText='width:28px;height:28px;flex:0 0 28px;border-radius:50%;overflow:hidden;display:inline-grid;place-items:center;background:linear-gradient(135deg,#7e22ce,#d8b4fe);color:#fff;font-weight:800;vertical-align:middle;margin-right:7px;';avatar.textContent=(mine?username():(names.get(m.sender_id)||'KryntTrack User')).slice(0,1).toUpperCase();const photo=photos.get(m.sender_id)||photos.get(me);if(photo){const img=document.createElement('img');img.src=photo;img.alt='';img.loading='lazy';img.style.cssText='width:100%;height:100%;border-radius:50%;object-fit:cover;';avatar.replaceChildren(img);}head.append(avatar,document.createTextNode(mine?username():(names.get(m.sender_id)||'KryntTrack User')));el.appendChild(head);const roleName=roles.get(m.sender_id)||'User';const role=document.createElement('span');role.className='kt-role-badge kt-role-'+String(roleName).toLowerCase();role.textContent=roleName;head.appendChild(role);
 if(m.reply_to_id){const q=document.createElement('div');q.className='kt-fc-reply-quote';q.textContent='↪ '+quoteText(m.reply_to_id);el.appendChild(q);}
 const body=document.createElement('div');body.textContent=m.body;el.appendChild(body);
 const time=document.createElement('span');time.className='kt-fc-time';time.textContent=new Date(m.created_at).toLocaleString('en-PH',{dateStyle:'short',timeStyle:'short'});el.appendChild(time);
 const rb=document.createElement('button');rb.type='button';rb.className='kt-global-hidden-reply';rb.textContent='Reply';rb.addEventListener('click',()=>{reply={id:m.id,body:m.body};const p=$('ktGlobalReplyPreview');p.hidden=false;p.textContent='Replying to: '+m.body.slice(0,100)+'  ·  Cancel';p.onclick=()=>{reply=null;p.hidden=true;};$('ktGlobalInput').focus();});el.appendChild(rb);
 if(!mine){const state=document.createElement('span');state.className='kt-fc-read-state';state.textContent=receipt?.read_at?'Read':'Unread';el.appendChild(state);}
 return el;
}
async function loadMessages(markRead=true){
 if(loading||!me)return;loading=true;
 const box=$('ktGlobalMessages');if(box&&!box.children.length&&window.KryntSkeleton)window.KryntSkeleton.show(box,'messages',3);
 try{
  const [{data:messages,error},{data:inbox,error:inboxError}]=await Promise.all([
   client.from('kt_global_messages').select('id,sender_id,body,reply_to_id,created_at').gt('created_at',new Date(Date.now()-86400000).toISOString()).order('created_at',{ascending:false}).limit(150),
   client.from('kt_global_message_inbox').select('message_id,read_at,deleted_at').eq('user_id',me)
  ]);
  if(error)throw error;if(inboxError)throw inboxError;
  const merged=[...(messages||[])].sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  const receiptMap=new Map((inbox||[]).map(x=>[x.message_id,x]));
  const visible=merged.filter(m=>!receiptMap.get(m.id)?.deleted_at);
  cache.clear();visible.forEach(m=>cache.set(m.id,m));names.clear();const senderIds=[...new Set([...visible.map(m=>m.sender_id),me])];const [nameResult,badgeResult,photoResult]=await Promise.all([client.rpc('kt_global_chat_usernames',{p_user_ids:senderIds}),client.rpc('kt_social_user_badges',{p_user_ids:senderIds}),client.from('kt_profile_photos').select('user_id,image_url').in('user_id',senderIds)]);(badgeResult.data||[]).forEach(x=>{roles.set(x.user_id,x.role||'User');if(x.username||x.display_name)names.set(x.user_id,x.username||x.display_name);});(nameResult.data||[]).forEach(x=>names.set(x.user_id,x.username||x.display_name||names.get(x.user_id)||'KryntTrack User'));photos.clear();(photoResult.data||[]).forEach(x=>photos.set(x.user_id,x.image_url));
  const unread=visible.filter(m=>m.sender_id!==me&&!receiptMap.get(m.id)?.read_at);
  $('ktGlobalUnread').textContent=unread.length+' unread';
  const now=new Date().toISOString();
  if(unread.length&&markRead){
   const rows=unread.map(m=>({message_id:m.id,user_id:me,read_at:now}));
   const {error:readError}=await client.from('kt_global_message_inbox').upsert(rows,{onConflict:'message_id,user_id'});
   if(readError)throw readError;
   unread.forEach(m=>receiptMap.set(m.id,{...(receiptMap.get(m.id)||{}),read_at:now}));
  }
  const badge=$('ktGlobalUnreadBadge');if(badge){badge.textContent=unread.length>99?'99+':String(unread.length);badge.hidden=unread.length===0;}if(markRead&&page.classList.contains('active')){await client.from('kt_notifications').update({read_at:new Date().toISOString()}).eq('user_id',me).eq('notification_type','global_message').is('read_at',null);window.dispatchEvent(new CustomEvent('krynttrack:notifications-viewed',{detail:{type:'global_message'}}));}
  box.replaceChildren();
  if(!visible.length){const p=document.createElement('p');p.className='kt-fc-muted';p.textContent='No global messages yet. Start the conversation!';box.appendChild(p);}
  else visible.forEach(m=>box.appendChild(bubble(m,receiptMap.get(m.id))));
  box.scrollTop=box.scrollHeight;
 }catch(e){status(e.message||'Could not load global messages.',true);}
 finally{loading=false;}
}
window.addEventListener('krynttrack:entitlement-updated',event=>{if(me&&event.detail?.role)roles.set(me,event.detail.role);});
async function initialize(){
 const {data,error}=await client.auth.getUser();
 if(error||!data?.user){status('Please sign in again to use Global Chat.',true);return;}
 me=data.user.id;const self=await client.rpc('kt_social_user_badges',{p_user_ids:[me]});(self.data||[]).forEach(x=>roles.set(x.user_id,x.role||'User'));await loadMessages(false);
 channel=client.channel('kt-global-live-'+me)
 .on('postgres_changes',{event:'INSERT',schema:'public',table:'kt_global_messages'},()=>{if(page.classList.contains('active'))loadMessages(true);else loadMessages(false);})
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