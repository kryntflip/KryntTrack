/* KRYNTTRACK - WELCOME, TERMS & LOADING */
const welcomeStep = document.getElementById("welcomeStep");
const termsStep = document.getElementById("termsStep");
const showTermsButton = document.getElementById("showTermsButton");
const agreeTerms = document.getElementById("agreeTerms");
const proceedButton = document.getElementById("proceedButton");
const startLoader = document.getElementById("ktStartLoader");
const transitionLoader = document.getElementById("ktTransitionLoader");
const loaderPercent = document.getElementById("ktLoaderPercent");
const loaderProgress = document.getElementById("ktLoaderProgress");
const loaderStatus = document.getElementById("ktLoaderStatus");

// Keep the original branded startup loading screen before showing Welcome.
window.addEventListener("load", () => {
  const duration = 1100;
  const startedAt = performance.now();
  const updateLoading = (now) => {
    const progress = Math.min(100, Math.floor(((now - startedAt) / duration) * 100));
    if (loaderPercent) loaderPercent.textContent = `${progress}%`;
    if (loaderProgress) loaderProgress.style.width = `${progress}%`;
    if (progress < 100) {
      requestAnimationFrame(updateLoading);
    } else {
      if (loaderStatus) loaderStatus.textContent = "Ready";
      window.setTimeout(() => {
        if (startLoader) startLoader.classList.add("is-hidden");
      }, 120);
    }
  };
  requestAnimationFrame(updateLoading);
});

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
    if (!agreeTerms.checked || proceedButton.dataset.processing === "1") return;
    proceedButton.dataset.processing = "1";
    proceedButton.disabled = true;
    try {
      localStorage.setItem("kryntTrackTermsAccepted", "1");
      localStorage.setItem("kryntTrackTermsAcceptedAt", new Date().toISOString());
    } catch (error) {}
    if (transitionLoader) transitionLoader.classList.add("active");
    const loadingDelay = 800 + Math.floor(Math.random() * 201);
    window.setTimeout(() => {
      window.location.href = "dashboard.html";
    }, loadingDelay);
  });
}
