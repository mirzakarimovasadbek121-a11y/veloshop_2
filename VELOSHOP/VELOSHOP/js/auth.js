// VELOSHOP — Authentication Modal (Demo Client Auth + Production Architecture Notes)
function initAuth() {
  const authOpenBtn = document.getElementById("authOpenBtn");
  const authModalBackdrop = document.getElementById("authModalBackdrop");
  const authModalClose = document.getElementById("authModalClose");
  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const authTabs = document.querySelectorAll(".auth-tab");

  function updateAuthButton() {
    const user = JSON.parse(localStorage.getItem("veloshop_user") || "null");
    if (user) {
      authOpenBtn.innerHTML = `<i class="fa-solid fa-user-check"></i> ${user.firstName}`;
      authOpenBtn.removeAttribute("data-i18n");
    } else {
      authOpenBtn.setAttribute("data-i18n", "nav_register");
      authOpenBtn.textContent = t("nav_register");
    }
  }

  authOpenBtn.addEventListener("click", () => {
    const user = JSON.parse(localStorage.getItem("veloshop_user") || "null");
    if (user) {
      if (confirm(`${user.firstName} ${user.lastName} (${user.email}) — Akkauntdan chiqishni xohlaysizmi?`)) {
        localStorage.removeItem("veloshop_user");
        updateAuthButton();
        showToast("Tizimdan chiqildi.");
      }
      return;
    }
    authModalBackdrop.classList.add("open");
  });

  authModalClose.addEventListener("click", () => {
    authModalBackdrop.classList.remove("open");
  });

  authTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      authTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.getAttribute("data-auth-tab");
      if (target === "register") {
        registerForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
      } else {
        loginForm.classList.remove("hidden");
        registerForm.classList.add("hidden");
      }
    });
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const firstName = document.getElementById("regFirstName").value.trim();
    const lastName = document.getElementById("regLastName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const pass = document.getElementById("regPassword").value;
    const confirmPass = document.getElementById("regConfirmPassword").value;
    const errEl = document.getElementById("registerError");

    errEl.textContent = "";

    if (pass !== confirmPass) {
      errEl.textContent = "Parollar bir-biriga mos kelmadi!";
      return;
    }

    if (phone.length < 9) {
      errEl.textContent = "Telefon raqamini to‘g‘ri kiriting!";
      return;
    }

    const users = JSON.parse(localStorage.getItem("veloshop_users_db") || "[]");
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      errEl.textContent = "Bu email allaqachon ro‘yxatdan o‘tgan!";
      return;
    }

    const newUser = { firstName, lastName, phone, email, pass };
    users.push(newUser);
    localStorage.setItem("veloshop_users_db", JSON.stringify(users));
    localStorage.setItem("veloshop_user", JSON.stringify({ firstName, lastName, phone, email }));

    updateAuthButton();
    authModalBackdrop.classList.remove("open");
    registerForm.reset();
    showToast(`Xush kelibsiz, ${firstName}! Ro‘yxatdan o‘tish muvaffaqiyatli yakunlandi.`);
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value;
    const errEl = document.getElementById("loginError");
    errEl.textContent = "";

    const users = JSON.parse(localStorage.getItem("veloshop_users_db") || "[]");
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.pass === pass);

    if (!found) {
      errEl.textContent = "Email yoki parol noto‘g‘ri!";
      return;
    }

    localStorage.setItem(
      "veloshop_user",
      JSON.stringify({ firstName: found.firstName, lastName: found.lastName, phone: found.phone, email: found.email })
    );
    updateAuthButton();
    authModalBackdrop.classList.remove("open");
    loginForm.reset();
    showToast(`Xush kelibsiz, ${found.firstName}!`);
  });

  updateAuthButton();
}
