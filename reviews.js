(async function () {
  const grid = document.getElementById("reviews-grid");
  const lightbox = document.getElementById("lightbox");
  if (!grid || !lightbox) return;

  const big = lightbox.querySelector("img");
  const caption = document.createElement("div");
  caption.className = "lb-caption";
  lightbox.appendChild(caption);

  const SHOW_FIRST = 8;
  let FILES = [];

  try {
    const res = await fetch(
      SB_URL + "/rest/v1/reviews?select=image,hidden,sort_order&order=sort_order.asc",
      { headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY } }
    );
    const rows = await res.json();
    FILES = rows.filter((r) => r.hidden !== true && r.image).map((r) => r.image);
  } catch (e) {
    console.warn("الآراء من Supabase ما اتحمّلتش", e);
  }

  let currentIndex = 0;

  function openLightboxAt(index) {
    currentIndex = (index + FILES.length) % FILES.length;
    big.src = FILES[currentIndex];
    caption.textContent = `رأي عميل (${currentIndex + 1} من ${FILES.length})`;
    lightbox.classList.add("open");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
  }

  FILES.forEach((src, i) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "رأي عميل";
    img.loading = "lazy";
    if (i >= SHOW_FIRST) img.classList.add("extra");
    img.addEventListener("click", () => openLightboxAt(i));
    grid.appendChild(img);
  });

  if (FILES.length > SHOW_FIRST) {
    const more = document.createElement("button");
    more.type = "button";
    more.className = "btn more-btn";
    more.textContent = "عرض المزيد";
    more.addEventListener("click", () => {
      const open = grid.classList.toggle("expanded");
      more.textContent = open ? "عرض أقل" : "عرض المزيد";
    });
    grid.after(more);
  }

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") openLightboxAt(currentIndex + 1);
    if (e.key === "ArrowRight") openLightboxAt(currentIndex - 1);
  });
})();