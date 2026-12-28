/* KRYNTTRACK - WELCOME & TERMS ACCEPTANCE */
const welcomeStep = document.getElementById("welcomeStep");
const termsStep = document.getElementById("termsStep");
const showTermsButton = document.getElementById("showTermsButton");
const agreeTerms = document.getElementById("agreeTerms");
const proceedButton = document.getElementById("proceedButton");

if (showTermsButton && welcomeStep && termsStep) {
  showTermsButton.addEventListener("click", () => {
    welcomeStep.hidden = true;
    termsStep.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (agreeTerms && proceedButton) {
  agreeTerms.addEventListener("change", () => {
    proceedButton.disabled = !agreeTerms.checked;
  });

  proceedButton.addEventListener("click", () => {
    if (!agreeTerms.checked) return;
    try {
      localStorage.setItem("kryntTrackTermsAccepted", "1");
      localStorage.setItem("kryntTrackTermsAcceptedAt", new Date().toISOString());
    } catch (error) {}
    window.location.href = "dashboard.html";
  });
}
