(()=>{"use strict";
const launch=document.getElementById("kryntChatLaunch"),grid=document.getElementById("ktSkinGrid"),lockedGrid=document.getElementById("ktSkinLockedGrid");
if(!launch||!grid||!lockedGrid)return;
const key="kt-super-krynt-skin-"+(sessionStorage.getItem("kryntTrackUsername")||"guest").toLowerCase();
const iron='<svg viewBox="0 0 100 112" role="img" aria-label="Iron Krynt red and gold armored superhero"><defs><linearGradient id="ik-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff6258"/><stop offset=".48" stop-color="#c51d27"/><stop offset="1" stop-color="#650b18"/></linearGradient><linearGradient id="ik-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2a6"/><stop offset=".48" stop-color="#e5ae37"/><stop offset="1" stop-color="#986016"/></linearGradient><linearGradient id="ik-glass" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e8ffff"/><stop offset="1" stop-color="#59c9ef"/></linearGradient></defs><path d="M31 49 12 54 4 91 12 99 29 84 39 62M69 49 88 54 96 91 88 99 71 84 61 62" fill="url(#ik-red)" stroke="#f2c45b" stroke-width="2.8"/><path d="m14 59 12 2-3 20-12 9ZM86 59l-12 2 3 20 12 9Z" fill="url(#ik-gold)"/><path d="M50 4 68 13 74 28 69 45 59 54H41L31 45 26 28 32 13Z" fill="url(#ik-red)" stroke="#e6b344" stroke-width="3"/><path d="m32 17 18-8 18 8-5 8H37Z" fill="url(#ik-gold)" stroke="#9a641c" stroke-width="1.5"/><path d="m31 29 15 2-3 8H29ZM69 29l-15 2 3 8h14Z" fill="url(#ik-glass)" stroke="#f6d36e" stroke-width="1.8"/><path d="m27 42 13 8h20l13-8-4 12-10 8H41l-10-8Z" fill="url(#ik-gold)" stroke="#8e5b1c" stroke-width="2"/><path d="M29 53 50 59 71 53 79 69 69 89 50 97 31 89 21 69Z" fill="url(#ik-red)" stroke="#e8b94e" stroke-width="3"/><path d="m28 57 13 5-3 20-11-10ZM72 57l-13 5 3 20 11-10Z" fill="url(#ik-gold)" stroke="#9c681e" stroke-width="1.5"/><path d="m39 61 11 4 11-4 4 13-15 13-15-13Z" fill="url(#ik-gold)" stroke="#fff0a0" stroke-width="2"/><circle cx="50" cy="72" r="9" fill="#fff4c2" stroke="#f7d66b" stroke-width="2"/><path d="M45 67h10v10H45Z" fill="#8b35d6"/><path d="m50 67 5 5-5 5-5-5Z" fill="#fff"/><path d="m34 87-4 18h15l5-11M66 87l4 18H55l-5-11" fill="url(#ik-red)" stroke="#e8b94e" stroke-width="2.5"/><path d="m30 101 14 1-1 7H26ZM70 101l-14 1 1 7h17Z" fill="url(#ik-gold)"/></svg>';
const lockedNames=["Hulk Krynt","Captain Krynt","Avenger Krynt","Thor Krynt","Spider Krynt","Shadow Hero"];
const shadow='<svg viewBox="0 0 100 112" aria-hidden="true"><path d="M50 5 68 16 72 39 63 53 77 68 69 108H31L23 68 37 53 28 39 32 16Z" fill="#050507"/><path d="M32 18 50 9 68 18 65 40 58 49H42L35 40Z" fill="#050507"/><path d="M25 69 12 91 24 97 34 82M75 69 88 91 76 97 66 82" fill="#050507"/></svg>';
let selected=localStorage.getItem(key)==="iron"?"iron":"theme";
function themeSkin(){return document.body.dataset.theme==="pink"?"female":"male"}
function currentSkin(){return selected==="iron"?"iron":themeSkin()}
function currentSvg(){if(selected==="iron")return iron;return launch.querySelector(themeSkin()==="female"?".super-krynt-female-svg":".super-krynt-male-svg")?.outerHTML||""}
function equipIron(){selected="iron";localStorage.setItem(key,"iron");apply()}
function apply(){
 const skin=currentSkin();
 launch.dataset.kryntSkin=skin;
 launch.querySelectorAll(".iron-krynt-live").forEach(x=>x.remove());
 if(skin==="iron"){const holder=document.createElement("span");holder.className="iron-krynt-live";holder.innerHTML=iron;launch.append(holder)}
 const current=document.getElementById("ktSkinCurrent");
 if(current)current.textContent=skin==="iron"?"Iron Krynt equipped":"Default "+(skin==="female"?"Female":"Male")+" · follows active theme";
 const preview=document.getElementById("ktSkinHeroPreview");if(preview)preview.innerHTML=currentSvg();
 render();
}
function render(){
 grid.innerHTML='<article class="kt-skin-card theme-skin-card"><div class="kt-skin-art">'+(themeSkin()==="female"?(launch.querySelector(".super-krynt-female-svg")?.outerHTML||""): (launch.querySelector(".super-krynt-male-svg")?.outerHTML||""))+'</div><h4>'+(themeSkin()==="female"?"Default Female":"Default Male")+'</h4><p>Automatically equipped to match your active '+(themeSkin()==="female"?"Pink":"Purple")+' Theme.</p><button type="button" disabled>✓ Theme default</button></article>'+
 '<article class="kt-skin-card '+(selected==="iron"?"selected":"")+'"><div class="kt-skin-art">'+iron+'</div><h4>Iron Krynt</h4><p>Red-and-gold armored hero suit with a glowing Krynt-logo arc reactor.</p><button type="button" data-equip-iron>'+(selected==="iron"?"✓ Equipped":"Equip skin")+'</button></article>';
 lockedGrid.innerHTML=lockedNames.map(n=>'<article class="kt-skin-card locked"><div class="kt-skin-art">'+shadow+'</div><h4>'+n+'</h4><p>Upcoming hero · Not yet available</p><button type="button" disabled>🔒 Coming soon</button></article>').join("");
}
grid.addEventListener("click",e=>{if(e.target.closest("[data-equip-iron]"))equipIron()});
new MutationObserver(()=>{if(selected!=="iron")apply()}).observe(document.body,{attributes:true,attributeFilter:["data-theme"]});
apply();
})();