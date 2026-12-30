/* KRYNTTRACK CHAT REACTIONS + LONG-PRESS REPLY */
(() => {
'use strict';
const client=window.KryntAuth?.client;if(!client)return;
const kinds=[['heart','❤️','Heart'],['haha','😂','Haha'],['wow','😮','Wow'],['sad','😢','Sad'],['angry','😡','Angry'],['like','👍','Like']];
const style=document.createElement('style');style.textContent=`
.kt-chat-reaction-row{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}
.kt-chat-reaction-chip{border:1px solid rgba(168,85,247,.25);border-radius:18px;padding:3px 8px;background:rgba(168,85,247,.1);color:inherit;font-size:11px;cursor:pointer}
.kt-chat-reaction-chip.selected{border-color:#c084fc;background:rgba(168,85,247,.28)}
.kt-chat-action-menu{position:fixed;z-index:100000;display:flex;gap:5px;flex-wrap:wrap;max-width:min(330px,calc(100vw - 24px));padding:9px;background:#171020;border:1px solid #68428a;border-radius:13px;box-shadow:0 12px 35px #0009}
.kt-chat-action-menu button{border:0;border-radius:8px;padding:7px 9px;background:#2a1b38;color:#fff;font-size:13px}
.kt-chat-action-menu .kt-chat-reply-option{font-size:12px;font-weight:700}
.kt-fc-hidden-reply,.kt-global-hidden-reply{display:none!important}
`;document.head.append(style);
let menu=null,holdTimer=null,activeNode=null,me=null;
const tableFor=box=>box.id==='ktGlobalMessages'?'kt_global_chat_reactions':'kt_friend_chat_reactions';
const getBubble=node=>node?.closest('[data-message-id]');
function closeMenu(){menu?.remove();menu=null;activeNode=null;}
async function updateReactions(box,bubble){if(!me||!bubble?.dataset.messageId||bubble.dataset.messageId.startsWith('pending-'))return;const table=tableFor(box);const {data,error}=await client.from(table).select('id,user_id,reaction').eq('message_id',bubble.dataset.messageId);if(error)return;let row=bubble.querySelector('.kt-chat-reaction-row');if(!row){row=document.createElement('div');row.className='kt-chat-reaction-row';bubble.append(row);}row.replaceChildren();kinds.forEach(([key,emoji,label])=>{const group=(data||[]).filter(x=>x.reaction===key);if(!group.length)return;const b=document.createElement('button');b.type='button';b.className='kt-chat-reaction-chip'+(group.some(x=>x.user_id===me)?' selected':'');b.textContent=emoji+' '+group.length;b.title=label;b.addEventListener('click',()=>toggle(box,bubble,key,group.find(x=>x.user_id===me)));row.append(b);});}
async function toggle(box,bubble,reaction,existing){const table=tableFor(box);const {data:mine}=await client.from(table).select('id,reaction').eq('message_id',bubble.dataset.messageId).eq('user_id',me).maybeSingle();let result;if(mine?.reaction===reaction)result=await client.from(table).delete().eq('id',mine.id);else result=await client.from(table).upsert({message_id:bubble.dataset.messageId,user_id:me,reaction},{onConflict:'message_id,user_id'});if(result.error){console.warn('Chat reaction failed:',result.error);return;}await updateReactions(box,bubble);}
function showMenu(box,bubble,x,y){if(!me||!bubble)return;closeMenu();activeNode=bubble;menu=document.createElement('div');menu.className='kt-chat-action-menu';menu.style.left=Math.max(8,Math.min(x,innerWidth-340))+'px';menu.style.top=Math.max(8,Math.min(y,innerHeight-90))+'px';const reply=document.createElement('button');reply.className='kt-chat-reply-option';reply.textContent='Reply';reply.addEventListener('click',()=>{bubble.querySelector('.kt-fc-hidden-reply,.kt-global-hidden-reply')?.click();closeMenu();});menu.append(reply);kinds.forEach(([key,emoji,label])=>{const b=document.createElement('button');b.type='button';b.textContent=emoji;b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',async()=>{await toggle(box,bubble,key,null);closeMenu();});menu.append(b);});document.body.append(menu);}
function setup(box){const scan=()=>box.querySelectorAll('[data-message-id]').forEach(b=>{if(b.dataset.reactionsReady)return;b.dataset.reactionsReady='1';updateReactions(box,b);});new MutationObserver(scan).observe(box,{childList:true,subtree:true});scan();box.addEventListener('pointerdown',e=>{const b=getBubble(e.target);if(!b||e.target.closest('button,input,textarea'))return;clearTimeout(holdTimer);holdTimer=setTimeout(()=>showMenu(box,b,e.clientX,e.clientY),550);});['pointerup','pointerleave','pointercancel','scroll'].forEach(type=>box.addEventListener(type,()=>clearTimeout(holdTimer),{passive:true}));box.addEventListener('contextmenu',e=>{const b=getBubble(e.target);if(!b)return;e.preventDefault();showMenu(box,b,e.clientX,e.clientY);});}
(async()=>{const {data}=await client.auth.getUser();me=data?.user?.id||null;if(!me)return;['ktGlobalMessages','ktFcMessages'].forEach(id=>{const box=document.getElementById(id);if(box)setup(box);});})();
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target))closeMenu();});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
})();