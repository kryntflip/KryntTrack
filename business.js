/* =====================================
   KRYNTTRACK - BUSINESS MODE
===================================== */
const $ = id => document.getElementById(id);
const username = sessionStorage.getItem("kryntTrackUsername") || "Guest";
const businessUid = window.KryntAuthUserId || "";
function businessStorageKey(name, legacyKey) {
    const key = businessUid ? "kryntTrackBusiness_UID_" + businessUid + "_" + name : legacyKey;
    if (businessUid && !localStorage.getItem(key)) {
        const legacy = localStorage.getItem(legacyKey);
        if (legacy !== null) localStorage.setItem(key, legacy);
    }
    return key;
}
window.ktBusinessStorageKey = businessStorageKey;
if ($("displayUsername")) $("displayUsername").textContent = username;
if ($("userAvatar")) $("userAvatar").textContent = username.charAt(0).toUpperCase();
const pageNames = {
    businessOverview: "Business Overview",
    inventory: "Inventory",
    sales: "Sales",
    purchases: "Purchases",
    reports: "Business Reports",
    businessSettings: "Business Settings"
};
function showPage(page) {
    if (!pageNames[page]) return;
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === page);
    });
    document.querySelectorAll(".nav-item[data-page]").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });
    if ($("pageTitle")) $("pageTitle").textContent = pageNames[page];
    $("sidebar")?.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
});
$("menuButton")?.addEventListener("click", () => $("sidebar")?.classList.toggle("open"));
document.addEventListener("click", event => {
    if (window.innerWidth <= 900 && $("sidebar") &&
        !$("sidebar").contains(event.target) && !$("menuButton")?.contains(event.target)) {
        $("sidebar").classList.remove("open");
    }
});
/* =====================================
   BUSINESS INVENTORY + PRIVATE CLOUD PHOTOS
===================================== */
(function initializeBusinessInventory() {
    const form = $("businessInventoryForm");
    if (!form) return;
    const nameInput = $("inventoryName");
    const skuInput = $("inventorySku");
    const quantityInput = $("inventoryQuantity");
    const priceInput = $("inventoryPrice");
    const photoInput = $("inventoryPhoto");
    const preview = $("inventoryPhotoPreview");
    const status = $("inventoryStatus");
    const saveButton = $("inventorySaveButton");
    const list = $("businessInventoryList");
    const client = window.KryntAuth?.client;
    const accountMode = localStorage.getItem("kryntTrackAccessMode") === "account";
    const inventoryKey = businessStorageKey("inventory", "kryntTrackBusinessInventory");
    let chosenPhoto = null;
    let previewUrl = "";

    function readItems() {
        try {
            const value = JSON.parse(localStorage.getItem(inventoryKey) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (_) { return []; }
    }
    function writeItems(items) {
        localStorage.setItem(inventoryKey, JSON.stringify(items));
    }
    function safe(value) {
        return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    }
    function setStatus(message, error = false) {
        status.textContent = message;
        status.style.color = error ? "#fb7185" : "var(--muted)";
    }
    async function photoUrls(paths) {
        const unique = [...new Set(paths.filter(Boolean))];
        if (!unique.length || !client || !accountMode) return new Map();
        const { data, error } = await client.storage.from("kt-business-inventory").createSignedUrls(unique, 3600);
        if (error) throw error;
        return new Map((data || []).filter(row => row.signedUrl).map(row => [row.path, row.signedUrl]));
    }
    async function render() {
        const items = readItems();
        if (!items.length) {
            list.innerHTML = '<p style="color:var(--muted);">No inventory items yet. Add your first product above.</p>';
            return;
        }
        list.innerHTML = "";
        let images = new Map();
        try { images = await photoUrls(items.map(item => item.photoPath)); }
        catch (error) { console.warn("Inventory photo previews unavailable:", error); }
        for (const item of items) {
            const image = images.get(item.photoPath) || "";
            const card = document.createElement("article");
            card.style.cssText = "display:flex;align-items:center;gap:14px;border:1px solid var(--border);border-radius:12px;padding:12px;min-width:0;";
            const photo = image
                ? '<img loading="lazy" decoding="async" src="' + safe(image) + '" alt="' + safe(item.name) + '" style="width:76px;height:76px;object-fit:cover;border-radius:10px;flex:0 0 76px;">'
                : '<div aria-label="No product photo" style="width:76px;height:76px;display:grid;place-items:center;border-radius:10px;background:var(--surface,#211a2c);color:var(--muted);font-size:24px;flex:0 0 76px;">▤</div>';
            card.innerHTML = photo +
                '<div style="min-width:0;flex:1;"><strong style="display:block;overflow-wrap:anywhere;">' + safe(item.name) + '</strong>' +
                '<small style="display:block;color:var(--muted);margin-top:4px;">' + (item.sku ? "SKU: " + safe(item.sku) + " · " : "") +
                "Stock: " + Number(item.quantity || 0) + " · " + (window.ktFormatMoney ? window.ktFormatMoney(item.price) : "₱" + Number(item.price || 0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2})) +
                '</small></div><button type="button" class="danger-button" data-remove-inventory="' + safe(item.id) + '">Delete</button>';
            list.appendChild(card);
        }
    }

    photoInput.addEventListener("change", async () => {
        chosenPhoto = photoInput.files?.[0] || null;
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = "";
        preview.style.display = "none";
        if (!chosenPhoto) return;
        const allowed = ["image/jpeg","image/png","image/webp"];
        if (!allowed.includes(chosenPhoto.type) || chosenPhoto.size > 5 * 1024 * 1024) {
            setStatus("Choose a JPG, PNG, or WebP image no larger than 5 MB.", true);
            photoInput.value = "";
            chosenPhoto = null;
            return;
        }
        if (!accountMode || !client) {
            setStatus("Sign in with a KryntTrack account to upload and sync product photos. Guest Mode can save item details only.", true);
            photoInput.value = "";
            chosenPhoto = null;
            return;
        }
        try {
            if (typeof createImageBitmap === "function") {
                const bitmap = await createImageBitmap(chosenPhoto);
                const validDimensions = bitmap.width > 0 && bitmap.height > 0 &&
                    bitmap.width <= 8000 && bitmap.height <= 8000 &&
                    bitmap.width * bitmap.height <= 25000000;
                bitmap.close?.();
                if (!validDimensions) throw new Error("This image has unsupported or excessively large dimensions.");
            }
        } catch (error) {
            setStatus(error.message || "This file could not be decoded as a valid image.", true);
            photoInput.value = "";
            chosenPhoto = null;
            return;
        }
        previewUrl = URL.createObjectURL(chosenPhoto);
        preview.querySelector("img").src = previewUrl;
        preview.style.display = "block";
        setStatus("Photo validated and ready to upload securely.");
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        const name = nameInput.value.trim();
        const sku = skuInput.value.trim();
        const quantity = Number(quantityInput.value);
        const price = Number(priceInput.value);
        if (!name || name.length > 100 || !Number.isInteger(quantity) || quantity < 0 || !Number.isFinite(price) || price < 0) {
            setStatus("Check the product name, quantity, and price.", true);
            return;
        }
        if (chosenPhoto && (!accountMode || !client)) {
            setStatus("Sign in to upload a synced product photo.", true);
            return;
        }
        saveButton.disabled = true;
        saveButton.textContent = "Saving…";
        try {
            let photoPath = "";
            if (chosenPhoto) {
                const { data: sessionData, error: sessionError } = await client.auth.getSession();
                if (sessionError) throw sessionError;
                const userId = sessionData.session?.user?.id;
                if (!userId) throw new Error("Your session expired. Please sign in again.");
                const extension = chosenPhoto.type === "image/png" ? "png" : chosenPhoto.type === "image/webp" ? "webp" : "jpg";
                const id = crypto.randomUUID();
                photoPath = userId + "/" + id + "." + extension;
                const { error } = await client.storage.from("kt-business-inventory").upload(photoPath, chosenPhoto, {
                    cacheControl:"3600", upsert:false, contentType:chosenPhoto.type
                });
                if (error) throw error;
            }
            const items = readItems();
            items.unshift({id:crypto.randomUUID(),name,sku,quantity,price,costPrice:0,photoPath,createdAt:new Date().toISOString()});
            writeItems(items);
            window.dispatchEvent(new CustomEvent("kt-business-data-updated"));
            form.reset();
            chosenPhoto = null;
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = "";
            preview.style.display = "none";
            setStatus("Inventory item saved. " + (photoPath ? "Photo uploaded to your private cloud storage." : "Item details saved."));
            await render();
        } catch (error) {
            console.error("Inventory save failed:", error);
            setStatus(error.message || "Unable to save this inventory item.", true);
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Add Inventory Item";
        }
    });

    list.addEventListener("click", async event => {
        const button = event.target.closest("[data-remove-inventory]");
        if (!button) return;
        const item = readItems().find(row => row.id === button.dataset.removeInventory);
        if (!item || !confirm("Delete " + item.name + " from your inventory?")) return;
        button.disabled = true;
        try {
            if (item.photoPath && client && accountMode) {
                const { error } = await client.storage.from("kt-business-inventory").remove([item.photoPath]);
                if (error) console.warn("Could not remove inventory photo:", error);
            }
            writeItems(readItems().filter(row => row.id !== item.id));
            window.dispatchEvent(new CustomEvent("kt-business-data-updated"));
            await render();
            setStatus("Inventory item deleted.");
        } catch (error) {
            setStatus(error.message || "Unable to delete this item.", true);
            button.disabled = false;
        }
    });

    if (!accountMode) {
        setStatus("Guest Mode: item details stay on this device. Sign in to upload product photos that sync across devices.");
    }
    window.addEventListener("kt-business-data-updated", render);
    render();
})();

/* =====================================
   BUSINESS MODE BACKUP & RESTORE
===================================== */
(function initializeBusinessBackupRestore() {
    const status = $("businessBackupStatus");
    const downloadButton = $("downloadBusinessBackupButton");
    const restoreInput = $("restoreBusinessBackupInput");

    function getBusinessData() {
        const data = {};
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (key && (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_") || key === "kryntTrackBusinessInventory" || key === "kryntTrackBusinessSales")) {
                data[key] = localStorage.getItem(key);
            }
        }
        return data;
    }

    function setStatus(message, isError = false) {
        if (!status) return;
        status.textContent = message;
        status.style.color = isError ? "#ef4444" : "";
    }

    if (downloadButton) {
        downloadButton.addEventListener("click", () => {
            try {
                const backup = {
                    app: "KryntTrack",
                    format: "krynttrack-business-backup",
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    username,
                    data: getBusinessData()
                };
                const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "KryntTrack-Business-Backup-" + new Date().toISOString().slice(0, 10) + ".json";
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
                setStatus("Business Mode backup downloaded successfully.");
            } catch (error) {
                console.error("Business backup failed:", error);
                setStatus("Unable to create the Business Mode backup.", true);
            }
        });
    }

    if (restoreInput) {
        restoreInput.addEventListener("change", () => {
            const file = restoreInput.files && restoreInput.files[0];
            if (!file) return;
            if (file.size > 25 * 1024 * 1024) {
                setStatus("This backup is too large. The maximum file size is 25 MB.", true);
                restoreInput.value = "";
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const backup = JSON.parse(String(reader.result || ""));
                    const data = backup && backup.data;
                    const valid = backup &&
                        backup.app === "KryntTrack" &&
                        backup.format === "krynttrack-business-backup" &&
                        backup.version === 1 &&
                        data && typeof data === "object" && !Array.isArray(data) &&
                        Object.entries(data).every(([key, value]) =>
                            (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_") || key === "kryntTrackBusinessInventory" || key === "kryntTrackBusinessSales") &&
                            typeof value === "string"
                        );
                    if (!valid) throw new Error("The selected file is not a valid KryntTrack Business Mode backup.");

                    const count = Object.keys(data).length;
                    const confirmed = confirm(
                        "Restore this Business Mode backup" + (backup.username ? " from " + backup.username : "") + "?\n\n" +
                        "This will replace the Business Mode data on this device (" + count + " saved item(s)). " +
                        "Personal Mode data will not be changed."
                    );
                    if (!confirmed) {
                        setStatus("Restore cancelled.");
                        return;
                    }

                    const existingKeys = [];
                    for (let index = 0; index < localStorage.length; index++) {
                        const key = localStorage.key(index);
                        if (key && (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_") || key === "kryntTrackBusinessInventory" || key === "kryntTrackBusinessSales")) {
                            existingKeys.push(key);
                        }
                    }
                    existingKeys.forEach(key => localStorage.removeItem(key));
                    Object.entries(data).forEach(([key, value]) => localStorage.setItem(key, value));

                    setStatus("Business Mode backup restored. Refreshing...");
                    window.setTimeout(() => window.location.reload(), 700);
                } catch (error) {
                    console.error("Business restore failed:", error);
                    setStatus(error.message || "Could not restore this backup file.", true);
                } finally {
                    restoreInput.value = "";
                }
            };
            reader.onerror = () => {
                setStatus("Could not read the selected file.", true);
                restoreInput.value = "";
            };
            reader.readAsText(file);
        });
    }
})();

/* =====================================
   RESET BUSINESS MODE DATA
===================================== */
$("resetBusinessDataButton")?.addEventListener("click", () => {
    const first = confirm("Reset ALL Business Mode data? This permanently deletes Business Mode records only. Personal Mode data will stay untouched.");
    if (!first) return;
    const second = prompt('To confirm, type RESET BUSINESS');
    if (second !== "RESET BUSINESS") {
        if (second !== null) alert("Reset cancelled. The confirmation text did not match.");
        return;
    }

    const businessKeys = [];
    for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (key && (key === "kryntTrackBusiness" || key.startsWith("kryntTrackBusiness_") || key === "kryntTrackBusinessInventory" || key === "kryntTrackBusinessSales")) {
            businessKeys.push(key);
        }
    }
    businessKeys.forEach(key => localStorage.removeItem(key));
    alert("Business Mode data has been reset. Personal Mode data was not changed.");
    window.location.reload();
});


/* =====================================
   BUSINESS PROFILE NAME
===================================== */
(function initializeBusinessProfile(){
 const key=businessStorageKey("profileName","kryntTrackBusiness_profileName_"+String(username).toLowerCase().replace(/[^a-z0-9_-]/g,"_"));
 const form=$("businessProfileForm"),input=$("businessDisplayName"),status=$("businessProfileStatus");
 if(!input)return;
 input.value=localStorage.getItem(key)||"";
 form?.addEventListener("submit",event=>{
  event.preventDefault();
  const name=input.value.trim();
  if(!name||name.length>80){if(status)status.textContent="Enter a business name up to 80 characters.";return;}
  localStorage.setItem(key,name);
  if(status)status.textContent="Business name saved. New POS receipts will use this name.";
 });
 window.ktGetBusinessDisplayName=()=>localStorage.getItem(key)||"";
})();

/* =====================================
   POINT OF SALE — INVENTORY LINKED CHECKOUT + RECEIPTS
===================================== */
(function initializeKryntPos(){
 const form=document.getElementById("ktPosAddForm");if(!form)return;
 const inventoryKey=businessStorageKey("inventory","kryntTrackBusinessInventory"),salesKey=businessStorageKey("sales","kryntTrackBusinessSales");let cart=[];
 const $=id=>document.getElementById(id);
 const cash=n=>window.ktFormatMoney?window.ktFormatMoney(n):"₱"+Number(n||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2});
 const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const read=key=>{try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v:[];}catch(_){return[];}};
 const write=(key,v)=>localStorage.setItem(key,JSON.stringify(v));
 const status=(message,error=false)=>{const el=$("ktPosStatus");if(el){el.textContent=message;el.style.color=error?"#fb7185":"var(--muted)";}};
 function receiptMarkup(sale){
  const date=new Date(sale.createdAt);
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Receipt '+safe(sale.receiptNo)+'</title><style>'+
  'body{font:13px Arial,sans-serif;color:#111;margin:0;padding:24px}.receipt{max-width:360px;margin:auto}.center{text-align:center}.muted{color:#555}.line{border-top:1px dashed #777;margin:12px 0}.row{display:flex;justify-content:space-between;gap:12px;margin:7px 0}.item{margin:10px 0}.item small{display:block;color:#555;margin-top:3px}h2{margin:0 0 5px}h3{margin:14px 0 8px}.total{font-size:18px;font-weight:bold}.foot{margin-top:22px;text-align:center;font-size:12px;color:#555}@media print{body{padding:0}.receipt{max-width:none;width:72mm;margin:0 auto}}'+
  '</style></head><body><main class="receipt"><header class="center"><h2>'+safe(window.ktGetBusinessDisplayName?.()||"My Business")+'</h2><div class="muted">SALES RECEIPT</div></header><div class="line"></div>'+
  '<div class="row"><span>Receipt No.</span><strong>'+safe(sale.receiptNo||sale.id)+'</strong></div>'+
  '<div class="row"><span>Date</span><span>'+safe(date.toLocaleString("en-PH"))+'</span></div>'+
  '<div class="row"><span>Cashier</span><span>'+safe(sale.cashier||username)+'</span></div>'+
  '<div class="row"><span>Customer</span><span>'+safe(sale.customer||"Walk-in Customer")+'</span></div><div class="line"></div>'+
  '<h3>Items</h3>'+sale.items.map(x=>'<div class="item"><div class="row"><strong>'+safe(x.name)+'</strong><strong>'+cash(x.price*x.quantity)+'</strong></div><small>'+Number(x.quantity)+' × '+cash(x.price)+'</small></div>').join("")+
  '<div class="line"></div><div class="row total"><span>TOTAL</span><span>'+cash(sale.total)+'</span></div>'+
  '<div class="row"><span>Payment</span><span>'+safe(sale.paymentMethod||"Cash")+'</span></div>'+
  (sale.paymentReference?'<div class="row"><span>Reference</span><span>'+safe(sale.paymentReference)+'</span></div>':"")+
  '<div class="row"><span>Amount received</span><span>'+cash(sale.amountReceived??sale.total)+'</span></div>'+
  '<div class="row"><span>Change</span><span>'+cash(sale.change??0)+'</span></div>'+
  '<div class="line"></div><div class="foot">Thank you for your purchase!</div></main><script>window.onload=()=>setTimeout(()=>window.print(),250);</script></body></html>';
 }
 function printReceipt(sale){
  const win=window.open("","_blank","width=480,height=720");
  if(!win){status("Allow pop-ups to print the receipt.",true);return;}
  win.document.open();win.document.write(receiptMarkup(sale));win.document.close();
 }
 function render(){
  const select=$("ktPosProduct"),items=read(inventoryKey);if(!select)return;
  const prev=select.value;
  select.innerHTML=items.filter(p=>Number(p.quantity)>0).map(p=>'<option value="'+safe(p.id)+'">'+safe(p.name)+' · '+cash(p.price)+' · Stock '+Number(p.quantity)+'</option>').join("")||'<option value="">No products in stock</option>';
  if(items.some(p=>String(p.id)===prev&&Number(p.quantity)>0))select.value=prev;
  const total=cart.reduce((s,x)=>s+x.price*x.quantity,0);
  $("ktPosTotal").textContent=cash(total);$("ktPosCheckout").disabled=!cart.length;
  $("ktPosCart").innerHTML=cart.length?cart.map(x=>'<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid var(--border)"><div style="flex:1;min-width:0"><strong>'+safe(x.name)+'</strong><small style="display:block;color:var(--muted)">'+x.quantity+' × '+cash(x.price)+'</small></div><strong>'+cash(x.price*x.quantity)+'</strong><button type="button" class="danger-button" data-pos-remove="'+safe(x.id)+'">Remove</button></div>').join(""):'<p style="color:var(--muted)">Your cart is empty.</p>';
  const sales=read(salesKey),today=new Date().toLocaleDateString("en-CA");
  $("ktPosToday").textContent=cash(sales.filter(s=>new Date(s.createdAt).toLocaleDateString("en-CA")===today).reduce((sum,s)=>sum+Number(s.total||0),0));
  $("ktPosCount").textContent=String(sales.length);
  $("ktPosHistory").innerHTML=sales.length?sales.slice(0,40).map(s=>'<article style="border:1px solid var(--border);border-radius:10px;padding:11px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong>'+safe(s.receiptNo||("Sale #"+String(s.id).slice(0,8)))+'</strong><strong>'+cash(s.total)+'</strong></div><small style="display:block;color:var(--muted);margin-top:5px">'+new Date(s.createdAt).toLocaleString("en-PH")+' · '+(s.items||[]).reduce((n,x)=>n+Number(x.quantity||0),0)+' item(s) · '+safe(s.paymentMethod||"Cash")+'</small><small style="display:block;color:var(--muted);margin:5px 0">'+(s.items||[]).map(x=>safe(x.name)+' × '+x.quantity).join(", ")+'</small><button type="button" class="primary-button" data-pos-print="'+safe(s.id)+'">Print receipt</button></article>').join(""):'<p style="color:var(--muted)">No sales recorded yet.</p>';
  const method=$("ktPosPaymentMethod")?.value||"Cash";
  const cashGroup=$("ktPosCashGroup");if(cashGroup)cashGroup.hidden=method!=="Cash";
 }
 form.addEventListener("submit",e=>{
  e.preventDefault();const id=$("ktPosProduct").value,qty=Number($("ktPosQuantity").value),p=read(inventoryKey).find(x=>String(x.id)===id);
  if(!p||!Number.isInteger(qty)||qty<1){status("Choose a valid product and quantity.",true);return;}
  const line=cart.find(x=>String(x.id)===id),wanted=(line?.quantity||0)+qty;
  if(wanted>Number(p.quantity)){status("Not enough stock available.",true);return;}
  if(line)line.quantity=wanted;else cart.push({id:p.id,name:p.name,price:Number(p.price),costPrice:Number(p.costPrice||0),quantity:qty});
  $("ktPosQuantity").value="1";status("Added to cart.");render();
 });
 $("ktPosCart").addEventListener("click",e=>{const b=e.target.closest("[data-pos-remove]");if(!b)return;cart=cart.filter(x=>String(x.id)!==b.dataset.posRemove);render();});
 $("ktPosPaymentMethod")?.addEventListener("change",render);
 $("ktPosCheckout").addEventListener("click",()=>{
  if(!cart.length)return;
  const inventory=read(inventoryKey);
  for(const line of cart){const p=inventory.find(x=>String(x.id)===String(line.id));if(!p||Number(p.quantity)<line.quantity){status("Stock changed. Please check the inventory and try again.",true);return;}}
  const subtotal=cart.reduce((sum,x)=>sum+x.price*x.quantity,0);
  const paymentMethod=$("ktPosPaymentMethod")?.value||"Cash";
  const receivedInput=Number($("ktPosAmountReceived")?.value||0);
  const amountReceived=paymentMethod==="Cash"?receivedInput:subtotal;
  if(paymentMethod==="Cash"&&(!Number.isFinite(amountReceived)||amountReceived<subtotal)){status("Amount received must be equal to or greater than the total.",true);return;}
  const customer=$("ktPosCustomer")?.value.trim()||"Walk-in Customer";
  const paymentReference=$("ktPosPaymentReference")?.value.trim()||"";
  for(const line of cart){const p=inventory.find(x=>String(x.id)===String(line.id));p.quantity=Number(p.quantity)-line.quantity;}
  const sales=read(salesKey),now=new Date(),id=crypto.randomUUID();
  const day=now.toISOString().slice(0,10).replace(/-/g,"");
  const todayCount=sales.filter(s=>String(s.receiptNo||"").startsWith("KT-"+day)).length+1;
  const sale={id,receiptNo:"KT-"+day+"-"+String(todayCount).padStart(4,"0"),createdAt:now.toISOString(),cashier:username,customer,paymentMethod,paymentReference,items:cart.map(x=>({...x})),subtotal,total:subtotal,costOfGoods:cart.reduce((sum,x)=>sum+Number(x.costPrice||0)*Number(x.quantity||0),0),amountReceived,change:Math.max(0,amountReceived-subtotal)};
  const previousInventory=localStorage.getItem(inventoryKey),previousSales=localStorage.getItem(salesKey);
  sales.unshift(sale);
  try{
   write(salesKey,sales);
   write(inventoryKey,inventory);
  }catch(error){
   try{if(previousSales===null)localStorage.removeItem(salesKey);else localStorage.setItem(salesKey,previousSales);}catch(_){}
   try{if(previousInventory===null)localStorage.removeItem(inventoryKey);else localStorage.setItem(inventoryKey,previousInventory);}catch(_){}
   status("Could not save this sale on this device. Inventory and sales were restored. Check available storage and try again.",true);
   return;
  }
  cart=[];$("ktPosQuantity").value="1";if($("ktPosAmountReceived"))$("ktPosAmountReceived").value="";if($("ktPosCustomer"))$("ktPosCustomer").value="";if($("ktPosPaymentReference"))$("ktPosPaymentReference").value="";
  status("Sale completed. Stock updated and receipt "+sale.receiptNo+" saved.");
  window.dispatchEvent(new CustomEvent("kt-business-data-updated"));render();printReceipt(sale);
 });
 $("ktPosHistory").addEventListener("click",e=>{const b=e.target.closest("[data-pos-print]");if(!b)return;const sale=read(salesKey).find(s=>String(s.id)===b.dataset.posPrint);if(sale)printReceipt(sale);});
 window.addEventListener("storage",e=>{if(e.key===inventoryKey||e.key===salesKey)render();});
 window.addEventListener("kt-currency-changed",render);
 render();
})();