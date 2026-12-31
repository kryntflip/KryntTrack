/* KRYNTTRACK NEWSFEED — INSTAGRAM-STYLE POSTS + MESSENGER DRAG REACTIONS */
(() => {
'use strict';
const client=window.KryntAuth?.client;
if(!client||document.getElementById('ktNewsfeed'))return;
const sidebar=document.querySelector('.sidebar-nav'),pages=document.querySelector('.page-container');
if(!sidebar||!pages)return;
const nav=document.createElement('button');
nav.type='button';nav.className='nav-item';nav.dataset.page='newsfeed';
nav.innerHTML='<span class="nav-icon">▤</span><span>Newsfeed</span>';
const accountsNav=sidebar.querySelector('[data-page="accounts"]');
if(accountsNav)accountsNav.insertAdjacentElement('afterend',nav);else sidebar.append(nav);
const page=document.createElement('section');
page.id='newsfeed';page.className='page-section';
page.innerHTML=`<style>
#newsfeed{--nf-line:rgba(168,85,247,.19);--nf-muted:var(--muted,#a99bb6)}
.kt-nf-wrap{width:min(100%,650px);margin:0 auto;display:grid;gap:18px}
.kt-nf-compose{background:var(--panel,rgba(19,14,28,.94));border:1px solid var(--nf-line);border-radius:16px;padding:16px}
.kt-nf-input{width:100%;box-sizing:border-box;padding:12px 13px;border-radius:12px;border:1px solid var(--nf-line);background:var(--bg,#0b0811);color:var(--text,#fff);font:inherit;resize:vertical}
.kt-nf-btn{border:0;border-radius:9px;padding:8px 12px;background:transparent;color:var(--text,#fff);font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.kt-nf-btn.primary{background:linear-gradient(110deg,#7e22ce,#a855f7);color:#fff}
.kt-nf-muted{color:var(--nf-muted);font-size:12px;line-height:1.5}
.kt-nf-post{overflow:hidden;background:var(--panel,rgba(19,14,28,.94));border:1px solid var(--nf-line);border-radius:16px;box-shadow:0 8px 26px rgba(0,0,0,.12)}
.kt-nf-post-head{display:flex;align-items:center;gap:10px;padding:13px 15px}
.kt-nf-avatar{width:39px;height:39px;flex:0 0 39px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#7e22ce,#d8b4fe);color:white;font-weight:900;font-size:14px;text-transform:uppercase}
.kt-nf-author-line{min-width:0;flex:1;display:grid;gap:2px}
.kt-nf-author{font-size:13px;font-weight:800;overflow-wrap:anywhere}.kt-nf-author-button{border:0;padding:0;background:transparent;color:inherit;text-align:left;font:inherit;font-weight:800;cursor:pointer}.kt-nf-author-button:hover{text-decoration:underline;color:#d8b4fe}.kt-nf-profile-overlay{position:fixed;inset:0;z-index:100001;background:rgba(4,2,8,.78);display:grid;place-items:center;padding:16px}.kt-nf-profile-card{width:min(100%,520px);max-height:min(86vh,760px);overflow:auto;background:var(--panel,#160f20);color:var(--text,#fff);border:1px solid var(--nf-line);border-radius:18px;padding:18px;box-shadow:0 24px 80px #0008}.kt-nf-profile-head{display:flex;align-items:center;gap:12px}.kt-nf-profile-stats{display:flex;gap:18px;flex-wrap:wrap;margin:16px 0;padding:12px;border-block:1px solid var(--nf-line)}.kt-nf-profile-stat strong{display:block;font-size:17px}.kt-nf-profile-stat span{font-size:11px;color:var(--nf-muted)}.kt-nf-profile-post{padding:12px 0;border-bottom:1px solid var(--nf-line);white-space:pre-wrap;overflow-wrap:anywhere}
.kt-nf-post-time{font-size:11px;color:var(--nf-muted)}
.kt-nf-more{color:var(--nf-muted);font-size:20px;line-height:1}
.kt-nf-body{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;padding:3px 15px 15px;font-size:14px}
.kt-nf-counts{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 15px 3px;min-height:20px}
.kt-nf-count{font-size:12px;color:var(--nf-muted)}
.kt-nf-actions{display:flex;align-items:center;gap:7px;padding:6px 10px;border-top:1px solid var(--nf-line)}
.kt-nf-actions .kt-nf-btn{min-width:76px;text-align:left}
.kt-nf-actions .kt-nf-btn:active,.kt-nf-comment-tools .kt-nf-btn:active{background:rgba(168,85,247,.15)}
.kt-nf-comments{display:none;padding:0 14px 14px}
.kt-nf-comments.open{display:block}
.kt-nf-comment-list{display:grid;gap:12px;padding:10px 0}
.kt-nf-comment{font-size:12px;line-height:1.5;min-width:0}
.kt-nf-comment.reply{margin-left:22px;padding-left:10px;border-left:2px solid #a855f7}
.kt-nf-comment-top{display:flex;align-items:flex-start;gap:6px;flex-wrap:wrap}
.kt-nf-comment-text{overflow-wrap:anywhere;white-space:pre-wrap}
.kt-nf-comment-tools{display:flex;align-items:center;gap:4px;margin:3px 0 0 -7px;flex-wrap:wrap}
.kt-nf-comment-tools .kt-nf-btn{font-size:11px;padding:5px 7px;color:var(--nf-muted)}
.kt-nf-comment-reactions{display:flex;gap:5px;flex-wrap:wrap;margin:2px 0 0 2px}
.kt-nf-comment-form{display:flex;gap:7px;margin-top:9px}
.kt-nf-comment-form input{min-width:0;flex:1}
.kt-nf-comment-form[hidden]{display:none}
.kt-nf-picker{position:fixed;z-index:100000;display:flex;gap:4px;padding:8px;background:#171020;border:1px solid #68428a;border-radius:26px;box-shadow:0 12px 35px #0009;touch-action:none;user-select:none;-webkit-user-select:none}
.kt-nf-picker button{width:39px;height:39px;flex:0 0 39px;border:0;border-radius:50%;background:#2a1b38;color:#fff;font-size:23px;transition:transform .08s ease,background .08s ease;touch-action:none}
.kt-nf-picker button.active{transform:translateY(-9px) scale(1.22);background:#63378b}
.kt-nf-react-trigger{touch-action:none;-webkit-user-select:none;user-select:none}
.kt-nf-status{min-height:16px;margin:8px 0 0}
@media(max-width:560px){.kt-nf-wrap{gap:13px}.kt-nf-post,.kt-nf-compose{border-radius:13px}.kt-nf-comment-form{align-items:stretch}.kt-nf-comment-form .kt-nf-btn{padding:8px}}
</style>
<div class="section-heading"><div><h2>Newsfeed</h2><p class="kt-nf-muted">Share updates and connect with the KryntTrack community.</p></div></div>
<div class="kt-nf-wrap">
<form id="ktNfComposer" class="kt-nf-compose"><h3 style="margin:0 0 10px">Create a post</h3><textarea id="ktNfPostBody" class="kt-nf-input" maxlength="2000" rows="3" placeholder="What's happening?" required></textarea><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px"><span class="kt-nf-muted">Up to 2,000 characters</span><button class="kt-nf-btn primary" id="ktNfPostButton" type="submit">Share</button></div><p id="ktNfStatus" class="kt-nf-muted kt-nf-status" role="status"></p></form>
<div id="ktNfPosts" class="kt-nf-wrap"><div class="kt-nf-compose kt-nf-muted">Loading community posts…</div></div>
</div>`;
pages.append(page);
const $=id=>document.getElementById(id);
const kinds=[['heart','❤️','Heart'],['haha','😂','Haha'],['wow','😮','Wow'],['sad','😢','Sad'],['angry','😡','Angry'],['like','👍','Like']];
let me=null,channel=null,loading=false,activePicker=null;
const usernameCache=new Map(),roleCache=new Map();let pendingNotificationPostId=null;
const status=(s,bad=false)=>{const e=$('ktNfStatus');if(e){e.textContent=s||'';e.style.color=bad?'#fb7185':'';}};
function openPage(){sessionStorage.setItem('kryntTrackCurrentPage','newsfeed');document.querySelectorAll('.page-section').forEach(x=>x.classList.toggle('active',x===page));document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x===nav));const t=$('pageTitle');if(t)t.textContent='Newsfeed';document.getElementById('sidebar')?.classList.remove('open');document.getElementById('sidebarBackdrop')?.classList.remove('visible');window.scrollTo({top:0,behavior:'smooth'});loadPosts();}
nav.addEventListener('click',openPage);
if(sessionStorage.getItem('kryntTrackCurrentPage')==='newsfeed')openPage();
async function namesFor(ids){const missing=[...new Set(ids)].filter(id=>id&&!usernameCache.has(id));if(missing.length){try{const [names,badges]=await Promise.all([client.rpc('kt_global_chat_usernames',{p_user_ids:missing}),client.rpc('kt_social_user_badges',{p_user_ids:missing})]);if(names.error)throw names.error;(names.data||[]).forEach(x=>usernameCache.set(x.user_id,x.username||'KryntTrack User'));(badges.data||[]).forEach(x=>roleCache.set(x.user_id,x.role||'User'));}catch(_){missing.forEach(id=>usernameCache.set(id,'KryntTrack User'));}}return new Map([...new Set(ids)].map(id=>[id,usernameCache.get(id)||'KryntTrack User']));}
function removePicker(){activePicker?.remove();activePicker=null;}
function makePicker(target,x,y,table,keyCol,keyId,onDone){
removePicker();
const picker=document.createElement('div');picker.className='kt-nf-picker';picker.setAttribute('role','group');picker.setAttribute('aria-label','Choose a reaction');
kinds.forEach(([key,emoji,label])=>{const b=document.createElement('button');b.type='button';b.dataset.reaction=key;b.textContent=emoji;b.title=label;b.setAttribute('aria-label',label);picker.append(b);});
picker.style.left=Math.max(8,Math.min(x-135,innerWidth-270))+'px';
picker.style.top=Math.max(8,Math.min(y-65,innerHeight-62))+'px';
document.body.append(picker);activePicker=picker;
let choice=null;
const locate=(px,py)=>{const hit=document.elementFromPoint(px,py)?.closest('.kt-nf-picker [data-reaction]');choice=hit?.dataset.reaction||null;picker.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===hit));};
locate(x,y);
const move=e=>{if(e.pointerType==='touch')e.preventDefault();locate(e.clientX,e.clientY);};
const up=e=>{document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',cancel,true);locate(e.clientX,e.clientY);const selected=choice;removePicker();if(selected)onDone(table,keyCol,keyId,selected);};
const cancel=()=>{document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',cancel,true);removePicker();};
document.addEventListener('pointermove',move,{capture:true,passive:false});
document.addEventListener('pointerup',up,true);
document.addEventListener('pointercancel',cancel,true);
}
async function writeReaction(table,keyCol,keyId,reaction,button){
const previous=button?.textContent||'♡ React';
if(button){button.textContent=(kinds.find(k=>k[0]===reaction)?.[1]||'👍')+' React';button.disabled=true;button.setAttribute('aria-busy','true');}
try{
const {data:mine,error:readError}=await client.from(table).select('id,reaction').eq(keyCol,keyId).eq('user_id',me).maybeSingle();
if(readError)throw readError;
let result;
if(mine?.reaction===reaction)result=await client.from(table).delete().eq('id',mine.id);
else result=await client.from(table).upsert({[keyCol]:keyId,user_id:me,reaction},{onConflict:keyCol+',user_id'});
if(result.error)throw result.error;
await loadPosts();
}catch(error){if(button)button.textContent=previous;status(error.message||'Could not save reaction.',true);}
finally{if(button){button.disabled=false;button.removeAttribute('aria-busy');}}
}
function bindReact(btn,table,keyCol,keyId){
btn.classList.add('kt-nf-react-trigger');
let timer=null,longPressed=false,pointer=null;
btn.addEventListener('pointerdown',e=>{
if(e.button!==undefined&&e.button!==0)return;
pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
longPressed=false;clearTimeout(timer);
timer=setTimeout(()=>{
longPressed=true;
makePicker(btn,pointer.x,pointer.y,table,keyCol,keyId,(t,k,id,r)=>writeReaction(t,k,id,r,btn));
},400);
});
const stop=()=>{clearTimeout(timer);timer=null;};
btn.addEventListener('pointerup',stop);
btn.addEventListener('pointercancel',()=>{stop();removePicker();});
btn.addEventListener('contextmenu',e=>e.preventDefault());
btn.addEventListener('click',e=>{
if(longPressed){e.preventDefault();e.stopPropagation();longPressed=false;return;}
writeReaction(table,keyCol,keyId,'like',btn);
});
}
function initials(name){const parts=String(name||'K').trim().split(/\s+/).filter(Boolean);return (parts.length>1?parts[0][0]+parts[parts.length-1][0]:parts[0]?.slice(0,2)||'K').toUpperCase();}
async function syncMutualFriendship(otherId){
 const [own,reverse]=await Promise.all([
  client.from('kt_user_follows').select('id').eq('follower_id',me).eq('following_id',otherId).maybeSingle(),
  client.from('kt_user_follows').select('id').eq('follower_id',otherId).eq('following_id',me).maybeSingle()
 ]);
 if(own.error)throw own.error;if(reverse.error)throw reverse.error;
 const mutual=!!own.data&&!!reverse.data;
 const {data:existing,error:friendError}=await client.from('kt_friendships').select('id,status,requester_id,addressee_id').or('requester_id.eq.'+me+',addressee_id.eq.'+me);
 if(friendError)throw friendError;
 const pair=(existing||[]).find(x=>(x.requester_id===me&&x.addressee_id===otherId)||(x.requester_id===otherId&&x.addressee_id===me));
 if(mutual){
  if(pair){if(pair.status!=='accepted'){const {error}=await client.from('kt_friendships').update({status:'accepted',accepted_at:new Date().toISOString()}).eq('id',pair.id);if(error)throw error;}}
  else{const first=me<otherId?me:otherId,second=me<otherId?otherId:me;const {error}=await client.from('kt_friendships').insert({requester_id:first,addressee_id:second,status:'accepted',accepted_at:new Date().toISOString()});if(error)throw error;}
 }else if(pair){
  const {error}=await client.from('kt_friendships').delete().eq('id',pair.id);if(error)throw error;
 }
 return mutual;
}
async function openProfile(userId){
 if(!userId)return;
 const old=document.querySelector('.kt-nf-profile-overlay');old?.remove();
 const overlay=document.createElement('div');overlay.className='kt-nf-profile-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Community profile');
 const card=document.createElement('section');card.className='kt-nf-profile-card';card.innerHTML='<div class="kt-nf-muted">Loading profile…</div>';overlay.append(card);document.body.append(overlay);
 overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});
 try{
  const [posts,profileCounts,ownFollow,reverseFollow,nameMap]=await Promise.all([
   client.from('kt_newsfeed_posts').select('id,body,created_at').eq('author_id',userId).order('created_at',{ascending:false}).limit(10),
   client.rpc('kt_social_profile_counts',{p_user_id:userId}),
   client.from('kt_user_follows').select('id').eq('follower_id',me).eq('following_id',userId).maybeSingle(),
   client.from('kt_user_follows').select('id').eq('follower_id',userId).eq('following_id',me).maybeSingle(),
   namesFor([userId])
  ]);
  for(const result of [posts,profileCounts,ownFollow,reverseFollow])if(result.error)throw result.error;
  const name=nameMap.get(userId)||'KryntTrack User';
  const isFollowing=!!ownFollow.data&&userId!==me;
  const isFollowedByThem=!!reverseFollow.data;
  const isMutualFollow=isFollowing&&isFollowedByThem;
  const socialStats=profileCounts.data?.[0]||{};
  const friendCount=Number(socialStats.friends_count||0);
  const head=document.createElement('div');head.className='kt-nf-profile-head';
  const avatar=document.createElement('div');avatar.className='kt-nf-avatar';avatar.style.width='54px';avatar.style.height='54px';avatar.style.flexBasis='54px';avatar.textContent=initials(name);
  const copy=document.createElement('div');copy.style.flex='1';copy.innerHTML='<strong style="font-size:17px"></strong><div class="kt-nf-muted">KryntTrack member</div>';copy.querySelector('strong').textContent=name;
  const close=document.createElement('button');close.type='button';close.className='kt-nf-btn';close.textContent='Close';close.addEventListener('click',()=>overlay.remove());head.append(avatar,copy,close);
  const stats=document.createElement('div');stats.className='kt-nf-profile-stats';
  [['Posts',Number(socialStats.post_count||0)],['Followers',Number(socialStats.followers_count||0)],['Following',Number(socialStats.following_count||0)],['Friends',friendCount]].forEach(([label,value])=>{const el=document.createElement('div');el.className='kt-nf-profile-stat';const n=document.createElement('strong');n.textContent=String(value);const l=document.createElement('span');l.textContent=label;el.append(n,l);stats.append(el);});
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px';
  if(userId!==me){
   const follow=document.createElement('button');follow.type='button';follow.className='kt-nf-btn primary';follow.textContent=isFollowing?'Following · Unfollow':isFollowedByThem?'Follow back':'Follow';
   follow.addEventListener('click',async()=>{follow.disabled=true;try{const result=isFollowing?await client.from('kt_user_follows').delete().eq('follower_id',me).eq('following_id',userId):await client.from('kt_user_follows').insert({follower_id:me,following_id:userId});if(result.error)throw result.error;await syncMutualFriendship(userId);await openProfile(userId);}catch(error){status(error.message||'Could not update follow status.',true);follow.disabled=false;}});actions.append(follow);
   const message=document.createElement('button');message.type='button';message.className='kt-nf-btn';message.textContent='Message';message.disabled=!isMutualFollow;message.title=isMutualFollow?'Open private chat':'Follow each other to become friends and message';message.addEventListener('click',()=>{if(!isMutualFollow)return;overlay.remove();window.ktOpenFriendChat?.(userId,name);});actions.append(message);
  }else{const own=document.createElement('span');own.className='kt-nf-muted';own.textContent='This is your profile.';actions.append(own);}
  const postsTitle=document.createElement('h3');postsTitle.textContent='Latest posts';postsTitle.style.margin='10px 0 0';
  const list=document.createElement('div');
  if(!posts.data?.length){const empty=document.createElement('p');empty.className='kt-nf-muted';empty.textContent='No posts yet.';list.append(empty);}
  else posts.data.forEach(post=>{const item=document.createElement('article');item.className='kt-nf-profile-post';const body=document.createElement('div');body.textContent=post.body;const time=document.createElement('small');time.className='kt-nf-muted';time.textContent=timeLabel(post.created_at);item.append(body,time);list.append(item);});
  card.replaceChildren(head,stats,actions,postsTitle,list);
 }catch(error){card.textContent=error.message||'Could not load this profile.';}
}  const name=nameMap.get(userId)||'KryntTrack User';
  const isFollowing=!!ownFollow.data&&userId!==me;
  const isFollowedByThem=!!reverseFollow.data;
  const isMutualFollow=isFollowing&&isFollowedByThem;
  const socialStats=profileCounts.data?.[0]||{};
  const friendCount=Number(socialStats.friends_count||0);
  const head=document.createElement('div');head.className='kt-nf-profile-head';
  const avatar=document.createElement('div');avatar.className='kt-nf-avatar';avatar.style.width='54px';avatar.style.height='54px';avatar.style.flexBasis='54px';avatar.textContent=initials(name);
  const copy=document.createElement('div');copy.style.flex='1';copy.innerHTML='<strong style="font-size:17px"></strong><div class="kt-nf-muted">KryntTrack member</div>';copy.querySelector('strong').textContent=name;
  const close=document.createElement('button');close.type='button';close.className='kt-nf-btn';close.textContent='Close';close.addEventListener('click',()=>overlay.remove());head.append(avatar,copy,close);
  const stats=document.createElement('div');stats.className='kt-nf-profile-stats';
  [['Posts',Number(socialStats.post_count||0)],['Followers',Number(socialStats.followers_count||0)],['Following',Number(socialStats.following_count||0)],['Friends',friendCount]].forEach(([label,value])=>{const el=document.createElement('div');el.className='kt-nf-profile-stat';const n=document.createElement('strong');n.textContent=String(value);const l=document.createElement('span');l.textContent=label;el.append(n,l);stats.append(el);});
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px';
  if(userId!==me){
   const follow=document.createElement('button');follow.type='button';follow.className='kt-nf-btn primary';follow.textContent=isFollowing?'Following · Unfollow':isFollowedByThem?'Follow back':'Follow';
   follow.addEventListener('click',async()=>{follow.disabled=true;try{const result=isFollowing?await client.from('kt_user_follows').delete().eq('follower_id',me).eq('following_id',userId):await client.from('kt_user_follows').insert({follower_id:me,following_id:userId});if(result.error)throw result.error;await syncMutualFriendship(userId);await openProfile(userId);}catch(error){status(error.message||'Could not update follow status.',true);follow.disabled=false;}});actions.append(follow);
   const friendship=(friendships.data||[]).find(x=>(x.requester_id===me&&x.addressee_id===userId)||(x.requester_id===userId&&x.addressee_id===me));
   const isFriend=isMutualFollow||friendship?.status==='accepted';
   const incoming=friendship?.status==='pending'&&friendship.addressee_id===me;
   const outgoing=friendship?.status==='pending'&&friendship.requester_id===me;
   const friend=document.createElement('button');friend.type='button';friend.className='kt-nf-btn';
   friend.textContent=isFriend?'Friends':incoming?'Accept request':outgoing?'Request sent':'Add friend';
   friend.disabled=isFriend||outgoing;
   if(incoming)friend.addEventListener('click',async()=>{friend.disabled=true;const r=await client.from('kt_friendships').update({status:'accepted',accepted_at:new Date().toISOString()}).eq('id',friendship.id).eq('addressee_id',me);if(r.error){status(r.error.message,true);friend.disabled=false;return;}await openProfile(userId);});
   if(!friendship)friend.addEventListener('click',async()=>{friend.disabled=true;const r=await client.from('kt_friendships').insert({requester_id:me,addressee_id:userId,status:'pending'});if(r.error){status(r.error.message,true);friend.disabled=false;return;}await openProfile(userId);});
   const message=document.createElement('button');message.type='button';message.className='kt-nf-btn';message.textContent='Message';message.disabled=!isFriend;message.title=isFriend?'Open private chat':'Accept a friend request before messaging';message.addEventListener('click',()=>{if(!isFriend)return;overlay.remove();window.ktOpenFriendChat?.(userId,name);});actions.append(friend,message);
  }else{const own=document.createElement('span');own.className='kt-nf-muted';own.textContent='This is your profile.';actions.append(own);}
  const postsTitle=document.createElement('h3');postsTitle.textContent='Latest posts';postsTitle.style.margin='10px 0 0';
  const list=document.createElement('div');
  if(!posts.data?.length){const empty=document.createElement('p');empty.className='kt-nf-muted';empty.textContent='No posts yet.';list.append(empty);}
  else posts.data.forEach(post=>{const item=document.createElement('article');item.className='kt-nf-profile-post';const body=document.createElement('div');body.textContent=post.body;const time=document.createElement('small');time.className='kt-nf-muted';time.textContent=timeLabel(post.created_at);item.append(body,time);list.append(item);});
  card.replaceChildren(head,stats,actions,postsTitle,list);
 }catch(error){card.textContent=error.message||'Could not load this profile.';}
}

