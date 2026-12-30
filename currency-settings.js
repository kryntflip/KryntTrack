/* KRYNTTRACK CURRENCY PREFERENCE — ISO 4217 currencies */
(() => {
'use strict';
const currencies = [
['AED','United Arab Emirates dirham'],['AFN','Afghan afghani'],['ALL','Albanian lek'],['AMD','Armenian dram'],['ANG','Netherlands Antillean guilder'],['AOA','Angolan kwanza'],['ARS','Argentine peso'],['AUD','Australian dollar'],['AWG','Aruban florin'],['AZN','Azerbaijani manat'],
['BAM','Bosnia and Herzegovina convertible mark'],['BBD','Barbados dollar'],['BDT','Bangladeshi taka'],['BGN','Bulgarian lev'],['BHD','Bahraini dinar'],['BIF','Burundian franc'],['BMD','Bermudian dollar'],['BND','Brunei dollar'],['BOB','Bolivian boliviano'],['BRL','Brazilian real'],['BSD','Bahamian dollar'],['BTN','Bhutanese ngultrum'],['BWP','Botswana pula'],['BYN','Belarusian ruble'],['BZD','Belize dollar'],
['CAD','Canadian dollar'],['CDF','Congolese franc'],['CHF','Swiss franc'],['CLP','Chilean peso'],['CNY','Chinese yuan'],['COP','Colombian peso'],['CRC','Costa Rican colón'],['CUP','Cuban peso'],['CVE','Cape Verdean escudo'],['CZK','Czech koruna'],
['DJF','Djiboutian franc'],['DKK','Danish krone'],['DOP','Dominican peso'],['DZD','Algerian dinar'],
['EGP','Egyptian pound'],['ERN','Eritrean nakfa'],['ETB','Ethiopian birr'],['EUR','Euro'],
['FJD','Fiji dollar'],['FKP','Falkland Islands pound'],
['GBP','Pound sterling'],['GEL','Georgian lari'],['GHS','Ghanaian cedi'],['GIP','Gibraltar pound'],['GMD','Gambian dalasi'],['GNF','Guinean franc'],['GTQ','Guatemalan quetzal'],['GYD','Guyana dollar'],
['HKD','Hong Kong dollar'],['HNL','Honduran lempira'],['HTG','Haitian gourde'],['HUF','Hungarian forint'],
['IDR','Indonesian rupiah'],['ILS','Israeli new shekel'],['INR','Indian rupee'],['IQD','Iraqi dinar'],['IRR','Iranian rial'],['ISK','Icelandic króna'],
['JMD','Jamaican dollar'],['JOD','Jordanian dinar'],['JPY','Japanese yen'],
['KES','Kenyan shilling'],['KGS','Kyrgyzstani som'],['KHR','Cambodian riel'],['KMF','Comorian franc'],['KPW','North Korean won'],['KRW','South Korean won'],['KWD','Kuwaiti dinar'],['KYD','Cayman Islands dollar'],['KZT','Kazakhstani tenge'],
['LAK','Lao kip'],['LBP','Lebanese pound'],['LKR','Sri Lankan rupee'],['LRD','Liberian dollar'],['LSL','Lesotho loti'],['LYD','Libyan dinar'],
['MAD','Moroccan dirham'],['MDL','Moldovan leu'],['MGA','Malagasy ariary'],['MKD','Macedonian denar'],['MMK','Myanmar kyat'],['MNT','Mongolian tögrög'],['MOP','Macanese pataca'],['MRU','Mauritanian ouguiya'],['MUR','Mauritian rupee'],['MVR','Maldivian rufiyaa'],['MWK','Malawian kwacha'],['MXN','Mexican peso'],['MYR','Malaysian ringgit'],['MZN','Mozambican metical'],
['NAD','Namibian dollar'],['NGN','Nigerian naira'],['NIO','Nicaraguan córdoba'],['NOK','Norwegian krone'],['NPR','Nepalese rupee'],['NZD','New Zealand dollar'],
['OMR','Omani rial'],
['PAB','Panamanian balboa'],['PEN','Peruvian sol'],['PGK','Papua New Guinean kina'],['PHP','Philippine peso'],['PKR','Pakistani rupee'],['PLN','Polish złoty'],['PYG','Paraguayan guaraní'],
['QAR','Qatari riyal'],
['RON','Romanian leu'],['RSD','Serbian dinar'],['RUB','Russian ruble'],['RWF','Rwandan franc'],
['SAR','Saudi riyal'],['SBD','Solomon Islands dollar'],['SCR','Seychelles rupee'],['SDG','Sudanese pound'],['SEK','Swedish krona'],['SGD','Singapore dollar'],['SHP','Saint Helena pound'],['SLE','Sierra Leonean leone'],['SOS','Somali shilling'],['SRD','Surinamese dollar'],['SSP','South Sudanese pound'],['STN','São Tomé and Príncipe dobra'],['SYP','Syrian pound'],['SZL','Eswatini lilangeni'],
['THB','Thai baht'],['TJS','Tajikistani somoni'],['TMT','Turkmenistan manat'],['TND','Tunisian dinar'],['TOP','Tongan paʻanga'],['TRY','Turkish lira'],['TTD','Trinidad and Tobago dollar'],['TWD','New Taiwan dollar'],['TZS','Tanzanian shilling'],
['UAH','Ukrainian hryvnia'],['UGX','Ugandan shilling'],['USD','United States dollar'],['UYU','Uruguayan peso'],['UZS','Uzbekistani soʻm'],
['VES','Venezuelan bolívar'],['VND','Vietnamese đồng'],['VUV','Vanuatu vatu'],
['WST','Samoan tala'],
['XAF','Central African CFA franc'],['XCD','East Caribbean dollar'],['XOF','West African CFA franc'],['XPF','CFP franc'],
['YER','Yemeni rial'],
['ZAR','South African rand'],['ZMW','Zambian kwacha'],['ZWL','Zimbabwe Gold / Zimbabwe currency']
];
const KEY='kryntTrackCurrency';
const get=()=>localStorage.getItem(KEY)||'PHP';
const format=(amount,code=get())=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:code}).format(Number(amount||0));}catch(_){return code+' '+Number(amount||0).toFixed(2);}};
window.ktGetCurrency=get;
window.ktFormatMoney=format;
window.ktCurrencyList=currencies;
const select=document.getElementById('ktCurrencySelect');
if(select){
 const symbolFor=(code)=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:code,currencyDisplay:'symbol'}).formatToParts(0).find(part=>part.type==='currency')?.value||code;}catch(_){return code;}};
 select.innerHTML=currencies.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(([code,name])=>'<option value="'+code+'">'+symbolFor(code)+' — '+code+' — '+name+'</option>').join('');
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