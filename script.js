/* KRYNTTRACK - WELCOME & TERMS ACCEPTANCE */
const agreeTerms = document.getElementById("agreeTerms");
const proceedButton = document.getElementById("proceedButton");
if (agreeTerms && proceedButton) {
  agreeTerms.addEventListener("change", () => { proceedButton.disabled = !agreeTerms.checked; });
  proceedButton.addEventListener("click", () => {
    if (!agreeTerms.checked) return;
    try {
      localStorage.setItem("kryntTrackTermsAccepted", "1");
      localStorage.setItem("kryntTrackTermsAcceptedAt", new Date().toISOString());
    } catch (error) {}
    window.location.href = "dashboard.html";
  });
}