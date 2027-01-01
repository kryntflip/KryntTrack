/* KRYNTTRACK IN-APP NOTIFICATIONS */
(() => {
'use strict';
const client=window.KryntAuth?.client;
const $=id=>document.getElementById(id);
const nav=$('ktBottomNav'),container=document.querySelector('.page-container');
if(!nav||!container||$('ktNotificationsPage'))return;
const item=document.createElement('button');
item.type='button';item.id='ktNotificationsNav';item.className='kt-bottom-nav-item';
item.innerHTML='<span class="kt-bottom-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg></span><span>Notifications</span><span id="ktNotificationsBadge" class="kt-fc-nav-badge" hidden>0</span>';
nav.appendChild(item);
const page=document.createElement('section');page.id='ktNotificationsPage';page.className='page-section';
page.innerHTML='<div class="section-heading"><div><h2>Notifications</h2><p>Friend requests, Premium updates, and Newsfeed activity.</p></div><button id="ktNotificationsMarkAll" type="button" class="primary-button">Mark all as read</button></div><p id="ktNotificationsStatus" class="kt-fc-muted" role="status"></p><div id="ktNotificationsList" class="kt-notifications-list"><p class="kt-fc-muted">Loading notifications…</p></div>';
container.appendChild(page);
let me=null,channel=null,rows=[];
const time=v=>new Date(v).toLocaleString('en-PH',{dateStyle:'medium',timeStyle:'short'});
function showPage(){document.querySelectorAll('.page-section').forEach(s=>s.classList.toggle('active',s===page));document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));document.querySelectorAll('.kt-bottom-nav-item').forEach(b=>b.classList.remove('active'));item.classList.add('active');const title=$('pageTitle');if(title)title.textContent='Notifications';$('sidebar')?.classList.remove('open');$('sidebarBackdrop')?.classList.remove('visible');window.scrollTo({top:0,behavior:'smooth'});load();}
item.addEventListener('click',showPage);
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>item.classList.remove('active')));
$('ktNotificationsMarkAll').addEventListener('click',async()=>{if(!me)return;const {error}=await client.from('kt_notifications').update({read_at:new Date().toISOString()}).eq('user_id',me).is('read_at',null);if(error){say(error.message,true);return;}say('All notifications marked as read.');await load();});
function say(message,bad=false){const el=$('ktNotificationsStatus');if(el){el.textContent=message||'';el.style.color=bad?'#dc456f':'';}}
function updateBadge(){const badge=$('ktNotificationsBadge');if(!badge)return;const count=rows.filter(x=>!x.read_at).length;badge.textContent=count>99?'99+':String(count);badge.hidden=count===0;}
function render(){const box=$('ktNotificationsList');if(!box)return;box.replaceChildren();updateBadge();if(!rows.length){const empty=document.createElement('div');empty.className='kt-notification-empty';empty.textContent='No notifications yet. New activity will appear here.';box.append(empty);return;}rows.forEach(row=>{const card=document.createElement('button');card.type='button';card.className='kt-notification-card'+(row.read_at?'':' unread');const copy=document.createElement('span');copy.className='kt-notification-copy';const title=document.createElement('strong');title.textContent=row.title;const body=document.createElement('span');body.textContent=row.body;const date=document.createElement('small');date.textContent=time(row.created_at);copy.append(title,body,date);card.append(copy);if(!row.read_at){const dot=document.createElement('i');dot.className='kt-notification-dot';card.append(dot);}card.addEventListener('click',()=>openNotification(row));box.append(card);});}
async function load(){if(!me)return;const box=$('ktNotificationsList');if(box&&!rows.length&&window.KryntSkeleton)window.KryntSkeleton.show(box,'notifications',4);const {data,error}=await client.from('kt_notifications').select('id,user_id,actor_id,notification_type,title,body,target_type,target_id,created_at,read_at').eq('user_id',me).order('created_at',{ascending:false}).limit(100);if(error){const box=$('ktNotificationsList');if(box)box.textContent=error.message||'Could not load notifications.';return;}rows=data||[];render();}
async function openNotification(row){if(!row.read_at){const {error}=await client.from('kt_notifications').update({read_at:new Date().toISOString()}).eq('id',row.id).eq('user_id',me);if(error){say(error.message||'Could not mark this notification as read.',true);return;}row.read_at=new Date().toISOString();rows=rows.map(x=>x.id===row.id?{...x,read_at:row.read_at}:x);render();}
 if(row.notification_type==='private_message'){$('ktFriendsNav')?.click();window.dispatchEvent(new CustomEvent('krynttrack:open-private-chat',{detail:{userId:row.actor_id}}));}
 else if(row.notification_type==='global_message')$('ktGlobalNav')?.click();
 else if(row.notification_type==='system_message'||row.notification_type==='admin_message')$('ktFcSystemOpen')?.click();
 else if(row.notification_type==='friend_request'||row.notification_type==='friend_accepted')$('ktFriendsNav')?.click();
 else if(row.notification_type==='premium_payment_pending'){document.querySelector('[data-page="admin"]')?.click();window.setTimeout(()=>{$('ktPremiumRequests')?.scrollIntoView({behavior:'smooth',block:'start'});},250);}
 else if(row.notification_type==='post_comment'||row.notification_type==='post_reaction'){document.querySelector('[data-page="newsfeed"]')?.click();window.dispatchEvent(new CustomEvent('krynttrack:open-notification-target',{detail:{type:'post',id:row.target_id}}));}
}
(async()=>{if(localStorage.getItem('kryntTrackAccessMode')==='guest'||!client){$('ktNotificationsList').textContent='Sign in to a KryntTrack account to receive notifications.';$('ktNotificationsMarkAll').disabled=true;return;}const {data,error}=await client.auth.getUser();if(error||!data?.user){$('ktNotificationsList').textContent='Sign in to receive your notifications.';return;}me=data.user.id;await load();channel=client.channel('kt-notifications-'+me).on('postgres_changes',{event:'INSERT',schema:'public',table:'kt_notifications',filter:'user_id=eq.'+me},()=>load()).subscribe();})();
window.addEventListener('focus',load);
window.addEventListener('beforeunload',()=>{if(channel)client.removeChannel(channel);});
})();