
/* =====================================
   KRYNT TRACK - LOADING SCREEN
===================================== */

const loaderScreen = document.getElementById("loaderScreen");
const loaderPercent = document.getElementById("loaderPercent");
const loaderProgress = document.getElementById("loaderProgress");

if (loaderScreen && loaderPercent && loaderProgress) {

    // Random loading duration: 800–1000 milliseconds
    const totalDuration = Math.floor(Math.random() * 201) + 800;

    const startTime = Date.now();

    function updateLoader() {
        const elapsed = Date.now() - startTime;

        const progress = Math.min(
            (elapsed / totalDuration) * 100,
            100
        );

        loaderPercent.textContent = Math.floor(progress) + "%";
        loaderProgress.style.width = progress + "%";

        if (progress < 100) {
            requestAnimationFrame(updateLoader);
        } else {
            loaderPercent.textContent = "100%";
            loaderProgress.style.width = "100%";

            loaderScreen.classList.add("hidden");
        }
    }

    requestAnimationFrame(updateLoader);
}


/* =====================================
   KRYNT TRACK - PASSWORD VISIBILITY
===================================== */

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

const eyeIcon = `
<svg viewBox="0 0 24 24" fill="none"
stroke="currentColor" stroke-width="1.8"
stroke-linecap="round" stroke-linejoin="round">
<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/>
<circle cx="12" cy="12" r="3"/>
</svg>`;

const eyeOffIcon = `
<svg viewBox="0 0 24 24" fill="none"
stroke="currentColor" stroke-width="1.8"
stroke-linecap="round" stroke-linejoin="round">
<path d="M3 3l18 18"/>
<path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
<path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.1 3.9"/>
<path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1.2 0 2.3-.2 3.3-.6"/>
</svg>`;

if (passwordInput && togglePassword) {

    togglePassword.addEventListener("click", () => {

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        togglePassword.innerHTML = isPassword
            ? eyeOffIcon
            : eyeIcon;

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );

        togglePassword.setAttribute(
            "aria-pressed",
            isPassword ? "true" : "false"
        );

    });

}


/* =====================================
   KRYNT TRACK - LOCAL LOGIN
===================================== */

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");
const buttonText = document.getElementById("buttonText");

if (loginForm) {

    loginForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        message.textContent = "";

        if (username === "Admin" && password === "Admin") {

            loginButton.disabled = true;
            buttonText.textContent = "Signing in...";

            sessionStorage.setItem("kryntTrackLoggedIn", "true");
            sessionStorage.setItem("kryntTrackUsername", "Admin");

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);

        } else {

            message.textContent = "Incorrect username or password.";

            passwordInput.value = "";
            passwordInput.focus();

        }

    });

}
