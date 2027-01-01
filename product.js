async function init() {
  // يجيب المنتجات من Supabase (ولو فشل يرجع للملف الاحتياطي تلقائيًا)
  const ALL = await loadProducts();
  const id = new URLSearchParams(location.search).get("id");
  const p = ALL.find(x => x.id === id);
  const box = document.getElementById("product");

  function list(items) {
    return "<ul class='uses'>" + items.map(i => "<li>" + i + "</li>").join("") + "</ul>";
  }

  if (!p) {
    box.innerHTML = "<h2>المنتج مش موجود</h2><p><a href='index.html#perfumes'>ارجع لكل العطور</a></p>";
  } else {
    document.title = p.name + " | قبائل";

    let notes = "";
    if (p.top) {
      notes =
        "<h3>هرم النوتات العطرية</h3>" +
        "<div class='notes-pyramid'>" +
          "<div class='pyramid-layer top-layer'>" +
            "<span class='pyramid-label'>الافتتاحية</span>" +
            "<span class='pyramid-notes'>" + p.top + "</span>" +
          "</div>" +
          "<div class='pyramid-layer heart-layer'>" +
            "<span class='pyramid-label'>القلب</span>" +
            "<span class='pyramid-notes'>" + p.heart + "</span>" +
          "</div>" +
          "<div class='pyramid-layer base-layer'>" +
            "<span class='pyramid-label'>القاعدة</span>" +
            "<span class='pyramid-notes'>" + p.base + "</span>" +
          "</div>" +
        "</div>" +
        "<p class='small'>النوتات المذكورة هي نوتات العطر الأصلي المستوحى منه، وليست تحليلًا لتركيبة قبائل.</p>";
    } else if (p.note) {
      notes = "<p class='small'>" + p.note + "</p>";
    }

    let pricing;
    if (p.price) {
      pricing = "<p class='from'>" + p.price + " جنيه</p>";
    } else {
      pricing = "<div class='size-pick'>" + SIZES.map((s, i) =>
        "<button type='button' class='size-btn' data-i='" + i + "'>" + s.ml + " مل<b>" + s.price + " جنيه</b></button>"
      ).join("") + "</div>";
    }

    box.innerHTML =
      "<a class='back' href='index.html#perfumes'>← كل العطور</a>" +
      "<div class='product-wrap'>" +
        "<img src='" + p.img + "' alt='" + p.name + "'>" +
        "<div>" +
          (p.badge ? "<span class='badge-inline'>" + p.badge + "</span>" : "") +
          "<h2>" + p.name + "</h2>" +
          (p.inspired ? "<p class='inspired'>" + p.inspired + "</p>" : "") +
          "<p class='mood'>" + p.mood + "</p>" +
          pricing +
          "<a class='btn order' id='order' href='#' target='_blank' rel='noopener'>اطلب على واتساب</a>" +
          "<p>" + p.desc + "</p>" +
          notes +
          "<h3>مناسب لـ</h3>" + list(p.uses) +
          "<p class='small'>الثبات والفوحان يختلفان حسب التركيبة وظروف الاستخدام وطبيعة البشرة.</p>" +
        "</div>" +
      "</div>";

    const order = document.getElementById("order");

    function setOrder(text) {
      order.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    }

    if (p.price) {
      setOrder("أهلاً، عايز أطلب " + p.name + " من قبائل");
    } else {
      const buttons = document.querySelectorAll(".size-btn");
      function pick(i) {
        buttons.forEach((b, k) => b.classList.toggle("active", k === i));
        setOrder("أهلاً، عايز أطلب عطر " + p.name + " حجم " + SIZES[i].ml + " مل من قبائل");
      }
      buttons.forEach((b, i) => b.addEventListener("click", () => pick(i)));
      pick(1); // الحجم الافتراضي: 50 مل
    }
  }
}

init();