// VELOSHOP — Main Application Controller
let filteredProducts = [...PRODUCTS_DATA];
let visibleLimit = 16;
let currentQuickFilter = "all";

function showToast(message, isError = false) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast ${isError ? "error" : ""}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3800);
}

// THEME (DARK / LIGHT)
function initTheme() {
  const savedTheme = localStorage.getItem("veloshop_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("veloshop_theme", next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const icon = document.getElementById("themeIcon");
  if (theme === "dark") {
    icon.className = "fa-solid fa-sun";
  } else {
    icon.className = "fa-solid fa-moon";
  }
}

// CAROUSEL WITH AUTOPLAY, BUTTONS, DOTS & TOUCH SWIPE
function initCarousel() {
  const slides = document.querySelectorAll(".carousel-slide");
  const dotsContainer = document.getElementById("carouselDots");
  const prevBtn = document.getElementById("carouselPrev");
  const nextBtn = document.getElementById("carouselNext");
  const carousel = document.getElementById("heroCarousel");
  let currentIndex = 0;
  let interval;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = `carousel-dot ${i === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `Slide ${i + 1}`);
    dot.addEventListener("click", () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll(".carousel-dot");

  function goToSlide(index) {
    slides[currentIndex].classList.remove("active");
    dots[currentIndex].classList.remove("active");
    currentIndex = (index + slides.length) % slides.length;
    slides[currentIndex].classList.add("active");
    dots[currentIndex].classList.add("active");
  }

  function startAuto() {
    interval = setInterval(() => goToSlide(currentIndex + 1), 5000);
  }

  function resetAuto() {
    clearInterval(interval);
    startAuto();
  }

  prevBtn.addEventListener("click", () => {
    goToSlide(currentIndex - 1);
    resetAuto();
  });

  nextBtn.addEventListener("click", () => {
    goToSlide(currentIndex + 1);
    resetAuto();
  });

  // Mobile touch swipe
  let touchStartX = 0;
  carousel.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      goToSlide(diff > 0 ? currentIndex - 1 : currentIndex + 1);
      resetAuto();
    }
  }, { passive: true });

  startAuto();
}

// RENDER CATEGORIES
function renderCategories() {
  const grid = document.getElementById("categoriesGrid");
  const catSelect = document.getElementById("categoryFilter");

  grid.innerHTML = CATEGORIES_DATA.map((cat) => {
    const count = PRODUCTS_DATA.filter((p) => p.category === cat.key).length;
    return `
      <div class="category-card" data-cat="${cat.key}">
        <i class="fa-solid ${cat.icon}"></i>
        <h4>${cat[currentLang] || cat.uz}</h4>
        <span>${count} ${t("card_pcs")}</span>
      </div>
    `;
  }).join("");

  // Populate select dropdown
  const currentSelected = catSelect.value;
  catSelect.innerHTML = `<option value="all">${t("opt_all_categories")}</option>` +
    CATEGORIES_DATA.map((c) => `<option value="${c.key}">${c[currentLang] || c.uz}</option>`).join("");
  catSelect.value = currentSelected || "all";

  grid.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      const selectedCat = card.getAttribute("data-cat");
      document.getElementById("categoryFilter").value = selectedCat;
      applyFilters();
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function populateBrandsFilter() {
  const brandSelect = document.getElementById("brandFilter");
  const brands = [...new Set(PRODUCTS_DATA.map((p) => p.brand))].sort();
  const currentVal = brandSelect.value;
  brandSelect.innerHTML = `<option value="all">${t("opt_all_brands")}</option>` +
    brands.map((b) => `<option value="${b}">${b}</option>`).join("");
  brandSelect.value = currentVal || "all";
}

// PRODUCT CARD HTML BUILDER
function createProductCardHTML(p) {
  const descText = p.desc[currentLang] || p.desc.uz;
  return `
    <article class="product-card">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <div class="card-badges">
          ${p.discount > 0 ? `<span class="badge-discount">-${p.discount}%</span>` : ""}
          ${p.isNew ? `<span class="badge-new">NEW</span>` : ""}
        </div>
        <span class="stock-badge">${t("card_in_stock")} ${p.stock} ${t("card_pcs")}</span>
      </div>
      <div class="product-body">
        <div class="product-meta-top">
          <span>${p.brand}</span>
          <span>${p.category}</span>
        </div>
        <h3 class="product-title">${p.name}</h3>
        <p class="product-desc">${descText}</p>
        <div class="product-specs">
          <div class="spec-item">
            <span>${t("card_frame")}</span>
            <strong>${p.frame.split(" ")[0]}</strong>
          </div>
          <div class="spec-item">
            <span>${t("card_wheel")}</span>
            <strong>${p.wheelSize}</strong>
          </div>
          <div class="spec-item">
            <span>${t("card_speed")}</span>
            <strong>${p.speeds.split(" ")[0]}</strong>
          </div>
        </div>
        <div class="product-price-box">
          ${p.oldPrice ? `<span class="old-price">${formatPrice(p.oldPrice)}</span>` : ""}
          <div class="current-price">${formatPrice(p.price)}</div>
        </div>
        <div class="product-actions">
          <button class="btn btn-outline" onclick="openProductDetails(${p.id})" title="Batafsil">
            <i class="fa-solid fa-eye"></i>
          </button>
          <button class="btn btn-outline" onclick="addToCart(${p.id})">
            <i class="fa-solid fa-cart-plus"></i> ${t("btn_add_cart")}
          </button>
          <button class="btn btn-primary" onclick="openOrderModal(${p.id})">
            ${t("btn_order_now")}
          </button>
        </div>
      </div>
    </article>
  `;
}

// FILTER & SORT PIPELINE
function applyFilters() {
  const query = document.getElementById("catalogSearchInput").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const brand = document.getElementById("brandFilter").value;
  const sort = document.getElementById("sortFilter").value;

  filteredProducts = PRODUCTS_DATA.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.model.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    const matchesCat = category === "all" || p.category === category;
    const matchesBrand = brand === "all" || p.brand === brand;

    let matchesQuick = true;
    if (currentQuickFilter === "bestseller") matchesQuick = p.isBestseller;
    if (currentQuickFilter === "newest") matchesQuick = p.isNew;
    if (currentQuickFilter === "discount") matchesQuick = p.discount > 0;

    return matchesSearch && matchesCat && matchesBrand && matchesQuick;
  });

  if (sort === "price_asc") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sort === "price_desc") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sort === "bestseller") {
    filteredProducts.sort((a, b) => (b.isBestseller === a.isBestseller ? 0 : b.isBestseller ? 1 : -1));
  } else if (sort === "newest") {
    filteredProducts.sort((a, b) => (b.isNew === a.isNew ? 0 : b.isNew ? 1 : -1));
  } else if (sort === "discount") {
    filteredProducts.sort((a, b) => b.discount - a.discount);
  }

  visibleLimit = 16;
  renderCatalogGrid();
}

function renderCatalogGrid() {
  const grid = document.getElementById("productsGrid");
  const totalEl = document.getElementById("totalFilteredCount");
  const loadMoreBtn = document.getElementById("loadMoreBtn");

  totalEl.textContent = filteredProducts.length;

  if (filteredProducts.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 48px; color: var(--text-secondary);">
      <p>${t("no_products")}</p>
    </div>`;
    loadMoreBtn.classList.add("hidden");
    return;
  }

  const slice = filteredProducts.slice(0, visibleLimit);
  grid.innerHTML = slice.map(createProductCardHTML).join("");

  if (visibleLimit >= filteredProducts.length) {
    loadMoreBtn.classList.add("hidden");
  } else {
    loadMoreBtn.classList.remove("hidden");
  }
}

