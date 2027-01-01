(function () {
  const el = document.getElementById("tent-intro");
  if (!el) return;

  let seen = false;
  try { seen = sessionStorage.getItem("tentSeen"); } catch (e) {}
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (seen || reduce) { el.remove(); return; }

  document.body.classList.add("intro-lock");

  function finish() {
    el.remove();
    document.body.classList.remove("intro-lock");
    try { sessionStorage.setItem("tentSeen", "1"); } catch (e) {}
  }

  setTimeout(() => el.classList.add("show"), 150);
  setTimeout(() => el.classList.add("open"), 2200);
  const end = setTimeout(finish, 4300);
  el.addEventListener("click", () => { clearTimeout(end); finish(); });
})();

(() => {
  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        scrollObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document
    .querySelectorAll(".perfume-card, .section h2, .lead, .story p, .contact .btn")
    .forEach((el) => {
      el.classList.add("reveal");
      scrollObserver.observe(el);
    });
})();

(() => {
  const style = document.createElement("style");
  style.id = "qabail-card-spot-fix";
  style.textContent = `
    .perfume-card {
      position: relative !important;
      overflow: hidden !important;
      transform: none !important;
      transition: border-color .2s ease, box-shadow .2s ease !important;
    }
    .perfume-card:hover {
      transform: none !important;
    }
    .perfume-card::after {
      display: none !important;
      content: none !important;
    }
    .perfume-card::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      transform: none !important;
      pointer-events: none !important;
      border-radius: inherit !important;
      opacity: 0 !important;
      transition: opacity .2s ease !important;
      background: radial-gradient(
        180px circle at var(--mx, 50%) var(--my, 50%),
        rgba(232, 200, 119, .14),
        transparent 75%
      ) !important;
      z-index: 4 !important;
    }
    @media (hover: hover) and (pointer: fine) {
      .perfume-card:hover::before {
        opacity: 1 !important;
      }
    }
    @media (hover: none), (pointer: coarse) {
      .perfume-card::before {
        display: none !important;
      }
    }
    .perfume-card .card-img-wrap,
    .perfume-card .card-img-wrap img {
      position: relative !important;
      z-index: 1 !important;
      overflow: hidden !important;
    }
    .perfume-card > :not(.card-img-wrap):not(.badge):not([class*="badge"]):not([class*="tag"]) {
      position: relative;
      z-index: 2;
    }
    .perfume-card .badge,
    .perfume-card [class*="badge"],
    .perfume-card [class*="tag"] {
      z-index: 6 !important;
    }
  `;
  document.head.appendChild(style);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  document.querySelectorAll(".perfume-card").forEach((card) => {
    let rafId = null;
    let lastX = "50%";
    let lastY = "50%";

    function applySpot() {
      card.style.setProperty("--mx", lastX);
      card.style.setProperty("--my", lastY);
      rafId = null;
    }

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      lastX = `${Math.round(x)}px`;
      lastY = `${Math.round(y)}px`;
      if (!rafId) {
        rafId = requestAnimationFrame(applySpot);
      }
    }, { passive: true });

    card.addEventListener("pointerleave", () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastX = "50%";
      lastY = "50%";
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "50%");
    }, { passive: true });
  });
})();

(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);

  const heroContent = document.querySelector(".hero > *:not(.hero-video)");
  const heroSection = document.querySelector(".hero");
  let ticking = false;

  function updateScroll() {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    bar.style.transform = `scaleX(${progress.toFixed(4)})`;

    if (heroContent && heroSection) {
      const heroH = heroSection.offsetHeight || 1;
      const ratio = Math.min(1, Math.max(0, window.scrollY / heroH));
      heroContent.style.transform = `translate3d(0, ${(ratio * 32).toFixed(1)}px, 0)`;
      heroContent.style.opacity = `${(1 - ratio * 0.7).toFixed(3)}`;
    }
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateScroll);
      ticking = true;
    }
  }, { passive: true });

  updateScroll();
})();

