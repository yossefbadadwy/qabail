(function () {
  const WA_NUMBER = "201097268289";
  const PAY_NUMBER = "01097268289";
  const PAY_METHODS = [
    { id: "vodafone", name: "فودافون كاش", sub: "Vodafone Cash", tag: "تحويل لحظي", ico: "📱", logo: "images/pay-vodafone.png", color: "#C8102E", transfer: true },
    { id: "instapay", name: "إنستا باي", sub: "InstaPay", tag: "تحويل فوري", ico: "⚡", logo: "images/pay-instapay.png", color: "#6B3FA0", transfer: true },
    { id: "cod", name: "الدفع عند الاستلام", sub: "Cash on Delivery", tag: "ادفع للمندوب", ico: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#7A2E22" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 10v.01M18 14v.01"/></svg>', color: "#fff", transfer: false }
  ];
  let payId = "";
  const FREE_SHIPPING_AT = 1000;
  const DELIVERY_FEE = 100;
  const GOVERNORATES = [
    "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "البحيرة", "الفيوم", "الغربية",
    "الإسماعيلية", "المنوفية", "المنيا", "القليوبية", "الوادي الجديد", "السويس",
    "أسوان", "أسيوط", "بني سويف", "بورسعيد", "دمياط", "الشرقية", "كفر الشيخ",
    "مطروح", "الأقصر", "قنا", "شمال سيناء", "جنوب سيناء", "البحر الأحمر", "سوهاج"
  ];

  const itemsEl = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  const cart = window.QabailCart;

  const fmt = (n) => Number(n).toLocaleString("ar-EG") + " جنيه";

  // ملخص الشحن
  const summary = document.createElement("div");
  summary.id = "cart-summary";
  summary.style.cssText = "margin-top:18px;padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--card);";
  const totalBox = totalEl.parentElement;
  totalBox.parentElement.insertBefore(summary, totalBox);

  // فورم بيانات العميل
  const formBox = document.createElement("div");
  formBox.id = "order-form";
  formBox.style.cssText = "margin-top:18px;padding:18px;border:1px solid var(--accent);border-radius:12px;background:var(--card);";
  formBox.innerHTML = `
    <h2 style="margin:0 0 14px;color:var(--gold-soft);font-size:24px;">بيانات الطلب</h2>
    <label style="display:block;margin:10px 0 4px;color:var(--gold-soft);font-weight:700;">الاسم بالكامل</label>
    <input id="o-name" type="text" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0A0A0A;color:var(--light-text);font:500 15px 'Tajawal',sans-serif;">
    <label style="display:block;margin:10px 0 4px;color:var(--gold-soft);font-weight:700;">رقم الموبايل</label>
    <input id="o-phone" type="tel" inputmode="numeric" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0A0A0A;color:var(--light-text);font:500 15px 'Tajawal',sans-serif;">
    <label style="display:block;margin:10px 0 4px;color:var(--gold-soft);font-weight:700;">المحافظة</label>
    <select id="o-gov" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0A0A0A;color:var(--light-text);font:500 15px 'Tajawal',sans-serif;">
      <option value="">اختار المحافظة</option>
      ${GOVERNORATES.map((g) => `<option value="${g}">${g}</option>`).join("")}
    </select>
    <label style="display:block;margin:10px 0 4px;color:var(--gold-soft);font-weight:700;">العنوان بالتفصيل</label>
    <textarea id="o-address" rows="2" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0A0A0A;color:var(--light-text);font:500 15px 'Tajawal',sans-serif;"></textarea>
    <label style="display:block;margin:10px 0 4px;color:var(--gold-soft);font-weight:700;">ملاحظات (اختياري)</label>
    <input id="o-notes" type="text" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--line);background:#0A0A0A;color:var(--light-text);font:500 15px 'Tajawal',sans-serif;">
    <button type="button" id="o-send" class="btn" style="width:100%;margin-top:18px;font-size:17px;cursor:pointer;" disabled>أرسل الطلب على واتساب</button>
    <p id="o-hint" style="margin:10px 0 0;font-size:13px;color:#CDBFA3;text-align:center;"></p>
  `;
  totalBox.after(formBox);

  const payBox = document.createElement("div");
  payBox.innerHTML = `
    <label style="display:block;margin:18px 0 8px;color:var(--gold-soft);font-weight:700;">طريقة الدفع</label>
    <div id="pay-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;">
      ${PAY_METHODS.map((m) => `
        <button type="button" class="pay-card" data-pay="${m.id}" style="cursor:pointer;text-align:center;padding:14px 8px;border-radius:12px;border:1px solid var(--line);background:#0A0A0A;color:var(--light-text);font-family:'Tajawal',sans-serif;transition:border-color .25s,transform .25s,box-shadow .25s;">
          <span style="display:grid;place-items:center;width:52px;height:52px;margin:0 auto 8px;border-radius:50%;background:${m.logo ? "#fff" : m.color};font-size:22px;overflow:hidden;">${m.logo ? `<img src="${m.logo}" alt="${m.name}" style="width:78%;height:78%;object-fit:contain;" onerror="this.parentNode.style.background='${m.color}';this.replaceWith(document.createTextNode('${m.ico}'))">` : m.ico}</span>
          <strong style="display:block;font-size:16px;">${m.name}</strong>
          <small style="display:block;color:#CDBFA3;">${m.sub}</small>
          <em style="display:inline-block;margin-top:8px;padding:2px 10px;border-radius:999px;border:1px solid var(--line);font-style:normal;font-size:12px;color:var(--gold-soft);">${m.tag}</em>
        </button>`).join("")}
    </div>
    <div id="pay-info" style="display:none;margin-top:12px;padding:14px;border-radius:12px;border:1px solid var(--line);background:#0A0A0A;"></div>
  `;
  formBox.querySelector("#o-send").before(payBox);
  const payInfo = payBox.querySelector("#pay-info");

  const nameIn = document.getElementById("o-name");
  const phoneIn = document.getElementById("o-phone");
  const govIn = document.getElementById("o-gov");
  const addrIn = document.getElementById("o-address");
  const notesIn = document.getElementById("o-notes");
  const sendBtn = document.getElementById("o-send");
  const hintEl = document.getElementById("o-hint");

  function renderPay() {
    payBox.querySelectorAll(".pay-card").forEach((b) => {
      const on = b.dataset.pay === payId;
      b.style.borderColor = on ? "var(--accent)" : "var(--line)";
      b.style.boxShadow = on ? "0 0 0 1px var(--accent), 0 8px 24px rgba(0,0,0,.4)" : "none";
      b.style.transform = on ? "translateY(-2px)" : "none";
    });
    const m = PAY_METHODS.find((x) => x.id === payId);
    if (!m) { payInfo.style.display = "none"; return; }
    const { subtotal, isFree, total } = totals();
    const amount = total;
    payInfo.style.display = "block";
    if (m.transfer) {
      payInfo.innerHTML = `
        <div style="color:var(--gold-soft);font-weight:700;margin-bottom:8px;">إرشادات السداد عبر ${m.name}</div>
        <div style="color:#CDBFA3;line-height:1.9;">
          حوّل إجمالي الطلب
          <b style="color:var(--light-text);">${fmt(amount)}</b>
          إلى الرقم
          <b id="pay-num" style="color:var(--gold-soft);letter-spacing:1px;" dir="ltr">${PAY_NUMBER}</b>
          <button type="button" id="pay-copy" style="margin-inline-start:6px;cursor:pointer;padding:2px 10px;border-radius:6px;border:1px solid var(--accent);background:transparent;color:var(--gold-soft);font-family:'Tajawal',sans-serif;">نسخ</button>
          ثم اضغط "أرسل الطلب" وابعت لقطة شاشة التحويل في الواتساب.
          ${isFree ? "(الشحن مجاني)" : "(شامل التوصيل " + fmt(DELIVERY_FEE) + ")"}
        </div>`;
      payInfo.querySelector("#pay-copy").addEventListener("click", (e) => {
        const btn = e.currentTarget;
        const done = () => { btn.textContent = "تم النسخ ✓"; setTimeout(() => (btn.textContent = "نسخ"), 1500); };
        if (navigator.clipboard) navigator.clipboard.writeText(PAY_NUMBER).then(done, done);
        else done();
      });
    } else {
      payInfo.innerHTML = `
        <div style="color:var(--gold-soft);font-weight:700;margin-bottom:8px;">الدفع عند الاستلام</div>
        <div style="color:#CDBFA3;line-height:1.9;">هتدفع للمندوب الإجمالي لما يوصلك الطلب. هنكلمك على الواتساب نأكد الطلب والتوصيل.</div>`;
    }
  }

  payBox.querySelector("#pay-grid").addEventListener("click", (e) => {
    const b = e.target.closest(".pay-card");
    if (!b) return;
    payId = b.dataset.pay;
    renderPay();
    checkForm();
  });

  function totals() {
    const items = cart.getCart();
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const isFree = subtotal >= FREE_SHIPPING_AT;
    const shipping = isFree ? 0 : DELIVERY_FEE;
    return { items, subtotal, isFree, shipping, total: subtotal + shipping };
  }

  function checkForm() {
    const { items } = totals();
    const phoneOk = /^[0-9]{11}$/.test(phoneIn.value.trim());
    const ok = items.length > 0 && nameIn.value.trim() && phoneOk && govIn.value && addrIn.value.trim() && payId;
    sendBtn.disabled = !ok;
    if (items.length === 0) hintEl.textContent = "ضيف عطور للسلة الأول.";
    else if (!nameIn.value.trim()) hintEl.textContent = "اكتب اسمك.";
    else if (!phoneOk) hintEl.textContent = "اكتب رقم موبايل مصري من 11 رقم.";
    else if (!govIn.value) hintEl.textContent = "اختار المحافظة.";
    else if (!addrIn.value.trim()) hintEl.textContent = "اكتب العنوان بالتفصيل.";
    else if (!payId) hintEl.textContent = "اختار طريقة الدفع.";
    else hintEl.textContent = "";
  }

  [nameIn, phoneIn, govIn, addrIn].forEach((el) => el.addEventListener("input", checkForm));
  govIn.addEventListener("change", checkForm);

  sendBtn.addEventListener("click", () => {
    const { items, subtotal, isFree, shipping, total } = totals();
    if (items.length === 0) return;

    const lines = [
      "أهلاً قبائل 🤍",
      "طلب جديد:",
      "",
      ...items.map((it) => `• ${it.name} - ${it.size} × ${it.qty} = ${fmt(it.price * it.qty)}`),
      "",
      `المجموع الفرعي: ${fmt(subtotal)}`,
      `التوصيل: ${isFree ? "مجاني" : fmt(DELIVERY_FEE)}`,
      `الإجمالي: ${fmt(total)}`,
      `طريقة الدفع: ${(PAY_METHODS.find((x) => x.id === payId) || {}).name}${payId !== "cod" ? " (هبعتلكم لقطة التحويل)" : ""}`,
      "",
      `الاسم: ${nameIn.value.trim()}`,
      `الموبايل: ${phoneIn.value.trim()}`,
      `المحافظة: ${govIn.value}`,
      `العنوان: ${addrIn.value.trim()}`
    ];
    if (notesIn.value.trim()) lines.push(`ملاحظات: ${notesIn.value.trim()}`);

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });

  function renderSummary() {
    const { subtotal, isFree, shipping } = totals();
    const missing = FREE_SHIPPING_AT - subtotal;
    summary.innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
        <span>المجموع الفرعي</span><span>${fmt(subtotal)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
        <span>التوصيل</span><span>${isFree ? "مجاني" : fmt(shipping)}</span>
      </div>
      ${isFree
        ? '<p style="margin:8px 0 0;color:var(--gold-soft);font-weight:700;">مبروك! طلبك عليه شحن مجاني ✨</p>'
        : `<p style="margin:8px 0 0;color:var(--gold-soft);">أضف بـ ${fmt(missing)} كمان واحصل على شحن مجاني.</p>`}
      <p style="margin:8px 0 0;font-size:13px;color:#CDBFA3;">التوصيل ${DELIVERY_FEE} جنيه لكل المحافظات.</p>
    `;
  }

  function render() {
    const items = cart.getCart();

    if (items.length === 0) {
      itemsEl.innerHTML = `
        <div class="cart-empty">
          <p style="margin:0 0 18px;font-size:18px;">السلة فاضية حالياً</p>
          <a class="btn" href="index.html#perfumes">اختار عطورك</a>
        </div>`;
      summary.innerHTML = "";
      renderPay();
      totalEl.textContent = "0 جنيه";
      cart.renderBadge();
      checkForm();
      return;
    }

    itemsEl.innerHTML = items.map((it, i) => `
      <div class="cart-item">
        <div>
          <h3>${it.name}</h3>
          <div class="meta">${it.size}</div>
          <div class="price">${fmt(it.price * it.qty)}</div>
        </div>
        <div class="qty">
          <button type="button" data-act="minus" data-i="${i}">−</button>
          <span>${it.qty}</span>
          <button type="button" data-act="plus" data-i="${i}">+</button>
          <button type="button" class="remove-btn" data-act="remove" data-i="${i}">حذف</button>
        </div>
      </div>
    `).join("");

    renderSummary();
    renderPay();
    const { total } = totals();
    totalEl.textContent = fmt(total);
    cart.renderBadge();
    checkForm();
  }

  itemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const items = cart.getCart();
    const i = Number(btn.dataset.i);
    const act = btn.dataset.act;

    if (act === "plus") items[i].qty += 1;
    if (act === "minus") items[i].qty = Math.max(1, items[i].qty - 1);
    if (act === "remove") items.splice(i, 1);

    cart.saveCart(items);
    render();
  });

  render();
})();