function renderSpecialSections() {
  const discounts = PRODUCTS_DATA.filter((p) => p.discount >= 20).slice(0, 4);
  document.getElementById("discountProductsGrid").innerHTML = discounts.map(createProductCardHTML).join("");

  const bestsellers = PRODUCTS_DATA.filter((p) => p.isBestseller).slice(0, 4);
  document.getElementById("bestsellerProductsGrid").innerHTML = bestsellers.map(createProductCardHTML).join("");
}

// PRODUCT DETAILS MODAL
function openProductDetails(productId) {
  const p = PRODUCTS_DATA.find((item) => item.id === productId);
  if (!p) return;

  const descText = p.desc[currentLang] || p.desc.uz;
  const body = document.getElementById("productModalBody");
  body.innerHTML = `
    <div class="product-modal-grid">
      <div>
        <img src="${p.image}" alt="${p.name}" />
      </div>
      <div>
        <span class="badge-tag">${p.category}</span>
        <h2 style="margin-bottom: 8px;">${p.name}</h2>
        <p style="color: var(--text-secondary); margin-bottom: 16px;">${descText}</p>
        <div style="display:grid; gap:8px; background: var(--bg-input); padding:14px; border-radius:10px; margin-bottom:18px; font-size:0.9rem;">
          <div><strong>Brend:</strong> ${p.brand}</div>
          <div><strong>Model:</strong> ${p.model}</div>
          <div><strong>${t("card_frame")}:</strong> ${p.frame}</div>
          <div><strong>${t("card_wheel")}:</strong> ${p.wheelSize}</div>
          <div><strong>${t("card_speed")}:</strong> ${p.speeds}</div>
          <div><strong>${t("card_in_stock")}</strong> ${p.stock} ${t("card_pcs")}</div>
        </div>
        <div style="margin-bottom: 18px;">
          ${p.oldPrice ? `<span class="old-price">${formatPrice(p.oldPrice)}</span>` : ""}
          <div class="current-price" style="font-size:1.5rem;">${formatPrice(p.price)}</div>
        </div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px;">
          <button class="btn btn-outline" onclick="addToCart(${p.id}); document.getElementById('productModalBackdrop').classList.remove('open');">
            <i class="fa-solid fa-cart-plus"></i> ${t("btn_add_cart")}
          </button>
          <button class="btn btn-primary" onclick="document.getElementById('productModalBackdrop').classList.remove('open'); openOrderModal(${p.id});">
            ${t("btn_order_now")}
          </button>
        </div>
      </div>
    </div>
  `;
  document.getElementById("productModalBackdrop").classList.add("open");
}