(() => {
  const WHATSAPP_NUMBER = typeof WA !== "undefined" ? WA : "201097268289";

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

  function formatEGP(num) {
    return `${num.toLocaleString("ar-EG")} جنيه`;
  }

  function buildWarmWhatsAppMessage({ name, sizeLabel, qty, total }) {
    const qtyText = qty === 1 ? "قطعة واحدة" : `${qty} قطع`;
    return [
      "أهلاً قبائل 🤍",
      `كنت حابب أطلب عطر *${name}* بحجم *${sizeLabel}* (${qtyText})، والإجمالي هيكون *${formatEGP(total)}*.`,
      "ياريت تأكدولي التوفر ومواعيد الشحن، وذوقكم دايمًا مميز ✨"
    ].join("\n");
  }

  function getPerfumePageUrl(card) {
    if (card.dataset.id) {
      return `perfume.html?id=${encodeURIComponent(card.dataset.id)}`;
    }
    const imgSrc = card.querySelector("img")?.getAttribute("src") || "";
    const matchImg = imgSrc.match(/images\/([^/.]+)\./);
    if (matchImg && matchImg[1]) {
      return `perfume.html?id=${encodeURIComponent(matchImg[1])}`;
    }
    const perfumeName = (card.dataset.name || "").trim();
    if (NAME_TO_ID[perfumeName]) {
      return `perfume.html?id=${encodeURIComponent(NAME_TO_ID[perfumeName])}`;
    }
    return "perfume.html";
  }

  document.querySelectorAll(".perfume-card").forEach((card) => {
    const priceEl = card.querySelector(".live-price");
    const sizeBtns = card.querySelectorAll(".card-size-btn");
    const minusBtn = card.querySelector(".qty-btn.minus");
    const plusBtn = card.querySelector(".qty-btn.plus");
    const qtyValEl = card.querySelector(".qty-val");
    const orderBtn = card.querySelector(".card-order-btn");
    const perfumeUrl = getPerfumePageUrl(card);

    let currentPrice = Number(sizeBtns[0]?.dataset.price || 300);
    let currentSize = sizeBtns[0]?.dataset.label || "30 ml";
    let qty = 1;

    function refreshCard() {
      const total = currentPrice * qty;
      if (priceEl) priceEl.textContent = formatEGP(total);
      if (qtyValEl) qtyValEl.textContent = String(qty);

      const msg = buildWarmWhatsAppMessage({
        name: card.dataset.name || "عطر",
        sizeLabel: currentSize,
        qty,
        total
      });
      const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      if (orderBtn) orderBtn.href = href;
      card.dataset.currentWa = href;
    }

    sizeBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        sizeBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentPrice = Number(btn.dataset.price);
        currentSize = btn.dataset.label;
        refreshCard();
      });
    });

    minusBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (qty > 1) {
        qty -= 1;
        refreshCard();
      }
    });

    plusBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      qty += 1;
      refreshCard();
    });

    card.style.cursor = "pointer";
    card.addEventListener("click", (e) => {
      if (e.target.closest("button, a, .qty-box, .card-sizes, .idea-btn")) {
        return;
      }
      window.location.href = perfumeUrl;
    });

    refreshCard();
  });
})();

