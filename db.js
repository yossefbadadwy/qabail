// الاتصال بـ Supabase (الـ Publishable key آمن هنا لأن السياسة بتسمح بالقراءة بس)
const SB_URL = "https://jztiskthujsatnbnmvqo.supabase.co";
const SB_KEY = "sb_publishable_a4AwPV2_82m2wXE4bpdkyA_qcmmMz2l";

// يجيب المنتجات من الجدول، ولو فشل يرجع للملف الاحتياطي products.js
async function loadProducts() {
  try {
    const res = await fetch(
      SB_URL + "/rest/v1/products?select=*&order=sort_order.asc",
      { headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY } }
    );
    if (!res.ok) throw new Error("HTTP " + res.status);
    const rows = await res.json();
        const visible = rows.filter((r) => r.hidden !== true);

    // تحويل أسماء الأعمدة لنفس الأسماء اللي الكود القديم بيستخدمها
    return visible.map(r => ({
      id: r.slug,
      name: r.name,
      img: r.img,
      price: r.price || undefined,
      inspired: r.inspired,
      mood: r.mood,
      top: r.top_notes,
      heart: r.heart_notes,
      base: r.base_notes,
      desc: r.description,
      uses: r.uses ? r.uses.split("|") : [],
      badge: r.badge || undefined,
            contents: r.contents || undefined,
                  hidden: r.hidden === true,
      note: r.note || undefined
    }));
  } catch (e) {
    console.warn("Supabase غير متاح، بنستخدم الملف الاحتياطي", e);
    return typeof PRODUCTS !== "undefined" ? PRODUCTS : [];
  }
}