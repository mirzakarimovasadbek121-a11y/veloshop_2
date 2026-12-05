// VELOSHOP — Shopping Cart & Telegram Order Checkout
let cart = JSON.parse(localStorage.getItem("veloshop_cart") || "[]");
let directOrderItems = null; // Used if user clicks "Buyurtma" directly on a card

function saveCart() {
  localStorage.setItem("veloshop_cart", JSON.stringify(cart));
  updateCartUI();
}

function formatPrice(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + t("currency");
}

function addToCart(productId, qty = 1) {
  const product = PRODUCTS_DATA.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty = Math.min(product.stock, existing.qty + qty);
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }
  saveCart();
  showToast(`${product.name} — ${t("toast_added")}`);
}

function changeCartQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  const newQty = item.qty + delta;
  if (newQty < 1) return; // Never go below 1
  item.qty = newQty;
  saveCart();
}

function removeFromCart(productId) {
  cart = cart.filter((i) => i.id !== productId);
  saveCart();
}

function clearCart() {
  cart = [];
  saveCart();
}

function updateCartUI() {
  const countEl = document.getElementById("cartCount");
  const container = document.getElementById("cartItemsContainer");
  const totalEl = document.getElementById("cartTotalPrice");

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (countEl) countEl.textContent = totalCount;
  if (totalEl) totalEl.textContent = formatPrice(totalPrice);

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding: 48px 16px; color: var(--text-secondary);">
      <i class="fa-solid fa-cart-arrow-down" style="font-size: 2.5rem; margin-bottom: 12px; opacity: 0.5;"></i>
      <p>${t("cart_empty")}</p>
    </div>`;
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeCartQty(${item.id}, -1)" aria-label="Kamaytirish">-</button>
          <span><strong>${item.qty}</strong></span>
          <button class="qty-btn" onclick="changeCartQty(${item.id}, 1)" aria-label="Oshirish">+</button>
          <button class="remove-item-btn" onclick="removeFromCart(${item.id})" title="O'chirish">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function openOrderModal(singleProductId = null) {
  let itemsToOrder = [];

  if (singleProductId) {
    const prod = PRODUCTS_DATA.find((p) => p.id === singleProductId);
    if (!prod) return;
    itemsToOrder = [{ id: prod.id, name: prod.name, price: prod.price, qty: 1 }];
    directOrderItems = itemsToOrder;
  } else {
    if (cart.length === 0) {
      showToast(t("cart_empty"), true);
      return;
    }
    itemsToOrder = [...cart];
    directOrderItems = null;
  }

  const namesSummary = itemsToOrder.map((i) => `${i.name} (x${i.qty})`).join(", ");
  const totalQty = itemsToOrder.reduce((s, i) => s + i.qty, 0);
  const grandTotal = itemsToOrder.reduce((s, i) => s + i.price * i.qty, 0);

  document.getElementById("orderProductSummary").value = namesSummary;
  document.getElementById("orderTotalQty").value = `${totalQty} ${t("card_pcs")}`;
  document.getElementById("orderModalTotal").textContent = formatPrice(grandTotal);

  document.getElementById("orderItemsReview").innerHTML = itemsToOrder
    .map(
      (i) => `
    <div style="display:flex; justify-content:space-between; font-size:0.86rem; margin-bottom:6px;">
      <span>${i.name} × ${i.qty}</span>
      <strong>${formatPrice(i.price * i.qty)}</strong>
    </div>
  `
    )
    .join("");

  // Pre-fill user if logged in
  const savedUser = JSON.parse(localStorage.getItem("veloshop_user") || "null");
  if (savedUser) {
    const nameInput = document.getElementById("customerName");
    const phoneInput = document.getElementById("customerPhone");
    if (!nameInput.value) nameInput.value = `${savedUser.firstName} ${savedUser.lastName}`;
    if (!phoneInput.value && savedUser.phone) phoneInput.value = savedUser.phone;
  }

  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartBackdrop").classList.remove("open");
  document.getElementById("orderModalBackdrop").classList.add("open");
}

async function submitOrderToTelegram(e) {
  e.preventDefault();
  const submitBtn = document.getElementById("submitOrderBtn");
  const fullName = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const note = document.getElementById("customerNote").value.trim();

  const itemsPayload = (directOrderItems || cart).map((i) => ({
    id: i.id,
    qty: i.qty
  }));

  if (!fullName || !phone || !address || itemsPayload.length === 0) {
    showToast(t("toast_order_err"), true);
    return;
  }

  submitBtn.disabled = true;
  const origHTML = submitBtn.innerHTML;
  submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Yuborilmoqda...`;

  try {
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: fullName,
        customerPhone: phone,
        customerAddress: address,
        note: note || "Izoh yo‘q",
        items: itemsPayload
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Server xatoligi");
    }

    showToast(t("toast_order_ok"));
    document.getElementById("orderForm").reset();
    document.getElementById("orderModalBackdrop").classList.remove("open");

    if (!directOrderItems) {
      clearCart();
    }
    directOrderItems = null;
  } catch (err) {
    console.error("Order submit error:", err);
    showToast(err.message || t("toast_order_err"), true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = origHTML;
  }
}
