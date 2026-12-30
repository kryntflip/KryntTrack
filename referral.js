(function(){
  "use strict";
  const client=window.KryntAuth?.client;
  const codeNode=document.getElementById("ktReferralCode");
  const statusNode=document.getElementById("ktReferralStatus");
  const copyButton=document.getElementById("ktCopyReferralCode");
  if(!codeNode||!statusNode)return;
  const guest=localStorage.getItem("kryntTrackAccessMode")==="guest";
  if(guest||!client){codeNode.textContent="Registered account required";statusNode.textContent="Referral codes are assigned to registered accounts only.";if(copyButton)copyButton.disabled=true;return;}
  (async()=>{
    try{
      const {data,error}=await client.rpc("kt_get_my_referral_code");
      if(error)throw error;
      const code=String(data||"").trim().toUpperCase();
      if(!/^(?=(?:.*[A-Z]){3})(?=(?:.*[0-9]){3})[A-Z0-9]{6}$/.test(code))throw new Error("Your referral code could not be validated.");
      codeNode.textContent=code;
      statusNode.textContent="This code belongs to your account.";
      if(copyButton){copyButton.disabled=false;copyButton.addEventListener("click",async()=>{
        try{await navigator.clipboard.writeText(code);statusNode.textContent="Referral code copied.";}
        catch(e){statusNode.textContent="Copy is unavailable in this browser. You can select the code and copy it manually.";}
      });}
    }catch(error){codeNode.textContent="Unavailable";statusNode.textContent=error.message||"Could not load your referral code.";}
  })();
})();