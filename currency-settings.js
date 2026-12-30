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
const get=()=>localStorage.getItem(KEY)||'PHP';
const format=(amount,code=get())=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:code}).format(Number(amount||0));}catch(_){return code+' '+Number(amount||0).toFixed(2);}};
window.ktGetCurrency=get;
window.ktFormatMoney=format;
window.ktCurrencyList=currencies;
const select=document.getElementById('ktCurrencySelect');
if(select){
 select.innerHTML=currencies.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(([code,name,symbol])=>'<option value="'+code+'">'+symbol+' — '+code+' — '+name+'</option>').join('');
 select.value=get();
 document.getElementById('ktSaveCurrency')?.addEventListener('click',()=>{
  const code=select.value;if(!currencies.some(x=>x[0]===code))return;
  localStorage.setItem(KEY,code);
  document.getElementById('ktCurrencyStatus').textContent='Currency saved: '+code+'. Money amounts will use this currency where supported.';
  window.dispatchEvent(new CustomEvent('kt-currency-changed',{detail:{currency:code}}));
  window.location.reload();
 });
}
})();