(() => {
  const box = document.getElementById("advisor-box");
  if (!box || typeof PRODUCTS === "undefined") return;

  const waNumber = typeof WA !== "undefined" ? WA : "201097268289";

  const SCORES = {
    afaq: {
      time: { evening: 4, daily: 1, gift: 0 },
      vibe: { sweet: 5, oud: 1, fresh: 0 },
      style: { bold: 3, refined: 2 }
    },
    nafees: {
      time: { evening: 3, daily: 3, gift: 1 },
      vibe: { sweet: 1, oud: 2, fresh: 3 },
      style: { bold: 1, refined: 5 }
    },
    shumookh: {
      time: { evening: 5, daily: 0, gift: 1 },
      vibe: { sweet: 1, oud: 5, fresh: 0 },
      style: { bold: 4, refined: 2 }
    },
    fitna: {
      time: { evening: 1, daily: 5, gift: 2 },
      vibe: { sweet: 1, oud: 0, fresh: 5 },
      style: { bold: 1, refined: 4 }
    },
    tayf: {
      time: { evening: 4, daily: 2, gift: 0 },
      vibe: { sweet: 2, oud: 2, fresh: 2 },
      style: { bold: 3, refined: 3 }
    },
    ateeq: {
      time: { evening: 4, daily: 1, gift: 0 },
      vibe: { sweet: 0, oud: 3, fresh: 2 },
      style: { bold: 5, refined: 1 }
    },
    "oud-omani": {
      time: { evening: 4, daily: 1, gift: 1 },
      vibe: { sweet: 0, oud: 5, fresh: 0 },
      style: { bold: 4, refined: 2 }
    },
    "discovery-5ml": {
      time: { evening: 1, daily: 2, gift: 5 },
      vibe: { sweet: 2, oud: 2, fresh: 2 },
      style: { bold: 2, refined: 3 }
    },
    "discovery-10ml": {
      time: { evening: 1, daily: 2, gift: 5 },
      vibe: { sweet: 2, oud: 2, fresh: 2 },
      style: { bold: 2, refined: 3 }
    }
  };

  const questions = [
    {
      q: "١. أمتى ناوي تستخدم العطر أكتر؟",
      key: "time",
      options: [
        { label: "سهرات ومناسبات", sub: "شتاء وخريف وأجواء ليلية", value: "evening" },
        { label: "يومي وشغل أو جامعة", sub: "خفيف ومريح طول اليوم", value: "daily" },
        { label: "هدية أو تجربة أكتر من ريحة", sub: "تشكيلة متنوعة تناسب ذوقه", value: "gift" }
      ]
    },
    {
      q: "٢. إيه الطابع الأقرب لقلبك؟",
      key: "vibe",
      options: [
        { label: "دافئ وحلو أو فانيليا", sub: "حضور جذاب وملفت", value: "sweet" },
        { label: "شرقي وخشبي أو عود", sub: "فخامة ووقار عربي أصيل", value: "oud" },
        { label: "متوازن ومنعش", sub: "حمضيات وأخشاب ناعمة", value: "fresh" }
      ]
    },
    {
      q: "٣. تحب حضوره يكون إزاي؟",
      key: "style",
      options: [
        { label: "قوي وصاحب حضور", sub: "يعلن عن نفسه في المكان", value: "bold" },
        { label: "أنيق وهادئ وراقي", sub: "رقي بعيد عن الصخب", value: "refined" }
      ]
    }
  ];

  let answers = {};
  let step = 0;

  function pickProduct() {
    let bestProduct = PRODUCTS[0];
    let bestScore = -Infinity;

    PRODUCTS.forEach((p, idx) => {
      const cfg = SCORES[p.id];
      let score = 0;
      if (cfg) {
        if (answers.time && cfg.time[answers.time] !== undefined) score += cfg.time[answers.time];
        if (answers.vibe && cfg.vibe[answers.vibe] !== undefined) score += cfg.vibe[answers.vibe];
        if (answers.style && cfg.style[answers.style] !== undefined) score += cfg.style[answers.style];
      }
      if (score > bestScore || (score === bestScore && idx < PRODUCTS.indexOf(bestProduct))) {
        bestScore = score;
        bestProduct = p;
      }
    });

    return { product: bestProduct, score: bestScore };
  }

  function renderStepsBar() {
    const activeCount = step >= questions.length ? questions.length : step;
    return `<div class="advisor-steps">${questions.map((_, i) =>
      `<div class="advisor-step-dot ${i < activeCount ? "done" : ""}"></div>`
    ).join("")}</div>`;
  }

  function render() {
    if (step < questions.length) {
      const current = questions[step];
      box.innerHTML = `
        ${renderStepsBar()}
        <div class="advisor-stage" key="${step}">
          <p class="advisor-q">${current.q}</p>
          <div class="advisor-choices">
            ${current.options.map((opt) => `
              <button type="button" class="advisor-choice" data-val="${opt.value}">
                ${opt.label}
                <span>${opt.sub}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;

      box.querySelectorAll(".advisor-choice").forEach((btn) => {
        btn.addEventListener("click", () => {
          answers[current.key] = btn.dataset.val;
          step++;
          render();
        });
      });
      return;
    }

    const { product: chosen, score } = pickProduct();
    const msg = [
      "أهلاً قبائل 🤍",
      `جرّبت مستشار الذوق ورشّح لي *${chosen.name}*، وحابب أستفسر عنه أو أطلبه ✨`
    ].join("\n");

    box.innerHTML = `
      ${renderStepsBar()}
      <div class="advisor-stage">
        <p class="advisor-q">الترشيح الأنسب لذوقك: ${chosen.name} (${score} نقطة توافق)</p>
        <div class="advisor-result">
          <img src="${chosen.img}" alt="${chosen.name}">
          <div>
            <p class="mood" style="margin:0 0 6px;">${chosen.mood}</p>
            <p style="margin:0;">${chosen.desc}</p>
            <div class="advisor-actions">
              <a class="btn" href="perfume.html?id=${chosen.id}">صفحة العطر</a>
              <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}">اطلب على واتساب</a>
              <button type="button" class="advisor-reset" id="adv-reset">جرّب تاني</button>
            </div>
          </div>
        </div>
      </div>
    `;

    box.querySelector("#adv-reset").addEventListener("click", () => {
      answers = {};
      step = 0;
      render();
    });
  }

  render();
})();
(function () {
  const burger = document.getElementById('siteBurgerBtn');
  const closeBtn = document.getElementById('siteDrawerClose');
  const drawer = document.getElementById('siteDrawer');
  const backdrop = document.getElementById('siteDrawerBackdrop');

  function toggleMenu(open) {
    if (!drawer || !backdrop || !burger) return;
    drawer.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger?.addEventListener('click', () => toggleMenu(true));
  closeBtn?.addEventListener('click', () => toggleMenu(false));
  backdrop?.addEventListener('click', () => toggleMenu(false));
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
})();