(()=>{"use strict";
const launch=document.getElementById("kryntChatLaunch");
const grid=document.getElementById("ktSkinGrid");
const preview=document.getElementById("ktSkinHeroPreview");
const lockedGrid=document.getElementById("ktSkinLockedGrid");
if(!launch||!grid)return;
// Preserve clean source templates before the live assistant is replaced.
const defaultTemplates={
 male:launch.querySelector(".super-krynt-male-svg")?.cloneNode(true),
 female:launch.querySelector(".super-krynt-female-svg")?.cloneNode(true)
};
const spider="<svg viewBox='0 0 120 150'><path d='M43 8 60 3 77 8 89 22 87 49 75 63 60 68 45 63 33 49 31 22Z' fill='#c51f32' stroke='#f3c7c9' stroke-width='2.5'/><path d='M40 27 52 25 57 37 45 43 35 37ZM80 27 68 25 63 37 75 43 85 37Z' fill='#f5f7ff' stroke='#202c49' stroke-width='2'/><path d='M48 65 60 72 72 65 82 72 91 99 81 119 60 128 39 119 29 99 38 72Z' fill='#1554a5' stroke='#b8d9ff' stroke-width='2.5'/><path d='M38 73 24 69 12 84 17 108 31 112 43 91ZM82 73 96 69 108 84 103 108 89 112 77 91Z' fill='#c51f32' stroke='#f3c7c9' stroke-width='2.5'/><path d='M48 69 60 80 72 69 79 91 60 104 41 91Z' fill='#c51f32' stroke='#f3c7c9' stroke-width='2'/><path d='M60 79 66 87 60 96 54 87Z' fill='#f4d5df' stroke='#fff' stroke-width='1.5'/><path d='M60 4v47M33 22l27 29 27-29M31 36l29 15 29-15M38 64 60 51l22 13M60 51 42 72l18 20 18-20-18-21M29 86l31 6 31-6M39 119l21-27 21 27M60 92v35' fill='none' stroke='#e9f2ff' stroke-width='1'/></svg>";
const key="kt-super-krynt-skin-"+(window.KryntAuthUserId||"guest");
const iron="<svg viewBox=\"0 0 120 150\" role=\"img\" aria-label=\"Iron Krynt advanced red and gold armored superhero suit\">\n<defs>\n <linearGradient id=\"ik-red\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#ff766d\"/><stop offset=\".28\" stop-color=\"#df3038\"/><stop offset=\".7\" stop-color=\"#981522\"/><stop offset=\"1\" stop-color=\"#4b0912\"/></linearGradient>\n <linearGradient id=\"ik-gold\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff4bd\"/><stop offset=\".35\" stop-color=\"#f5c653\"/><stop offset=\".72\" stop-color=\"#b87920\"/><stop offset=\"1\" stop-color=\"#68400e\"/></linearGradient>\n <linearGradient id=\"ik-glow\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop stop-color=\"#fff\"/><stop offset=\".45\" stop-color=\"#a9f7ff\"/><stop offset=\"1\" stop-color=\"#36a9ff\"/></linearGradient>\n <linearGradient id=\"ik-dark\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#6e1720\"/><stop offset=\"1\" stop-color=\"#24070c\"/></linearGradient>\n</defs>\n<!-- helmet -->\n<path d=\"M39 8 60 3 81 8 94 24 90 49 78 64 60 70 42 64 30 49 26 24Z\" fill=\"url(#ik-red)\" stroke=\"#f4c45d\" stroke-width=\"3\"/>\n<path d=\"m31 22 13-12 16-4 16 4 13 12-8 7H39Z\" fill=\"url(#ik-gold)\" stroke=\"#7e4b12\" stroke-width=\"1.5\"/>\n<path d=\"m31 31 25 2-5 12H29ZM89 31l-25 2 5 12h22Z\" fill=\"url(#ik-glow)\" stroke=\"#ffe9a0\" stroke-width=\"2\"/>\n<path d=\"m29 49 13 8 18 3 18-3 13-8-9 14-22 9-22-9Z\" fill=\"url(#ik-gold)\" stroke=\"#6d4315\" stroke-width=\"2\"/>\n<path d=\"M50 59h20\" stroke=\"#fff0b0\" stroke-width=\"1.5\"/>\n<!-- neck -->\n<path d=\"M48 65 46 73 60 80 74 73 72 65Z\" fill=\"url(#ik-dark)\" stroke=\"#dca63f\" stroke-width=\"2\"/>\n<!-- shoulders and arms -->\n<path d=\"M39 72 24 69 12 82 16 104 31 109 43 92Z M81 72 96 69 108 82 104 104 89 109 77 92Z\" fill=\"url(#ik-red)\" stroke=\"#f0bf50\" stroke-width=\"2.5\"/>\n<path d=\"m23 76 13-2-5 20-13 2ZM97 76l-13-2 5 20 13 2Z\" fill=\"url(#ik-gold)\" stroke=\"#704716\" stroke-width=\"1.5\"/>\n<path d=\"m15 99 17-3 4 15-10 10-12-7ZM105 99l-17-3-4 15 10 10 12-7Z\" fill=\"url(#ik-red)\" stroke=\"#e9bd55\" stroke-width=\"2\"/>\n<path d=\"m18 105 12-3 3 9-9 8-7-5ZM102 105l-12-3-3 9 9 8 7-5Z\" fill=\"url(#ik-gold)\"/>\n<!-- torso armor -->\n<path d=\"M40 72 60 80 80 72 91 91 82 119 60 130 38 119 29 91Z\" fill=\"url(#ik-red)\" stroke=\"#f5c95d\" stroke-width=\"3\"/>\n<path d=\"m39 78 21 8 21-8 5 14-8 7-18-5-18 5-8-7Z\" fill=\"url(#ik-gold)\" stroke=\"#744817\" stroke-width=\"1.5\"/>\n<path d=\"m38 101 12-6 10 4 10-4 12 6-4 17-18 8-18-8Z\" fill=\"url(#ik-dark)\" stroke=\"#f1c45a\" stroke-width=\"2\"/>\n<path d=\"m47 91 13-5 13 5-3 17-10 9-10-9Z\" fill=\"#5b111a\" stroke=\"#e8b64a\" stroke-width=\"2\"/>\n<circle cx=\"60\" cy=\"99\" r=\"10\" fill=\"#f9e6a0\" stroke=\"#fff4c5\" stroke-width=\"2.5\"/>\n<circle cx=\"60\" cy=\"99\" r=\"7\" fill=\"url(#ik-glow)\"/>\n<path d=\"m60 93 4 6-4 6-4-6Z\" fill=\"#fff\"/>\n<!-- waist, legs -->\n<path d=\"m38 118 22 7 22-7 3 11-25 8-25-8Z\" fill=\"url(#ik-gold)\" stroke=\"#744817\" stroke-width=\"2\"/>\n<path d=\"m37 131 21 5-2 10H34ZM83 131l-21 5 2 10h22Z\" fill=\"url(#ik-red)\" stroke=\"#e9bc53\" stroke-width=\"2.5\"/>\n<path d=\"m38 137 13 2-2 7H35ZM82 137l-13 2 2 7h14Z\" fill=\"url(#ik-gold)\"/>\n<!-- panel seams and highlights -->\n<path d=\"m34 83-7 12m59-12 7 12M42 112l-5 5m41-5 5 5M44 29l-4 16m36-16 4 16\" fill=\"none\" stroke=\"#ffd978\" stroke-width=\"1.3\" opacity=\".8\"/>\n</svg>";
let selected=["iron","spider"].includes(localStorage.getItem(key))?localStorage.getItem(key):"theme";
const themeSkin=()=>document.body.dataset.theme==="pink"?"female":"male";
const defaultSvg=()=>defaultTemplates[themeSkin()]?.cloneNode(true);
let svgInstance=0;
const wrapper=(svg)=>{if(!svg)return "";svg.classList.add("krynt-bot-svg");svg.setAttribute("data-theme-preview",themeSkin());const prefix="ik"+(++svgInstance)+"-";svg.querySelectorAll("[id]").forEach(node=>{const oldId=node.id;node.id=prefix+oldId;svg.querySelectorAll("*").forEach(child=>{for(const attr of ["fill","stroke","filter","clip-path"]){const value=child.getAttribute(attr);if(value&&value.includes("url(#"+oldId+")"))child.setAttribute(attr,value.replaceAll("url(#"+oldId+")","url(#"+prefix+oldId+")"));}});});return '<span class="super-krynt-avatar kt-skin-preview-avatar">'+svg.outerHTML+'</span>'};
const currentSkin=()=>selected==="iron"||selected==="spider"?selected:themeSkin();
function render(){
 const isFemale=themeSkin()==="female";
 const defaultName=isFemale?"Default Female":"Default Male";
 const defaultMarkup=wrapper(defaultSvg());
 const ironMarkup=wrapper(new DOMParser().parseFromString(iron,"image/svg+xml").documentElement);
 const spiderMarkup=wrapper(new DOMParser().parseFromString(spider,"image/svg+xml").documentElement);
 grid.innerHTML='<article class="kt-skin-card theme-skin-card '+(selected==="theme"?"selected":"")+'"><div class="kt-skin-art">'+defaultMarkup+'</div><h4>'+defaultName+'</h4><p>Matches your active '+(isFemale?"Pink":"Purple")+' Theme and uses the exact assistant design.</p><button type="button" data-equip-theme>'+(selected==="theme"?"✓ Equipped":"Equip default")+'</button></article>'+
 '<article class="kt-skin-card '+(selected==="iron"?"selected":"")+'"><div class="kt-skin-art">'+ironMarkup+'</div><h4>Iron Krynt</h4><p>Red-and-gold armor with a glowing Krynt arc reactor.</p><button type="button" data-equip-iron>'+(selected==="iron"?"✓ Equipped":"Equip skin")+'</button></article>'+
 '<article class="kt-skin-card '+(selected==="spider"?"selected":"")+'"><div class="kt-skin-art">'+spiderMarkup+'</div><h4>Spider Krynt</h4><p>Red-and-blue web superhero suit.</p><button type="button" data-equip-spider>'+(selected==="spider"?"✓ Equipped":"Equip skin")+'</button></article>';
 if(preview)preview.innerHTML=selected==="iron"?ironMarkup:selected==="spider"?spiderMarkup:defaultMarkup;
 if(lockedGrid){const silhouette='<svg viewBox="0 0 100 120" aria-hidden="true"><defs><linearGradient id="ktMysteryShade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#241a32"/><stop offset=".52" stop-color="#09070f"/><stop offset="1" stop-color="#020105"/></linearGradient><radialGradient id="ktMysteryAura"><stop stop-color="#a855f7" stop-opacity=".52"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="66" rx="48" ry="53" fill="url(#ktMysteryAura)"/><path d="M50 7c-12 0-20 9-20 22 0 9 4 16 10 20l-4 8-19 8-8 45h82l-8-45-19-8-4-8c6-4 10-11 10-20C70 16 62 7 50 7Z" fill="url(#ktMysteryShade)" stroke="#8b5bb6" stroke-opacity=".38" stroke-width="1.5"/><path d="m35 37 12-4 3 5-13 5Zm30 0-12-4-3 5 13 5Z" fill="#d8b4fe" opacity=".9"/><path d="M26 65 50 54l24 11 8 45H18Z" fill="#08060d" stroke="#6d428e" stroke-opacity=".45"/></svg>';lockedGrid.innerHTML='<article class="kt-skin-card locked"><div class="kt-skin-art">'+silhouette+'</div><h4>Hulk Krynt</h4><p>Unknown silhouette · reveal coming soon</p><button type="button" disabled>Coming soon</button></article>';}

 const current=document.getElementById("ktSkinCurrent");
 if(current)current.textContent=selected==="iron"?"Iron Krynt equipped":selected==="spider"?"Spider Krynt equipped":defaultName+" equipped · follows active theme";
}
function apply(){
 const skin=currentSkin();
 launch.dataset.kryntSkin=skin;
 // Replace the assistant artwork itself; never stack a skin over the old SVG.
 launch.replaceChildren();
 if(skin==="iron"||skin==="spider"){
  const equipped=document.createElementNS("http://www.w3.org/2000/svg","svg");
  equipped.setAttribute("viewBox","0 0 120 150");
  equipped.setAttribute("role","img");
  equipped.setAttribute("aria-label",skin==="iron"?"Iron Krynt armored superhero":"Spider Krynt web superhero");
  equipped.classList.add("krynt-bot-svg",skin==="iron"?"iron-krynt-live":"spider-krynt-live");
  equipped.setAttribute("width","82");
  equipped.setAttribute("height","92");
  equipped.setAttribute("preserveAspectRatio","xMidYMid meet");
  equipped.style.cssText="display:block;width:82px;height:92px;max-width:none;max-height:none;overflow:visible;position:relative;inset:auto;flex:none;opacity:1;visibility:visible";
  const artwork=skin==="iron"?iron:spider;equipped.innerHTML=artwork.slice(artwork.indexOf(">")+1,artwork.lastIndexOf("</svg>"));
  equipped.querySelectorAll("[id]").forEach(node=>{const oldId=node.id;const newId="ik-live-"+oldId;node.id=newId;equipped.querySelectorAll("*").forEach(child=>{for(const attr of ["fill","stroke","filter","clip-path"]){const value=child.getAttribute(attr);if(value&&value.includes("url(#"+oldId+")"))child.setAttribute(attr,value.replaceAll("url(#"+oldId+")","url(#"+newId+")"));}});});
  const liveWrap=document.createElement("span");
  liveWrap.className=skin==="iron"?"iron-krynt-live-wrap":"spider-krynt-live-wrap";
  liveWrap.style.cssText="position:relative;display:grid;place-items:center;width:82px;height:92px;flex:none;overflow:visible";
  liveWrap.append(equipped);
  launch.append(liveWrap);
 }else{
  const equipped=defaultSvg();
  if(equipped)launch.append(equipped);
 }
 render();
}
grid.addEventListener("click",e=>{
 if(e.target.closest("[data-equip-iron]")){selected="iron";localStorage.setItem(key,"iron");apply()}
 if(e.target.closest("[data-equip-theme]")){selected="theme";localStorage.setItem(key,"theme");apply()} if(e.target.closest("[data-equip-spider]")){selected="spider";localStorage.setItem(key,"spider");apply()}
});
new MutationObserver(()=>{if(selected!=="iron")apply();else render()}).observe(document.body,{attributes:true,attributeFilter:["data-theme"]});
window.addEventListener("krynttrack:pink-theme-access",()=>{if(selected!=="iron"&&selected!=="spider")apply();else render();});
apply();
})();