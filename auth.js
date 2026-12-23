document.addEventListener("DOMContentLoaded", function () {
    const roleDropdownBtn = document.getElementById("roleDropdownBtn");
    const roleOptionsCard = document.getElementById("roleOptionsCard");
    const selectedRoleText = document.getElementById("selectedRoleText");
    const hiddenRole = document.getElementById("hiddenRole");
    const roleRadios = document.querySelectorAll('input[name="userRole"]');
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const statusBanner = document.getElementById("authStatusBanner");

    if (roleDropdownBtn && roleOptionsCard) {
        roleDropdownBtn.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            roleOptionsCard.classList.toggle("show");
            roleDropdownBtn.classList.toggle("active");
        });
    }

    roleRadios.forEach(function (radio) {
        radio.addEventListener("change", function () {
            if (selectedRoleText) selectedRoleText.textContent = "Role: " + this.value;
            if (hiddenRole) hiddenRole.value = this.value;
            if (roleOptionsCard) roleOptionsCard.classList.remove("show");
            if (roleDropdownBtn) roleDropdownBtn.classList.remove("active");
        });
    });

    document.addEventListener("click", function (e) {
        if (roleOptionsCard && roleDropdownBtn && !roleDropdownBtn.contains(e.target) && !roleOptionsCard.contains(e.target)) {
            roleOptionsCard.classList.remove("show");
            roleDropdownBtn.classList.remove("active");
        }
    });

    function checkRole(e) {
        if (!hiddenRole || !hiddenRole.value) {
            e.preventDefault();
            if (roleOptionsCard) roleOptionsCard.classList.add("show");
            if (statusBanner) {
                statusBanner.className = "status-banner error";
                statusBanner.textContent = "Please select Driver or Passenger first.";
            }
        }
    }

    if (loginForm) loginForm.addEventListener("submit", checkRole);
    if (registerForm) registerForm.addEventListener("submit", checkRole);
});
// IPAKITA ANG STATUS MESSAGE SA IBABA NG FORM (WALANG BROWSER ALERT POP-UP)
window.addEventListener("load", function () {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const msg = params.get("msg");
    const banner = document.getElementById("authStatusBanner");

    if (status && msg && banner) {
        banner.className = "status-banner " + (status === "success" ? "success" : "error");
        banner.textContent = msg;
        banner.style.display = "block";
    }
});
// CONTINUE WITH GOOGLE BUTTON HANDLER (IN-PAGE MESSAGE)
document.addEventListener("DOMContentLoaded", function () {
    const googleBtn = document.querySelector(".button-google");
    const banner = document.getElementById("authStatusBanner");

    if (googleBtn) {
        googleBtn.addEventListener("click", function (e) {
            e.preventDefault();
            if (banner) {
                banner.className = "status-banner error";
                banner.textContent = "Google Sign-In is currently unavailable in demo mode. Please log in using your registered mobile number or email.";
                banner.style.display = "block";
            }
        });
    }
});
