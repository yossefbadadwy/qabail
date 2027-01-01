(function () {
  const KEY = "qabail-cart";

  function getCart() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(KEY, JSON.stringify(cart));
    renderBadge();
  }

  function addToCart(item) {
    const cart = getCart();
    const found = cart.find((c) => c.id === item.id && c.size === item.size);
    if (found) found.qty += item.qty || 1;
    else cart.push({ ...item, qty: item.qty || 1 });
    saveCart(cart);
  }

  function cartCount() {
    return getCart().reduce((n, c) => n + c.qty, 0);
  }

  function renderBadge() {
    const n = cartCount();
    document.querySelectorAll("#cart-count, .cart-count").forEach((el) => {
      el.textContent = n;
    });
  }

  // زرار "أضف للسلة" في الكارت: بياخد الحجم اللي معلّم active لحظة الضغط
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart");
    if (!btn) return;
    const card = btn.closest(".perfume-card");
    const active = card && card.querySelector(".card-size-btn.active");
    addToCart({
      id: btn.dataset.id,
      name: btn.dataset.name,
      size: active ? active.dataset.label : btn.dataset.size,
      price: active ? Number(active.dataset.price) : Number(btn.dataset.price)
    });
    btn.textContent = "تمت الإضافة ✓";
    setTimeout(() => (btn.textContent = "أضف للسلة"), 1200);
  });

  window.QabailCart = { getCart, saveCart, addToCart, renderBadge };
  renderBadge();
})();