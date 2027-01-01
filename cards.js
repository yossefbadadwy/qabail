(async function () {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  const BOX_SIZES = [
    { ml: 5, price: 250 },
    { ml: 10, price: 350 }
  ];

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("ar-EG");

  const items = await loadProducts();

  grid.innerHTML = items.map((p) => {
    const isBox = String(p.id).startsWith("discovery");
    const sizes = isBox ? BOX_SIZES : SIZES;

    const sizesHtml = sizes.map((s, i) =>
      `<button type="button" class="card-size-btn${i === 0 ? " active" : ""}" data-price="${s.price}" data-label="${s.ml} ml">${s.ml} ml</button>`
    ).join("");

    const priceNum = sizes[0].price;
    const notes = p.top
      ? `الافتتاحية: ${p.top} • القلب: ${p.heart} • القاعدة: ${p.base}`
      : (p.note || p.mood || "");

    return `
      <article class="perfume-card" data-id="${esc(p.id)}" data-name="${esc(p.name)}"
        data-inspired="${esc(p.inspired || "")}" data-notes="${esc(notes)}" data-desc="${esc(p.desc || "")}">
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}
        <div class="card-img-wrap">
          <img src="${esc(p.img)}" alt="${esc(p.name)}">
        </div>
        <div class="card-head">
          <h3>${esc(p.name)}</h3>
          <span class="live-price">${fmt(priceNum)} جنيه</span>
        </div>
        ${p.inspired ? `<p class="inspired">${esc(p.inspired)}</p>` : ""}
        <p class="mood">${esc(p.mood || "")}</p>
        <div class="card-sizes" role="group" aria-label="اختر الحجم">${sizesHtml}</div>
        <div class="card-controls">
          <div class="qty-box">
            <button type="button" class="qty-btn minus" aria-label="تقليل الكمية">−</button>
            <span class="qty-val">1</span>
            <button type="button" class="qty-btn plus" aria-label="زيادة الكمية">+</button>
          </div>
        </div>
        <button type="button" class="btn add-to-cart"
          data-id="${esc(p.id)}" data-name="${esc(p.name)}"
          data-size="${sizes[0].ml} ml" data-price="${priceNum}">أضف للسلة</button>
      </article>`;
  }).join("");

  const s = document.createElement("script");
  s.src = "script.js";
  document.body.appendChild(s);
})();