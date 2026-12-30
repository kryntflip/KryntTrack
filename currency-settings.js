/* KRYNTTRACK CURRENCY PREFERENCE — commonly used currencies with display symbols */
(() => {
'use strict';
const currencies = [
 ['AED','UAE dirham','د.إ'],
 ['AUD','Australian dollar','$'],
 ['BRL','Brazilian real','R$'],
 ['CAD','Canadian dollar','$'],
 ['CHF','Swiss franc','CHF'],
 ['CNY','Chinese yuan','¥'],
 ['DKK','Danish krone','kr'],
 ['EUR','Euro','€'],
 ['GBP','Pound sterling','£'],
 ['HKD','Hong Kong dollar','$'],
 ['IDR','Indonesian rupiah','Rp'],
 ['INR','Indian rupee','₹'],
 ['JPY','Japanese yen','¥'],
 ['KRW','South Korean won','₩'],
 ['MXN','Mexican peso','$'],
 ['MYR','Malaysian ringgit','RM'],
 ['NOK','Norwegian krone','kr'],
 ['NZD','New Zealand dollar','$'],
 ['PHP','Philippine peso','₱'],
 ['PLN','Polish złoty','zł'],
 ['SAR','Saudi riyal','ر.س'],
 ['SEK','Swedish krona','kr'],
 ['SGD','Singapore dollar','$'],
 ['THB','Thai baht','฿'],
 ['TRY','Turkish lira','₺'],
 ['TWD','New Taiwan dollar','NT$'],
 ['USD','United States dollar','$'],
 ['VND','Vietnamese đồng','₫'],
 ['ZAR','South African rand','R']
];
const KEY='kryntTrackCurrency';
const supportedCodes=new Set(currencies.map(([code])=>code));
const get=()=>{
 const saved=String(localStorage.getItem(KEY)||'PHP').trim().toUpperCase();
 if(supportedCodes.has(saved))return saved;
 localStorage.setItem(KEY,'PHP');
 return 'PHP';
};
// Currency preference changes presentation only. The numeric amount is never converted.
const format=(amount,code=get())=>{
 const value=Number(amount);
 const safeValue=Number.isFinite(value)?value:0;
 try{return new Intl.NumberFormat(undefined,{style:'currency',currency:code,currencyDisplay:'narrowSymbol',minimumFractionDigits:2,maximumFractionDigits:2}).format(safeValue);}
 catch(_){const item=currencies.find(x=>x[0]===code)||currencies.find(x=>x[0]==='PHP');return item[2]+' '+safeValue.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
};
window.ktGetCurrency=get;
window.ktFormatMoney=format;
window.ktCurrencyList=currencies;
function initializeCurrencySettings(){
 const select=document.getElementById('ktCurrencySelect');
 if(!select||select.dataset.currencyInitialized==='true')return;
 select.dataset.currencyInitialized='true';
 const preview=document.getElementById('ktCurrencyPreview');
 const status=document.getElementById('ktCurrencyStatus');
 const button=document.getElementById('ktSaveCurrency');
 const updatePreview=()=>{
  const item=currencies.find(([code])=>code===select.value)||currencies.find(([code])=>code==='PHP');
  if(preview)preview.textContent=item[2]+'  '+item[0]+' · '+item[1];
 };
 select.innerHTML=currencies.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(([code,name,symbol])=>'<option value="'+code+'">'+symbol+'  '+code+' · '+name+'</option>').join('');
 select.value=get();
 updatePreview();
 select.addEventListener('change',updatePreview);
 button?.addEventListener('click',()=>{
  const code=String(select.value||'PHP').toUpperCase();
  if(!supportedCodes.has(code)){if(status)status.textContent='Please choose a supported currency.';return;}
  try{localStorage.setItem(KEY,code);}catch(error){if(status)status.textContent='Could not save currency on this device.';return;}
  if(get()!==code){if(status)status.textContent='Currency could not be saved. Check your browser storage settings.';return;}
  if(status)status.textContent='Currency updated to '+code+'.';
  window.dispatchEvent(new CustomEvent('kt-currency-changed',{detail:{currency:code}}));
  window.dispatchEvent(new CustomEvent('krynttrack:currency-changed',{detail:{currency:code}}));
  if(typeof window.renderDashboard==='function')window.renderDashboard();
 });
}
window.addEventListener('krynttrack:cloud-data-loaded',()=>{
 const select=document.getElementById('ktCurrencySelect');
 if(select){select.value=get();const preview=document.getElementById('ktCurrencyPreview');const item=currencies.find(([code])=>code===select.value)||currencies.find(([code])=>code==='PHP');if(preview)preview.textContent=item[2]+'  '+item[0]+' · '+item[1];}
 window.dispatchEvent(new CustomEvent('kt-currency-changed',{detail:{currency:get()}}));
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeCurrencySettings,{once:true});
else initializeCurrencySettings();
})();
