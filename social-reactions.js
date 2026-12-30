/* KRYNTTRACK CHAT REACTIONS — LONG PRESS + SLIDE-TO-SELECT */
(() => {
'use strict';
const client=window.KryntAuth?.client;if(!client)return;
const kinds=[['heart','❤️','Heart'],['haha','😂','Haha'],['wow','😮','Wow'],['sad','😢','Sad'],['angry','😡','Angry'],['like','👍','Like']];
const style=document.createElement('style');
style.textContent=`
.kt-chat-reaction-row{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}
.kt-chat-reaction-chip{border:1px solid rgba(168,85,247,.25);border-radius:18px;padding:3px 8px;background:rgba(168,85,247,.1);color:inherit;font-size:11px;cursor:pointer}
.kt-chat-reaction-chip.selected{border-color:#c084fc;background:rgba(168,85,247,.28)}
.kt-chat-action-menu{position:fixed;z-index:100000;display:flex;align-items:center;gap:5px;flex-wrap:nowrap;max-width:calc(100vw - 16px);padding:8px;background:#171020;border:1px solid #68428a;border-radius:26px;box-shadow:0 12px 35px #0009;touch-action:none;user-select:none;-webkit-user-select:none}
.kt-chat-action-menu button{width:38px;height:38px;flex:0 0 38px;border:0;border-radius:50%;padding:0;background:#2a1b38;color:#fff;font-size:22px;touch-action:none;transition:transform .08s ease,background .08s ease}
.kt-chat-action-menu button.active{transform:translateY(-9px) scale(1.2);background:#63378b}
.kt-chat-action-menu .kt-chat-reply-option{width:auto;flex:0 0 auto;border-radius:18px;padding:0 10px;font-size:12px;font-weight:700}
.kt-fc-hidden-reply,.kt-global-hidden-reply{display:none!important}
#ktGlobalMessages [data-message-id],#ktFcMessages [data-message-id]{touch-action:none;-webkit-user-select:none;user-select:none}
`;
document.head.append(style);
let menu=null,holdTimer=null,activeNode=null,activeBox=null,me=null,realtime=null,dragSelecting=false,holdPointerId=null;
const tableFor=box=>box.id==='ktGlobalMessages'?'kt_global_chat_reactions':'kt_friend_chat_reactions';
const getBubble=node=>node?.closest('[data-message-id]');
function closeMenu(){menu?.remove();menu=null;activeNode=null;activeBox=null;dragSelecting=false;holdPointerId=null;}
async function updateReactions(box,bubble){
if(!me||!bubble?.dataset.messageId||bubble.dataset.messageId.startsWith('pending-'))return;
const table=tableFor(box),{data,error}=await client.from(table).select('id,user_id,reaction').eq('message_id',bubble.dataset.messageId);
if(error)return;
let row=bubble.querySelector('.kt-chat-reaction-row');
if(!row){row=document.createElement('div');row.className='kt-chat-reaction-row';bubble.append(row);}
row.replaceChildren();
kinds.forEach(([key,emoji,label])=>{
const group=(data||[]).filter(x=>x.reaction===key);if(!group.length)return;
const b=document.createElement('button');b.type='button';b.className='kt-chat-reaction-chip'+(group.some(x=>x.user_id===me)?' selected':'');b.textContent=emoji+' '+group.length;b.title=label;
b.addEventListener('click',()=>toggle(box,bubble,key));row.append(b);
});
}
async function toggle(box,bubble,reaction){
if(!me||!bubble?.dataset.messageId)return;
const table=tableFor(box);
const {data:mine,error:readError}=await client.from(table).select('id,reaction').eq('message_id',bubble.dataset.messageId).eq('user_id',me).maybeSingle();
if(readError){console.warn('Chat reaction lookup failed:',readError);return;}
let result;
if(mine?.reaction===reaction)result=await client.from(table).delete().eq('id',mine.id);
else result=await client.from(table).upsert({message_id:bubble.dataset.messageId,user_id:me,reaction},{onConflict:'message_id,user_id'});
if(result.error){console.warn('Chat reaction failed:',result.error);return;}
await updateReactions(box,bubble);
}
function showMenu(box,bubble,x,y){
if(!me||!bubble)return;
closeMenu();activeNode=bubble;activeBox=box;dragSelecting=true;
menu=document.createElement('div');menu.className='kt-chat-action-menu';menu.setAttribute('role','group');menu.setAttribute('aria-label','Choose a reaction or reply');
const reply=document.createElement('button');reply.type='button';reply.className='kt-chat-reply-option';reply.textContent='Reply';
reply.addEventListener('click',()=>{bubble.querySelector('.kt-fc-hidden-reply,.kt-global-hidden-reply')?.click();closeMenu();});
menu.append(reply);
kinds.forEach(([key,emoji,label])=>{const b=document.createElement('button');b.type='button';b.dataset.reaction=key;b.textContent=emoji;b.title=label;b.setAttribute('aria-label',label);menu.append(b);});
document.body.append(menu);
const width=menu.getBoundingClientRect().width,height=menu.getBoundingClientRect().height;
menu.style.left=Math.max(8,Math.min(x-width/2,innerWidth-width-8))+'px';
menu.style.top=Math.max(8,Math.min(y-height-18,innerHeight-height-8))+'px';
}
function selectDraggedReaction(e){
if(!menu||!dragSelecting)return;
const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.kt-chat-action-menu [data-reaction]');
menu.querySelectorAll('[data-reaction]').forEach(b=>b.classList.toggle('active',b===target));
}
function setup(box){
const scan=()=>box.querySelectorAll('[data-message-id]').forEach(b=>{
if(b.dataset.reactionsReady)return;
b.dataset.reactionsReady='1';b.style.touchAction='none';updateReactions(box,b);
});
new MutationObserver(scan).observe(box,{childList:true,subtree:true});scan();
box.addEventListener('pointerdown',e=>{
const b=getBubble(e.target);
if(!b||e.target.closest('button,input,textarea,a'))return;
if(e.pointerType==='mouse'&&e.button!==0)return;
clearTimeout(holdTimer);holdPointerId=e.pointerId;
const x=e.clientX,y=e.clientY;
holdTimer=setTimeout(()=>{holdTimer=null;showMenu(box,b,x,y);},500);
});
box.addEventListener('pointermove',e=>{if(holdTimer&&holdPointerId===e.pointerId){/* Keep the hold active while the finger slides. */}});
['pointerup','pointercancel','scroll'].forEach(type=>box.addEventListener(type,()=>{if(holdTimer){clearTimeout(holdTimer);holdTimer=null;}},{passive:true}));
box.addEventListener('contextmenu',e=>{const b=getBubble(e.target);if(!b)return;e.preventDefault();showMenu(box,b,e.clientX,e.clientY);});
}
function finishDrag(e){
if(!menu||!dragSelecting)return;
const hit=document.elementFromPoint(e.clientX,e.clientY);
const reply=hit?.closest('.kt-chat-reply-option');
const target=hit?.closest('.kt-chat-action-menu [data-reaction]');
const key=target?.dataset.reaction,box=activeBox,bubble=activeNode;
if(reply&&bubble)bubble.querySelector('.kt-fc-hidden-reply,.kt-global-hidden-reply')?.click();
closeMenu();
if(key&&box&&bubble)toggle(box,bubble,key);
}
(async()=>{
const {data}=await client.auth.getUser();me=data?.user?.id||null;if(!me)return;
['ktGlobalMessages','ktFcMessages'].forEach(id=>{const box=document.getElementById(id);if(box)setup(box);});
realtime=client.channel('kt-chat-reactions-live-'+me)
.on('postgres_changes',{event:'*',schema:'public',table:'kt_global_chat_reactions'},p=>refreshBox('ktGlobalMessages',p.new?.message_id||p.old?.message_id))
.on('postgres_changes',{event:'*',schema:'public',table:'kt_friend_chat_reactions'},p=>refreshBox('ktFcMessages',p.new?.message_id||p.old?.message_id))
.subscribe();
})();
function refreshBox(id,messageId){const box=document.getElementById(id);if(!box||!messageId)return;const bubble=[...box.querySelectorAll('[data-message-id]')].find(b=>b.dataset.messageId===messageId);if(bubble)updateReactions(box,bubble);}
document.addEventListener('pointermove',selectDraggedReaction,{capture:true,passive:true});
document.addEventListener('pointerup',finishDrag,true);
document.addEventListener('pointercancel',()=>{if(menu)closeMenu();},true);
document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)&&!dragSelecting)closeMenu();},true);
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.addEventListener('beforeunload',()=>{clearTimeout(holdTimer);if(realtime)client.removeChannel(realtime);});
})();