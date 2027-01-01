/* KryntTrack universal save confirmation pulse. */
(() => {
 'use strict';
 const success=/saved|success|updated|applied|created|deleted|removed|submitted|synced|complete|approved|rejected/i;
 const seen=new WeakMap();
 function pulse(status){
  if(!status||!success.test(status.textContent||''))return;
  const value=(status.textContent||'').trim();if(!value||seen.get(status)===value)return;seen.set(status,value);
  const scope=status.closest('.profile-name-form,.profile-picture-controls,.panel,.settings-panel,.kt-feature-panel,.data-form,.page-section')||status.parentElement;
  const target=scope?.querySelector('button[type="submit"],button.primary-button,button.save-button,.primary-button');
  if(!target)return;target.classList.remove('kt-save-pulse');void target.offsetWidth;target.classList.add('kt-save-pulse');
  window.setTimeout(()=>target.classList.remove('kt-save-pulse'),750);
 }
 function scan(root){if(root.nodeType!==1)return;if(root.matches('[role="status"],.backup-status,.profile-save-status'))pulse(root);root.querySelectorAll?.('[role="status"],.backup-status,.profile-save-status').forEach(pulse);}
 document.addEventListener('DOMContentLoaded',()=>scan(document.body));
 const observer=new MutationObserver(records=>records.forEach(record=>{if(record.type==='childList')record.addedNodes.forEach(scan);if(record.type==='characterData')scan(record.target.parentElement);if(record.type==='attributes')scan(record.target);}));
 observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
 document.addEventListener('click',event=>{const button=event.target.closest('button');if(button&&button.classList.contains('kt-save-pulse')){button.classList.remove('kt-save-pulse');void button.offsetWidth;button.classList.add('kt-save-pulse');}});
})();
