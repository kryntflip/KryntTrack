/* KRYNTTRACK FRIENDS & ONE-HOUR CHAT */
(() => {
'use strict';
const client=window.KryntAuth?.client,$=id=>document.getElementById(id);
const guest=localStorage.getItem('kryntTrackAccessMode')==='guest';
const style=document.createElement('style');
style.textContent=`
.kt-fc-wrap{display:grid;grid-template-columns:minmax(220px,300px) minmax(0,1fr);gap:16px;min-height:560px}
.kt-fc-panel{background:rgba(19,14,28,.94);border:1px solid rgba(168,85,247,.2);border-radius:13px;padding:16px;min-width:0}
.kt-fc-muted{color:#a99bb6;font-size:12px;line-height:1.5}
.kt-fc-input{width:100%;box-sizing:border-box;padding:11px 12px;border-radius:8px;border:1px solid #49345a;background:#0b0811;color:#fff;outline:none}
.kt-fc-input:focus{border-color:#a855f7}
.kt-fc-btn{border:1px solid rgba(168,85,247,.35);border-radius:8px;padding:9px 12px;color:#ead7ff;background:rgba(168,85,247,.12);font-weight:650;cursor:pointer}
.kt-fc-btn.primary{background:linear-gradient(110deg,#7e22ce,#a855f7);color:white}
.kt-fc-btn:disabled{opacity:.5;cursor:not-allowed}
.kt-fc-list,.kt-fc-results{display:grid;gap:8px;margin-top:12px}
.kt-fc-user{display:flex;align-items:center;justify-content:space-between;gap:9px;padding:10px;border:1px solid rgba(168,85,247,.16);border-radius:9px;background:rgba(255,255,255,.025)}
.kt-fc-user.active{border-color:#a855f7;background:rgba(168,85,247,.12)}
.kt-fc-nav-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:10px;font-weight:800;margin-left:auto;box-shadow:0 0 0 3px rgba(239,68,68,.12)}
.kt-fc-sender{display:block;font-size:10px;font-weight:800;letter-spacing:.2px;margin-bottom:5px;color:#d8b4fe}
.kt-fc-bubble.mine .kt-fc-sender{color:#f3e8ff}
.kt-fc-user-main{min-width:0;flex:1}.kt-fc-user strong{display:block;overflow-wrap:anywhere;font-size:13px}
.kt-fc-chat{display:flex;flex-direction:column;min-height:520px}
.kt-fc-chat-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.07)}
.kt-fc-messages{flex:1;min-height:300px;max-height:440px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;padding:14px 2px}
.kt-fc-bubble{max-width:82%;padding:10px 12px;border-radius:12px;background:#21172d;border:1px solid rgba(168,85,247,.14);align-self:flex-start;overflow-wrap:anywhere;white-space:pre-wrap;font-size:13px}
.kt-fc-bubble.mine{align-self:flex-end;background:linear-gradient(135deg,#6322a0,#7e35b6);border-color:transparent}
.kt-fc-time{display:block;font-size:10px;opacity:.72;margin-top:5px}
.kt-fc-compose{display:flex;gap:8px;align-items:flex-end;border-top:1px solid rgba(255,255,255,.07);padding-top:12px}
.kt-fc-compose textarea{resize:vertical;min-height:43px;max-height:110px;flex:1}
.kt-fc-count{text-align:right;margin-top:5px}.kt-fc-status{min-height:18px;margin-top:8px}
@media(max-width:720px){.kt-fc-wrap{grid-template-columns:1fr}.kt-fc-chat{min-height:440px}.kt-fc-messages{min-height:250px;max-height:360px}}
`;
document.head.appendChild(style);
const navArea=document.querySelector('.sidebar-nav'),pageContainer=document.querySelector('.page-container');
if(!navArea||!pageContainer||$('ktFriendsChatNav'))return;
const nav=document.createElement('button');nav.id='ktFriendsChatNav';nav.type='button';nav.className='nav-item';nav.innerHTML='<span class="nav-icon">✉</span><span>Friends & Chat</span><span id="ktFcNavBadge" class="kt-fc-nav-badge" hidden>0</span>';
const anchor=navArea.querySelector('[data-page="accounts"]');(anchor||navArea.lastElementChild)?.insertAdjacentElement('afterend',nav);
const page=document.createElement('section');page.id='ktFriendsChat';page.className='page-section';
page.innerHTML=`
<div class="section-heading"><div><h2>Friends & Chat</h2><p class="kt-fc-muted">Find people on KryntTrack and chat privately with your friends.</p></div></div>
${guest?'<div class="kt-fc-panel"><h3>Register to use Friends & Chat</h3><p class="kt-fc-muted">Friend requests and private chats are available to registered KryntTrack accounts only. Your guest finance data will remain on this device.</p></div>':`
<div class="kt-fc-wrap">
<aside class="kt-fc-panel"><h3>Find users</h3><p class="kt-fc-muted">Search by username (at least 2 characters).</p>
<form id="ktFcSearchForm" style="display:flex;gap:7px;margin-top:12px"><input id="ktFcSearchInput" class="kt-fc-input" maxlength="32" placeholder="Enter username" autocomplete="off" required><button class="kt-fc-btn primary" type="submit">Search</button></form>
<div id="ktFcSearchResults" class="kt-fc-results kt-fc-muted"></div><div style="height:1px;background:rgba(255,255,255,.08);margin:18px 0"></div>
<h3>Your friends</h3><div id="ktFcFriendList" class="kt-fc-list kt-fc-muted">Loading friends…</div><div id="ktFcStatus" class="kt-fc-muted kt-fc-status" role="status"></div></aside>
<section class="kt-fc-panel kt-fc-chat"><div class="kt-fc-chat-head"><div><strong id="ktFcChatTitle">Choose a friend</strong><div class="kt-fc-muted" id="ktFcChatSubtitle">Your private conversations appear here.</div></div></div>
<div id="ktFcMessages" class="kt-fc-messages"><p class="kt-fc-muted" style="text-align:center;margin:auto">Add a friend or choose someone from your list to start chatting.</p></div>
<form id="ktFcCompose" class="kt-fc-compose" hidden><div style="flex:1;min-width:0"><textarea id="ktFcMessageInput" class="kt-fc-input" maxlength="500" rows="2" placeholder="Write a message…" required></textarea><div id="ktFcCount" class="kt-fc-muted kt-fc-count">0 / 500</div></div><button id="ktFcSend" class="kt-fc-btn primary" type="submit">Send</button></form></section>
</div>`}`;
pageContainer.appendChild(page);
const showPage=()=>{document.querySelectorAll('.page-section').forEach(s=>s.classList.toggle('active',s===page));document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));nav.classList.add('active');const t=$('pageTitle');if(t)t.textContent='Friends & Chat';$('sidebar')?.classList.remove('open');$('sidebarBackdrop')?.classList.remove('visible');window.scrollTo({top:0,behavior:'smooth'});};
nav.addEventListener('click',showPage);
if(guest||!client)return;
let me=null,selectedFriend=null,selectedFriendName='',messageTimer=null,directoryTimer=null,notificationTimer=null,loadingMessages=false;
const READ_KEY='kryntTrackChatReadAt';
let readAt={};
try{readAt=JSON.parse(localStorage.getItem(READ_KEY)||'{}')||{};}catch(e){readAt={};}
function setReadAt(id){readAt[id]=new Date().toISOString();try{localStorage.setItem(READ_KEY,JSON.stringify(readAt));}catch(e){}}
function updateNotificationBadge(count){const badge=$('ktFcNavBadge');if(!badge)return;badge.textContent=count>99?'99+':String(count);badge.hidden=count<=0;}
const setStatus=(m,e=false)=>{const el=$('ktFcStatus');if(el){el.textContent=m||'';el.style.color=e?'#fb7185':'#a99bb6';}};
function renderDirectory(rows){const list=$('ktFcFriendList');list.replaceChildren();if(!rows.length){list.textContent='No friends yet. Search for a username to get started.';return;}rows.forEach(r=>{const wrap=document.createElement('div');wrap.className='kt-fc-user';const copy=document.createElement('div');copy.className='kt-fc-user-main';const name=document.createElement('strong');name.textContent=r.username||'KryntTrack User';const meta=document.createElement('div');meta.className='kt-fc-muted';const b=document.createElement('button');b.type='button';b.className='kt-fc-btn';if(r.status==='accepted'){meta.textContent='Friend';b.textContent=selectedFriend===r.user_id?'Open':'Chat';b.addEventListener('click',()=>openChat(r.user_id,r.username));if(selectedFriend===r.user_id)wrap.classList.add('active');}else if(r.direction==='incoming'){meta.textContent='Friend request';b.textContent='Accept';b.classList.add('primary');b.addEventListener('click',()=>acceptRequest(r.friendship_id));}else{meta.textContent='Request sent';b.textContent='Cancel';b.addEventListener('click',()=>cancelRequest(r.friendship_id));}copy.append(name,meta);wrap.append(copy,b);list.appendChild(wrap);});}
async function loadDirectory(){const {data,error}=await client.rpc('kt_get_friend_directory');if(error){setStatus(error.message||'Could not load friends.',true);return;}renderDirectory(data||[]);return data||[];}
async function refreshNotifications(){if(!me)return;try{const [directoryResult,messageResult]=await Promise.all([client.rpc('kt_get_friend_directory'),client.from('kt_friend_messages').select('id,sender_id,created_at').eq('recipient_id',me).order('created_at',{ascending:false}).limit(500)]);if(directoryResult.error||messageResult.error)return;let count=(directoryResult.data||[]).filter(r=>r.status==='pending'&&r.direction==='incoming').length;for(const m of messageResult.data||[]){const last=readAt[m.sender_id];if(!last||new Date(m.created_at)>new Date(last))count++;}updateNotificationBadge(count);}catch(e){console.warn('Could not refresh chat notifications',e);}}
async function searchUsers(term){const results=$('ktFcSearchResults');results.textContent='Searching…';const {data,error}=await client.rpc('kt_search_users',{search_term:term});if(error){results.textContent=error.message||'Search failed.';return;}results.replaceChildren();if(!data?.length){results.textContent='No matching registered users found.';return;}const {data:directory}=await client.rpc('kt_get_friend_directory');const existing=new Map((directory||[]).map(r=>[r.user_id,r]));data.forEach(u=>{const row=document.createElement('div');row.className='kt-fc-user';const copy=document.createElement('div');copy.className='kt-fc-user-main';const name=document.createElement('strong');name.textContent=u.username;const meta=document.createElement('div');meta.className='kt-fc-muted';const b=document.createElement('button');b.type='button';b.className='kt-fc-btn primary';const prior=existing.get(u.user_id);if(prior?.status==='accepted'){meta.textContent='Already friends';b.textContent='Chat';b.addEventListener('click',()=>openChat(u.user_id,u.username));}else if(prior?.direction==='incoming'){meta.textContent='They sent you a request';b.textContent='Accept';b.addEventListener('click',()=>acceptRequest(prior.friendship_id));}else if(prior){meta.textContent='Request already sent';b.textContent='Pending';b.disabled=true;}else{meta.textContent='KryntTrack user';b.textContent='Add friend';b.addEventListener('click',()=>sendRequest(u.user_id,u.username,b));}copy.append(name,meta);row.append(copy,b);results.appendChild(row);});}
async function sendRequest(id,name,b){b.disabled=true;const {error}=await client.from('kt_friendships').insert({requester_id:me,addressee_id:id,status:'pending'});if(error){setStatus(error.code==='23505'?'A request already exists.':error.message||'Could not send request.',true);b.disabled=false;return;}setStatus('Friend request sent to '+name+'.');await loadDirectory();await searchUsers($('ktFcSearchInput').value.trim());}
async function acceptRequest(id){const {error}=await client.from('kt_friendships').update({status:'accepted',accepted_at:new Date().toISOString()}).eq('id',id);if(error){setStatus(error.message||'Could not accept request.',true);return;}setStatus('Friend request accepted.');await loadDirectory();}
async function cancelRequest(id){const {error}=await client.from('kt_friendships').delete().eq('id',id);if(error){setStatus(error.message||'Could not remove request.',true);return;}selectedFriend=null;$('ktFcCompose').hidden=true;$('ktFcChatTitle').textContent='Choose a friend';$('ktFcMessages').textContent='Choose a friend to start chatting.';setStatus('Request or friendship removed.');await loadDirectory();}
async function openChat(id,name){selectedFriend=id;selectedFriendName=name;setReadAt(id);refreshNotifications();$('ktFcChatTitle').textContent=name;$('ktFcChatSubtitle').textContent='Messages automatically expire one hour after they are sent.';$('ktFcCompose').hidden=false;$('ktFcMessageInput').focus();await loadDirectory();await loadMessages();if(messageTimer)clearInterval(messageTimer);messageTimer=setInterval(loadMessages,5000);}
async function loadMessages(){if(!selectedFriend||loadingMessages)return;loadingMessages=true;try{const pair='and(sender_id.eq.'+me+',recipient_id.eq.'+selectedFriend+'),and(sender_id.eq.'+selectedFriend+',recipient_id.eq.'+me+')';const now=new Date().toISOString();await client.from('kt_friend_messages').delete().lte('expires_at',now);const {data,error}=await client.from('kt_friend_messages').select('id,sender_id,body,created_at,expires_at').or(pair).gt('expires_at',now).order('created_at',{ascending:true}).limit(100);if(error)throw error;const box=$('ktFcMessages'),near=box.scrollHeight-box.scrollTop-box.clientHeight<90;box.replaceChildren();if(!data?.length){const p=document.createElement('p');p.className='kt-fc-muted';p.style.cssText='text-align:center;margin:auto';p.textContent='No active messages. Say hello!';box.appendChild(p);}else data.forEach(m=>{const mine=m.sender_id===me;const bubble=document.createElement('div');bubble.className='kt-fc-bubble'+(mine?' mine':'');const sender=document.createElement('span');sender.className='kt-fc-sender';sender.textContent=mine?'You':(selectedFriendName||'Friend');bubble.appendChild(sender);const body=document.createElement('span');body.textContent=m.body;bubble.appendChild(body);const time=document.createElement('span');time.className='kt-fc-time';time.textContent=new Date(m.created_at).toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'})+' · expires '+new Date(m.expires_at).toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'});bubble.appendChild(time);box.appendChild(bubble);});if(near)box.scrollTop=box.scrollHeight;if(selectedFriend)setReadAt(selectedFriend);refreshNotifications();}catch(e){setStatus(e.message||'Could not load messages.',true);}finally{loadingMessages=false;}}
$('ktFcSearchForm').addEventListener('submit',e=>{e.preventDefault();const term=$('ktFcSearchInput').value.trim();if(term.length<2){$('ktFcSearchResults').textContent='Enter at least 2 characters.';return;}searchUsers(term);});
$('ktFcMessageInput').addEventListener('input',()=>$('ktFcCount').textContent=$('ktFcMessageInput').value.length+' / 500');
$('ktFcCompose').addEventListener('submit',async e=>{e.preventDefault();const input=$('ktFcMessageInput'),body=input.value.trim();if(!selectedFriend||!body||body.length>500)return;const b=$('ktFcSend');b.disabled=true;const {error}=await client.from('kt_friend_messages').insert({sender_id:me,recipient_id:selectedFriend,body});b.disabled=false;if(error){setStatus(error.message||'Message could not be sent.',true);return;}input.value='';$('ktFcCount').textContent='0 / 500';await loadMessages();});
async function initialize(){const {data,error}=await client.auth.getUser();if(error||!data?.user){setStatus('Please log in again to use Friends & Chat.',true);return;}me=data.user.id;await loadDirectory();await refreshNotifications();directoryTimer=setInterval(loadDirectory,20000);notificationTimer=setInterval(refreshNotifications,10000);}
initialize();
window.addEventListener('beforeunload',()=>{if(messageTimer)clearInterval(messageTimer);if(directoryTimer)clearInterval(directoryTimer);if(notificationTimer)clearInterval(notificationTimer);});
})();