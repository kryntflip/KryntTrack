/* KRYNTTRACK BUSINESS PURCHASES + REPORTING */
(() => {
 "use strict";
 const $=id=>document.getElementById(id);
 const key=name=>window.ktBusinessStorageKey?window.ktBusinessStorageKey(name,"kryntTrackBusiness"+name[0].toUpperCase()+name.slice(1)):"kryntTrackBusiness"+name[0].toUpperCase()+name.slice(1);
 const inventoryKey=key("inventory"),salesKey=key("sales"),purchasesKey=key("purchases");
 const read=k=>{try{const x=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(x)?x:[]}catch(_){return[]}};
 const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const cash=n=>window.ktFormatMoney?window.ktFormatMoney(n):"₱"+Number(n||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
 const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const form=$("ktBusinessPurchaseForm"),product=$("ktPurchaseProduct"),history=$("ktBusinessPurchaseHistory"),status=$("ktPurchaseStatus");
 function render(){
  const items=read(inventoryKey),sales=read(salesKey),purchases=read(purchasesKey);
  if(product){const previous=product.value;product.innerHTML=items.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.name)+'</option>').join("")||'<option value="">Add inventory first</option>';if(items.some(x=>String(x.id)===previous))product.value=previous;}
  if(history)history.innerHTML=purchases.length?purchases.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,80).map(p=>'<article class="record-item"><div class="record-main"><strong>'+safe(p.productName)+'</strong><small>'+safe(p.date)+' · '+safe(p.supplier||"Supplier not specified")+(p.note?' · '+safe(p.note):"")+' · '+p.quantity+' × '+cash(p.unitCost)+'</small></div><strong>'+cash(p.total)+'</strong></article>').join(""):'<p class="settings-description">No purchases recorded yet.</p>';
  const revenue=sales.reduce((s,x)=>s+Number(x.total||0),0),buy=purchases.reduce((s,x)=>s+Number(x.total||0),0),costedSales=sales.filter(x=>x.costOfGoods!==undefined&&Number.isFinite(Number(x.costOfGoods))),costedRevenue=costedSales.reduce((s,x)=>s+Number(x.total||0),0),cogs=costedSales.reduce((s,x)=>s+Number(x.costOfGoods||0),0),stock=items.reduce((s,x)=>s+Number(x.quantity||0)*Number(x.costPrice||0),0);
  const set=(id,val)=>{if($(id))$(id).textContent=val;};
  set("ktBusinessProductCount",items.length);set("ktBusinessStockCount",items.reduce((s,x)=>s+Math.max(0,Number(x.quantity)||0),0));set("ktBusinessLowStock",items.filter(x=>Number(x.quantity)<=5).length);set("ktBusinessSalesTotal",cash(revenue));
  set("ktReportRevenue",cash(revenue));set("ktReportPurchases",cash(buy));set("ktReportProfit",costedSales.length?cash(costedRevenue-cogs):"Awaiting cost data");set("ktReportStockValue",cash(stock));
  const totals=new Map();sales.forEach(s=>(s.items||[]).forEach(i=>totals.set(i.name,(totals.get(i.name)||0)+Number(i.quantity||0))));
  const report=$("ktReportProducts");if(report)report.innerHTML=totals.size?[...totals].sort((a,b)=>b[1]-a[1]).map(([name,qty])=>'<div class="record-item"><strong>'+safe(name)+'</strong><span>'+qty+' sold</span></div>').join(""):'<p class="settings-description">No sales recorded yet.</p>';
 }
 form?.addEventListener("submit",e=>{
  e.preventDefault();const items=read(inventoryKey),item=items.find(x=>String(x.id)===product.value),qty=Number($("ktPurchaseQuantity").value),cost=Number($("ktPurchaseUnitCost").value);
  if(!item||!Number.isInteger(qty)||qty<1||!Number.isFinite(cost)||cost<0){if(status)status.textContent="Choose an item and enter a valid quantity and unit cost.";return;}
  const oldQty=Math.max(0,Number(item.quantity)||0),oldCost=Math.max(0,Number(item.costPrice)||0),newQty=oldQty+qty;
  item.costPrice=newQty?((oldQty*oldCost)+(qty*cost))/newQty:cost;item.quantity=newQty;
  const purchases=read(purchasesKey),total=qty*cost;
  purchases.unshift({id:crypto.randomUUID(),productId:item.id,productName:item.name,quantity:qty,unitCost:cost,total,supplier:$("ktPurchaseSupplier").value.trim(),date:$("ktPurchaseDate").value,note:$("ktPurchaseNote").value.trim(),createdAt:new Date().toISOString()});
  try{write(inventoryKey,items);write(purchasesKey,purchases);}catch(err){if(status)status.textContent="Unable to save purchase. Check available device storage.";return;}
  form.reset();$("ktPurchaseQuantity").value="1";$("ktPurchaseDate").value=new Date().toISOString().slice(0,10);if(status)status.textContent="Purchase saved and inventory updated.";window.dispatchEvent(new CustomEvent("kt-business-data-updated"));render();
 });
 if($("ktPurchaseDate"))$("ktPurchaseDate").value=new Date().toISOString().slice(0,10);
 window.addEventListener("storage",render);window.addEventListener("kt-business-data-updated",render);window.addEventListener("kt-currency-changed",render);
 render();
})();