window.ktOpenCommunityProfile=userId=>openProfile(userId);
function timeLabel(value){return new Date(value).toLocaleString('en-PH',{dateStyle:'medium',timeStyle:'short'});}
function addCounts(holder,rows,key){const total=rows.length;if(!total)return;const summary=document.createElement('span');summary.className='kt-nf-count';const unique=[...new Set(rows.map(r=>r.reaction))].map(k=>kinds.find(x=>x[0]===k)?.[1]||'');summary.textContent=unique.join(' ')+'  '+total+' '+(total===1?'reaction':'reactions');holder.append(summary);}
async function loadPosts(){
if(loading||!me)return;loading=true;const box=$('ktNfPosts');
try{
const {data:posts,error}=await client.from('kt_newsfeed_posts').select('id,author_id,body,created_at').order('created_at',{ascending:false}).limit(50);
if(error)throw error;
const ids=(posts||[]).map(p=>p.id);
const [cr,pr]=await Promise.all([
ids.length?client.from('kt_newsfeed_comments').select('id,post_id,parent_comment_id,author_id,body,created_at').in('post_id',ids).order('created_at',{ascending:true}):Promise.resolve({data:[],error:null}),
ids.length?client.from('kt_newsfeed_reactions').select('id,post_id,user_id,reaction').in('post_id',ids):Promise.resolve({data:[],error:null})
]);
if(cr.error)throw cr.error;if(pr.error)throw pr.error;
const comments=cr.data||[],postReacts=pr.data||[],commentIds=comments.map(c=>c.id);
const {data:commentReacts,error:cre}=commentIds.length?await client.from('kt_newsfeed_comment_reactions').select('id,comment_id,user_id,reaction').in('comment_id',commentIds):{data:[],error:null};
if(cre)throw cre;
const userIds=[...new Set([...(posts||[]).map(p=>p.author_id),...comments.map(c=>c.author_id)])],names=await namesFor(userIds);
box.replaceChildren();
if(!posts?.length){const empty=document.createElement('div');empty.className='kt-nf-compose kt-nf-muted';empty.textContent='No posts yet. Be the first to share something!';box.append(empty);return;}
posts.forEach(p=>{
const card=document.createElement('article');card.className='kt-nf-post';card.dataset.postId=p.id;
const head=document.createElement('header');head.className='kt-nf-post-head';
const authorName=names.get(p.author_id)||'KryntTrack User';
const avatar=document.createElement('div');avatar.className='kt-nf-avatar';avatar.textContent=initials(authorName);
const authorLine=document.createElement('div');authorLine.className='kt-nf-author-line';
const author=document.createElement('button');author.type='button';author.className='kt-nf-author kt-nf-author-button';author.textContent=authorName;author.addEventListener('click',()=>openProfile(p.author_id));const authorBadge=document.createElement('span');authorBadge.className='kt-role-badge kt-role-'+String(roleCache.get(p.author_id)||'User').toLowerCase();authorBadge.textContent=roleCache.get(p.author_id)||'User';
const date=document.createElement('time');date.className='kt-nf-post-time';date.dateTime=p.created_at;date.textContent=timeLabel(p.created_at);
authorLine.append(author,authorBadge,date);const more=document.createElement('span');more.className='kt-nf-more';more.textContent='· · ·';head.append(avatar,authorLine,more);
const body=document.createElement('div');body.className='kt-nf-body';body.textContent=p.body;
const pg=postReacts.filter(r=>r.post_id===p.id),counts=document.createElement('div');counts.className='kt-nf-counts';addCounts(counts,pg);
const actions=document.createElement('div');actions.className='kt-nf-actions';
const react=document.createElement('button');react.type='button';react.className='kt-nf-btn';const own=pg.find(r=>r.user_id===me);react.textContent=(own?kinds.find(k=>k[0]===own.reaction)?.[1]:'♡')+' React';bindReact(react,'kt_newsfeed_reactions','post_id',p.id);
const commentToggle=document.createElement('button');commentToggle.type='button';commentToggle.className='kt-nf-btn';const postComments=comments.filter(c=>c.post_id===p.id);commentToggle.textContent='▢ Comment'+(postComments.length?' ('+postComments.length+')':'');commentToggle.setAttribute('aria-label',postComments.length+' comments');actions.append(react,commentToggle);
const commentsArea=document.createElement('section');commentsArea.className='kt-nf-comments';
const list=document.createElement('div');list.className='kt-nf-comment-list';
postComments.forEach(c=>{
const item=document.createElement('div');item.className='kt-nf-comment'+(c.parent_comment_id?' reply':'');
const top=document.createElement('div');top.className='kt-nf-comment-top';
const who=document.createElement('button');who.type='button';who.className='kt-nf-author-button';who.textContent=names.get(c.author_id)||'KryntTrack User';who.addEventListener('click',()=>openProfile(c.author_id));const whoBadge=document.createElement('span');whoBadge.className='kt-role-badge kt-role-'+String(roleCache.get(c.author_id)||'User').toLowerCase();whoBadge.textContent=roleCache.get(c.author_id)||'User';
const txt=document.createElement('span');txt.className='kt-nf-comment-text';txt.textContent=c.body;top.append(who,whoBadge,txt);
const cg=(commentReacts||[]).filter(r=>r.comment_id===c.id),tools=document.createElement('div');tools.className='kt-nf-comment-tools';
const rb=document.createElement('button');rb.type='button';rb.className='kt-nf-btn';const mine=cg.find(r=>r.user_id===me);rb.textContent=(mine?kinds.find(k=>k[0]===mine.reaction)?.[1]:'♡')+' React';bindReact(rb,'kt_newsfeed_comment_reactions','comment_id',c.id);
const reply=document.createElement('button');reply.type='button';reply.className='kt-nf-btn';reply.textContent='Reply';tools.append(rb,reply);
const cc=document.createElement('div');cc.className='kt-nf-comment-reactions';addCounts(cc,cg);
const rf=document.createElement('form');rf.className='kt-nf-comment-form';rf.hidden=true;
const ri=document.createElement('input');ri.className='kt-nf-input';ri.maxLength=1000;ri.placeholder='Reply to '+(names.get(c.author_id)||'this user')+'…';ri.required=true;
const rs=document.createElement('button');rs.type='submit';rs.className='kt-nf-btn primary';rs.textContent='Send';
rf.append(ri,rs);reply.addEventListener('click',()=>{rf.hidden=!rf.hidden;if(!rf.hidden)ri.focus();});
rf.addEventListener('submit',async e=>{e.preventDefault();const value=ri.value.trim();if(!value)return;rs.disabled=true;const {error}=await client.from('kt_newsfeed_comments').insert({post_id:p.id,parent_comment_id:c.id,author_id:me,body:value});rs.disabled=false;if(error){status(error.message,true);return;}await loadPosts();});
item.append(top,tools,cc,rf);list.append(item);
});
const form=document.createElement('form');form.className='kt-nf-comment-form';form.hidden=true;
const input=document.createElement('input');input.className='kt-nf-input';input.maxLength=1000;input.placeholder='Add a comment…';input.required=true;
const send=document.createElement('button');send.type='submit';send.className='kt-nf-btn primary';send.textContent='Send';form.append(input,send);
commentToggle.addEventListener('click',()=>{commentsArea.classList.toggle('open');form.hidden=!form.hidden;if(!form.hidden)input.focus();});
form.addEventListener('submit',async e=>{e.preventDefault();const value=input.value.trim();if(!value)return;send.disabled=true;const {error}=await client.from('kt_newsfeed_comments').insert({post_id:p.id,author_id:me,body:value});send.disabled=false;if(error){status(error.message,true);return;}await loadPosts();});
commentsArea.append(list,form);card.append(head,body,counts,actions,commentsArea);box.append(card);
});
}catch(e){box.textContent=e.message||'Could not load the newsfeed.';}
finally{loading=false;if(pendingNotificationPostId){const target=pendingNotificationPostId;pendingNotificationPostId=null;const targetCard=document.querySelector('.kt-nf-post[data-post-id="'+CSS.escape(target)+'"]');if(targetCard)targetCard.scrollIntoView({behavior:'smooth',block:'center'});}}
}
$('ktNfComposer').addEventListener('submit',async e=>{e.preventDefault();const body=$('ktNfPostBody').value.trim();if(!body)return;const b=$('ktNfPostButton');b.disabled=true;const {error}=await client.from('kt_newsfeed_posts').insert({author_id:me,body});b.disabled=false;if(error){status(error.message||'Post could not be published.',true);return;}$('ktNfPostBody').value='';status('Your post is shared.');await loadPosts();});
(async()=>{
const {data,error}=await client.auth.getUser();
if(error||!data?.user){$('ktNfComposer').hidden=true;$('ktNfPosts').textContent='Please sign in to use the Newsfeed.';return;}
me=data.user.id;await loadPosts();
channel=client.channel('kt-newsfeed-live-'+me)
.on('postgres_changes',{event:'*',schema:'public',table:'kt_newsfeed_posts'},loadPosts)
.on('postgres_changes',{event:'*',schema:'public',table:'kt_newsfeed_comments'},loadPosts)
.on('postgres_changes',{event:'*',schema:'public',table:'kt_newsfeed_reactions'},loadPosts)
.on('postgres_changes',{event:'*',schema:'public',table:'kt_newsfeed_comment_reactions'},loadPosts).subscribe();
})();
window.addEventListener('krynttrack:entitlement-updated',event=>{if(me&&event.detail?.role)roleCache.set(me,event.detail.role);});
window.addEventListener('krynttrack:open-notification-target',event=>{const target=event.detail;if(target?.type==='post'&&target.id){pendingNotificationPostId=target.id;loadPosts();}});
window.addEventListener('beforeunload',()=>{removePicker();if(channel)client.removeChannel(channel);});
})();