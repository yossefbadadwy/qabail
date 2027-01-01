/* لوحة العطر: تكبير الصورة في نفس الصفحة مع إبقاء الخلفية ظاهرة وعليها بلور */
(function () {
  const DEFAULT_SIZES = [{ ml: 30, price: 300 }, { ml: 50, price: 450 }];
  const BOX = [{ ml: 5, price: 250 }, { ml: 10, price: 350 }];
  const NAME_TO_ID = {
    "أفق": "afaq",
    "نفيس": "nafees",
    "شموخ": "shumookh",
    "فتنة": "fitna",
    "طيف": "tayf",
    "عتيق": "ateeq",
    "العود العماني": "oud-omani",
    "Discovery Box": "discovery-5ml"
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("ar-EG");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = document.createElement("style");
  css.textContent = `
  body.pp-lock { overflow: hidden; }
  body.pp-lock .header,
  body.pp-lock .hero,
  body.pp-lock .section,
  body.pp-lock .footer,
  body.pp-lock .bottom-nav,
  body.pp-lock .marquee {
    transition: filter .35s ease, opacity .35s ease;
  }
  @media (hover: hover) and (min-width: 900px) {
    body.pp-lock .header,
    body.pp-lock .hero,
    body.pp-lock .section:not(#perfumes),
    body.pp-lock .footer,
    body.pp-lock .bottom-nav,
    body.pp-lock .marquee,
    body.pp-lock #products-grid .perfume-card:not(.pp-active-card) {
      filter: blur(4px);
    }
  }
  .perfume-card.pp-active-card {
    position: relative;
    z-index: 25;
    border-color: var(--accent, #D4A84B);
    box-shadow: 0 0 0 1px rgba(232, 200, 119, .6), 0 22px 60px rgba(232, 200, 119, .28);
  }
  #pp {
    position: fixed;
    inset: 0;
    z-index: 9000;
    background: rgba(6, 5, 4, .56);
    opacity: 0;
    transition: opacity .38s ease;
    overflow-y: auto;
  }
  #pp.open { opacity: 1; }
  @media (hover: hover) and (min-width: 900px) {
    #pp {
      background: rgba(6, 5, 4, .42);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
    }
  }
  .pp-stage {
    min-height: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
    direction: ltr;
    align-items: center;
    gap: 4vw;
    padding: 6vh 5vw;
  }
  .pp-imgbox { display: grid; place-items: center; }
  .pp-imgbox img {
    width: min(440px, 100%);
    max-height: 78vh;
    object-fit: cover;
    border-radius: 16px;
    border: 1px solid #4A3A22;
    box-shadow: 0 0 90px rgba(232, 200, 119, .25), 0 30px 70px rgba(0, 0, 0, .6);
    transform-origin: top left;
    will-change: transform;
  }
  .pp-panel {
    direction: rtl;
    background: rgba(21, 16, 12, .95);
    border: 1px solid #4A3A22;
    border-radius: 16px;
    padding: 28px 30px;
    max-width: 520px;
    color: #F1E6CF;
  }
  .pp-panel .pp-anim {
    opacity: 0;
    transform: translateX(22px);
    transition: opacity .45s ease, transform .45s ease;
  }
  #pp.open .pp-panel .pp-anim { opacity: 1; transform: none; }
  #pp.open .pp-panel .pp-anim:nth-child(1) { transition-delay: .16s; }
  #pp.open .pp-panel .pp-anim:nth-child(2) { transition-delay: .22s; }
  #pp.open .pp-panel .pp-anim:nth-child(3) { transition-delay: .28s; }
  #pp.open .pp-panel .pp-anim:nth-child(4) { transition-delay: .34s; }
  #pp.open .pp-panel .pp-anim:nth-child(5) { transition-delay: .40s; }
  #pp.open .pp-panel .pp-anim:nth-child(6) { transition-delay: .46s; }
  .pp-panel h2 { margin: 0; font: 700 40px 'Reem Kufi', sans-serif; color: #E8C877; }
  .pp-sub { margin: 2px 0 0; color: #CDBFA3; font-size: 15px; }
  .pp-mood { margin: 8px 0 0; color: #D4A84B; font-weight: 700; }
  .pp-desc { margin: 14px 0; }
  .pp-notes { display: grid; gap: 8px; margin: 6px 0 14px; }
  .pp-note {
    display: flex;
    justify-content: space-between;
    gap: 14px;
    padding: 9px 12px;
    border: 1px solid #4A3A22;
    border-radius: 10px;
    background: #0A0A0A;
  }
  .pp-note b { color: #E8C877; white-space: nowrap; }
  .pp-note span { color: #CDBFA3; text-align: left; }
  .pp-sizes { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0; }
  .pp-sizes button {
    cursor: pointer;
    padding: 8px 18px;
    border-radius: 999px;
    border: 1px solid #4A3A22;
    background: #0A0A0A;
    color: #F1E6CF;
    font: 700 15px 'Tajawal', sans-serif;
  }
  .pp-sizes button.on { border-color: #D4A84B; color: #E8C877; box-shadow: 0 0 0 1px #D4A84B; }
  .pp-buy { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
  .pp-price { font: 700 26px 'Tajawal', sans-serif; color: #D4A84B; }
  .pp-qty { display: flex; align-items: center; gap: 10px; }
  .pp-qty button {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid #D4A84B;
    background: #7A2E22;
    color: #E8C877;
    font-size: 18px;
    cursor: pointer;
  }
  .pp-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
  .pp-actions .btn { cursor: pointer; border: 0; font: 700 16px 'Tajawal', sans-serif; }
  .pp-full { display: inline-block; margin-top: 14px; color: #CDBFA3; font-size: 14px; text-decoration: underline; }
  .pp-close {
    position: fixed;
    top: 14px;
    left: 14px;
    z-index: 9001;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid #4A3A22;
    background: #15100C;
    color: #E8C877;
    font-size: 22px;
    cursor: pointer;
  }
  @media (max-width: 820px) {
    .pp-stage { grid-template-columns: 1fr; direction: rtl; padding: 70px 16px 30px; gap: 18px; }
    .pp-imgbox img { max-height: 38vh; width: auto; max-width: 100%; }
    .pp-panel { max-width: none; padding: 20px; }
    .pp-panel h2 { font-size: 32px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .pp-panel .pp-anim { transition: none; opacity: 1; transform: none; }
    #pp { transition: none; }
  }
  `;
  document.head.appendChild(css);

  let cache = null, openCard = null, root = null;

  function resolveProductId(card) {
    if (card.dataset.id) return card.dataset.id;
    const imgSrc = card.querySelector("img")?.getAttribute("src") || "";
    const matchImg = imgSrc.match(/images\/([^/.]+)\./);
    if (matchImg && matchImg[1]) return matchImg[1];
    const name = (card.dataset.name || "").trim();
    return NAME_TO_ID[name] || "";
  }

  function getBaseSizes() {
    if (typeof SIZES !== "undefined" && Array.isArray(SIZES) && SIZES.length) {
      return SIZES;
    }
    return DEFAULT_SIZES;
  }

  async function products() {
    if (!cache) {
      const list = typeof loadProducts === "function"
        ? await loadProducts()
        : (typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS) ? PRODUCTS : []);
      cache = Object.fromEntries(list.map((p) => [p.id, p]));
    }
    return cache;
  }

  function close() {
    if (!root) return;
    const r = root, card = openCard, img = r.querySelector(".pp-imgbox img");
    root = null;
    openCard = null;
    r.classList.remove("open");
    if (card) card.classList.remove("pp-active-card");
    const wrap = card && card.querySelector(".card-img-wrap, img");
    if (img && wrap && !reduce) {
      const S = wrap.getBoundingClientRect();
      const F = img.getBoundingClientRect();
      if (S.width && S.height && F.width && F.height) {
        img.style.transition = "transform .45s cubic-bezier(.4,0,.2,1)";
        img.style.transform = `translate(${S.left - F.left}px,${S.top - F.top}px) scale(${S.width / F.width},${S.height / F.height})`;
      }
    }
    setTimeout(() => {
      r.remove();
      document.body.classList.remove("pp-lock");
    }, reduce ? 0 : 450);
  }

  async function open(card) {
    if (root) return;
    const pid = resolveProductId(card);
    const map = await products();
    const fallbackImg = card.querySelector("img")?.getAttribute("src") || "";
    const fallbackName = card.dataset.name || card.querySelector("h3")?.textContent?.trim() || "عطر";
    const p = map[pid] || {
      id: pid || "perfume",
      name: fallbackName,
      img: fallbackImg,
      mood: "",
      desc: card.querySelector("p")?.textContent?.trim() || ""
    };

    const isBox = String(p.id).startsWith("discovery");
    const sizes = isBox ? BOX : getBaseSizes();

    const activeSizeBtn = card.querySelector(".card-size-btn.active");
    let si = 0;
    if (activeSizeBtn) {
      const idx = sizes.findIndex((s) => `${s.ml} ml` === activeSizeBtn.dataset.label || Number(s.price) === Number(activeSizeBtn.dataset.price));
      if (idx >= 0) si = idx;
    }

    let qty = Math.max(1, Number(card.querySelector(".qty-val")?.textContent) || 1);

    const notes = p.top
      ? `<div class="pp-notes pp-anim">
          <div class="pp-note"><b>الافتتاحية</b><span>${esc(p.top)}</span></div>
          <div class="pp-note"><b>القلب</b><span>${esc(p.heart)}</span></div>
          <div class="pp-note"><b>القاعدة</b><span>${esc(p.base)}</span></div>
        </div>`
      : (p.note ? `<p class="pp-sub pp-anim">${esc(p.note)}</p>` : "");

    card.classList.add("pp-active-card");
    root = document.createElement("div");
    root.id = "pp";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", p.name);
    root.innerHTML = `
      <button type="button" class="pp-close" aria-label="إغلاق">✕</button>
      <div class="pp-stage">
        <div class="pp-imgbox"><img src="${esc(p.img)}" alt="${esc(p.name)}"></div>
        <div class="pp-panel">
          <div class="pp-anim">
            <h2>${esc(p.name)}</h2>
            ${p.inspired ? `<p class="pp-sub">${esc(p.inspired)}</p>` : ""}
            ${p.mood ? `<p class="pp-mood">${esc(p.mood)}</p>` : ""}
          </div>
          ${p.desc ? `<p class="pp-desc pp-anim">${esc(p.desc)}</p>` : ""}
          ${notes}
          <div class="pp-sizes pp-anim">
            ${sizes.map((s, i) => `<button type="button" data-i="${i}" class="${i === si ? "on" : ""}">${s.ml} مل</button>`).join("")}
          </div>
          <div class="pp-buy pp-anim">
            <span class="pp-price"></span>
            <div class="pp-qty">
              <button type="button" data-q="-1" aria-label="تقليل">−</button>
              <b class="pp-q">${qty}</b>
              <button type="button" data-q="1" aria-label="زيادة">+</button>
            </div>
          </div>
          <div class="pp-anim">
            <div class="pp-actions">
              <button type="button" class="btn pp-add">أضف للسلة</button>
              <a class="btn pp-wa" target="_blank" rel="noopener">اطلب على واتساب</a>
            </div>
            <a class="pp-full" href="perfume.html?id=${encodeURIComponent(p.id)}">صفحة العطر الكاملة ←</a>
          </div>
        </div>
      </div>`;
    document.body.appendChild(root);
    document.body.classList.add("pp-lock");

    const priceEl = root.querySelector(".pp-price");
    const qEl = root.querySelector(".pp-q");
    const wa = root.querySelector(".pp-wa");

    function refresh() {
      const s = sizes[si] || DEFAULT_SIZES[0];
      priceEl.textContent = fmt(s.price * qty) + " جنيه";
      qEl.textContent = qty;
      const waNum = typeof WA !== "undefined" ? WA : "201097268289";
      wa.href = `https://wa.me/${waNum}?text=` + encodeURIComponent(`أهلاً، عايز أطلب ${p.name} حجم ${s.ml} مل (عدد ${qty}) من قبائل`);
    }
    refresh();

    root.addEventListener("click", (e) => {
      const sz = e.target.closest(".pp-sizes button");
      if (sz) {
        si = Number(sz.dataset.i);
        root.querySelectorAll(".pp-sizes button").forEach((b, i) => b.classList.toggle("on", i === si));
        refresh();
        return;
      }
      const q = e.target.closest(".pp-qty button");
      if (q) {
        qty = Math.max(1, qty + Number(q.dataset.q));
        refresh();
        return;
      }
      if (e.target.closest(".pp-add")) {
        const s = sizes[si] || DEFAULT_SIZES[0];
        window.QabailCart && window.QabailCart.addToCart({
          id: p.id,
          name: p.name,
          size: s.ml + " ml",
          price: s.price,
          qty
        });
        const b = e.target.closest(".pp-add");
        b.textContent = "تمت الإضافة ✓";
        setTimeout(() => { b.textContent = "أضف للسلة"; }, 1200);
        return;
      }
      if (
        e.target.closest(".pp-close") ||
        e.target.classList.contains("pp-stage") ||
        e.target.classList.contains("pp-imgbox") ||
        e.target === root
      ) {
        close();
      }
    });

    const img = root.querySelector(".pp-imgbox img");
    const wrap = card.querySelector(".card-img-wrap, img");
    openCard = card;

    if (!reduce && wrap) {
      const S = wrap.getBoundingClientRect();
      const F = img.getBoundingClientRect();
      if (S.width && S.height && F.width && F.height) {
        img.style.transition = "none";
        img.style.transform = `translate(${S.left - F.left}px,${S.top - F.top}px) scale(${S.width / F.width},${S.height / F.height})`;
        img.getBoundingClientRect();
        img.style.transition = "transform .65s cubic-bezier(.2,.8,.2,1)";
      }
    }
    requestAnimationFrame(() => {
      root.classList.add("open");
      img.style.transform = "none";
    });
    root.querySelector(".pp-close").focus({ preventScroll: true });
  }

  document.addEventListener("click", (e) => {
    const card = e.target.closest && e.target.closest(".perfume-card");
    if (!card || e.target.closest("button, a, .qty-box, .card-sizes, .idea-btn")) return;
    e.preventDefault();
    e.stopPropagation();
    open(card);
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
})();