// EVENT LISTENERS INIT
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initCarousel();
  initAuth();

  // Language selector
  const langSelect = document.getElementById("langSelect");
  langSelect.value = currentLang;
  applyTranslations();

  langSelect.addEventListener("change", (e) => {
    currentLang = e.target.value;
    localStorage.setItem("veloshop_lang", currentLang);
    applyTranslations();
    renderCategories();
    renderCatalogGrid();
    renderSpecialSections();
    updateCartUI();
  });

  renderCategories();
  populateBrandsFilter();
  applyFilters();
  renderSpecialSections();
  updateCartUI();

  // Filter events
  document.getElementById("catalogSearchInput").addEventListener("input", applyFilters);
  document.getElementById("categoryFilter").addEventListener("change", applyFilters);
  document.getElementById("brandFilter").addEventListener("change", applyFilters);
  document.getElementById("sortFilter").addEventListener("change", applyFilters);

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    document.getElementById("catalogSearchInput").value = "";
    document.getElementById("categoryFilter").value = "all";
    document.getElementById("brandFilter").value = "all";
    document.getElementById("sortFilter").value = "default";
    currentQuickFilter = "all";
    document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    document.querySelector('.pill[data-quick="all"]').classList.add("active");
    applyFilters();
  });

  document.getElementById("resetCatBtn").addEventListener("click", () => {
    document.getElementById("categoryFilter").value = "all";
    applyFilters();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  // Quick pills
  document.querySelectorAll(".pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      currentQuickFilter = pill.getAttribute("data-quick");
      applyFilters();
    });
  });

  // Load more
  document.getElementById("loadMoreBtn").addEventListener("click", () => {
    visibleLimit += 16;
    renderCatalogGrid();
  });

  // Brand cards click
  document.querySelectorAll(".brand-card").forEach((card) => {
    card.addEventListener("click", () => {
      const b = card.getAttribute("data-brand");
      const brandSelect = document.getElementById("brandFilter");
      if ([...brandSelect.options].some((o) => o.value === b)) {
        brandSelect.value = b;
        applyFilters();
        document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Category jump links
  document.querySelectorAll("[data-category-jump]").forEach((el) => {
    el.addEventListener("click", () => {
      const cat = el.getAttribute("data-category-jump");
      document.getElementById("categoryFilter").value = cat;
      applyFilters();
    });
  });

  document.getElementById("viewAllDiscountsBtn").addEventListener("click", () => {
    currentQuickFilter = "discount";
    document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    document.querySelector('.pill[data-quick="discount"]').classList.add("active");
    applyFilters();
  });

  // Navbar search dropdown
  const searchDropdown = document.getElementById("searchDropdown");
  document.getElementById("searchToggleBtn").addEventListener("click", () => {
    searchDropdown.classList.toggle("open");
    document.getElementById("topSearchInput").focus();
  });
  document.getElementById("searchCloseBtn").addEventListener("click", () => {
    searchDropdown.classList.remove("open");
  });
  document.getElementById("topSearchGoBtn").addEventListener("click", () => {
    const val = document.getElementById("topSearchInput").value;
    document.getElementById("catalogSearchInput").value = val;
    applyFilters();
    searchDropdown.classList.remove("open");
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  // Hamburger mobile menu
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navLinks = document.getElementById("navLinks");
  hamburgerBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
  navLinks.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => navLinks.classList.remove("open"));
  });

  // Cart drawer
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  document.getElementById("cartToggleBtn").addEventListener("click", () => {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("open");
  });
  document.getElementById("cartCloseBtn").addEventListener("click", () => {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
  });
  cartBackdrop.addEventListener("click", () => {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
  });
  document.getElementById("clearCartBtn").addEventListener("click", clearCart);
  document.getElementById("checkoutOpenBtn").addEventListener("click", () => openOrderModal(null));

  // Modals close
  document.getElementById("productModalClose").addEventListener("click", () => {
    document.getElementById("productModalBackdrop").classList.remove("open");
  });
  document.getElementById("orderModalClose").addEventListener("click", () => {
    document.getElementById("orderModalBackdrop").classList.remove("open");
  });

  // Order form submit
  document.getElementById("orderForm").addEventListener("submit", submitOrderToTelegram);

  // FAQ Accordion
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      item.classList.toggle("open");
    });
  });
});
