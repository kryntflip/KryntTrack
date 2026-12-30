(function(){
"use strict";
const paths={
 overview:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
 accounts:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/>',
 history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 debts:'<path d="M4 5h16v14H4zM8 9h8M8 13h5M8 16h3"/>',
 support:'<path d="M20.8 8.7c0 5.1-8.8 10.3-8.8 10.3S3.2 13.8 3.2 8.7A4.2 4.2 0 0 1 12 6.6a4.2 4.2 0 0 1 8.8 2.1Z"/>',
 referral:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6m-3-3h6"/>',
 reviews:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
 settings:'<path d="M12 2.8 13.5 4a8.2 8.2 0 0 1 1.7.7l1.9-.5 1.7 2.9-1.4 1.4c.1.6.1 1.2 0 1.8l1.4 1.4-1.7 2.9-1.9-.5a8.2 8.2 0 0 1-1.7.7L12 16.2l-1.5-1.4a8.2 8.2 0 0 1-1.7-.7l-1.9.5-1.7-2.9 1.4-1.4a7.5 7.5 0 0 1 0-1.8L5.2 7.1l1.7-2.9 1.9.5a8.2 8.2 0 0 1 1.7-.7Z"/><circle cx="12" cy="9.8" r="2.5"/><path d="M12 16.2v2.2"/>',
 suggestions:'<path d="m4 20 4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11Z"/><path d="m14.5 6.5 3 3"/>',
 calculator:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/>',
 privacy:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
 logout:'<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>'
};
document.querySelectorAll('.sidebar .nav-item .nav-icon').forEach(node=>{
 const item=node.closest('.nav-item');if(!item)return;
 const page=item.dataset.page;
 const key=page==='history'?'history':page==='accounts'?'accounts':page==='overview'?'overview':page==='goals'?'goals':page==='debts'?'debts':page==='support'?'support':page==='referral'?'referral':page==='reviews'?'reviews':page==='settings'?'settings':page==='suggestions'?'suggestions':item.id==='ktSidebarLogout'||item.id==='ktLogoutButton'?'logout':item.getAttribute('href')?.includes('privacy')?'privacy':null;
 if(!key||!paths[key])return;
 node.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
});
})();