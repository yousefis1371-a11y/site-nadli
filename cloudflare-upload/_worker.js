// عطاری نادلی — Cloudflare Pages Worker
// اجرای فروشگاه (محصولات، ثبت سفارش، پیگیری سفارش) + سرو فایل‌های استاتیک
// دیتابیس: D1 با نام NADLI_DB  |  KV (اختیاری): NADLI_KV

const CATEGORY_LABELS = {
  "herbal-tea": "دمنوش‌ها",
  distillates: "عرقیجات",
  spices: "ادویه‌ها",
  honey: "عسل",
  oils: "روغن‌ها",
  special: "محصولات ویژه",
  nuts: "خشکبار",
};

const FALLBACK_PRODUCTS = [
  { id: 1, name: "گلاب معمولی", category: "distillates", section: "bestseller", oldPrice: null, price: 200000, unit: "۱ لیتر", imageUrl: "/images/GOLAB-REG.jpg", rating: 5, sortOrder: 1, stock: 50 },
  { id: 2, name: "گلاب ممتاز", category: "distillates", section: "bestseller", oldPrice: null, price: 250000, unit: "۱ لیتر", imageUrl: "/images/GOLAB-REG.jpg", rating: 5, sortOrder: 2, stock: 50 },
  { id: 3, name: "گلاب سنگین دوآتیشه", category: "distillates", section: "bestseller", oldPrice: null, price: 400000, unit: "۱ لیتر", imageUrl: "/images/GOLAB-REG.jpg", rating: 5, sortOrder: 3, stock: 50 },
  { id: 4, name: "عرق نعناع", category: "distillates", section: "bestseller", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-NA.jpg", rating: 5, sortOrder: 4, stock: 50 },
  { id: 5, name: "عرق پونه", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-PO.jpg", rating: 5, sortOrder: 5, stock: 50 },
  { id: 6, name: "عرق کلپوره", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-KL.jpg", rating: 5, sortOrder: 6, stock: 50 },
  { id: 7, name: "عرق بیدمشک", category: "distillates", section: "bestseller", oldPrice: null, price: 200000, unit: "۱ لیتر", imageUrl: "/images/ARAG-BI.jpg", rating: 5, sortOrder: 7, stock: 50 },
  { id: 8, name: "عرق بهارنارنج", category: "distillates", section: "bestseller", oldPrice: null, price: 200000, unit: "۱ لیتر", imageUrl: "/images/ARAG-BN.jpg", rating: 5, sortOrder: 8, stock: 50 },
  { id: 9, name: "عرق هل", category: "distillates", section: "bestseller", oldPrice: null, price: 350000, unit: "۱ لیتر", imageUrl: "/images/ARAG-HEL.jpg", rating: 5, sortOrder: 9, stock: 50 },
  { id: 10, name: "عرق هل نیم‌لیتری", category: "distillates", section: "organic", oldPrice: null, price: 210000, unit: "نیم لیتر (۵۰۰ سی‌سی)", imageUrl: "/images/ARAG-HEL.jpg", rating: 5, sortOrder: 10, stock: 50 },
  { id: 11, name: "معجون چایی", category: "distillates", section: "organic", oldPrice: null, price: 250000, unit: "۱ لیتر", imageUrl: "/images/MAJ-CHAI.jpg", rating: 5, sortOrder: 11, stock: 50 },
  { id: 12, name: "عرق بوقناق", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-BO.jpg", rating: 5, sortOrder: 12, stock: 50 },
  { id: 13, name: "عرق گزنه", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-GZ.jpg", rating: 5, sortOrder: 13, stock: 50 },
  { id: 14, name: "عرق اسطوخودوس", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-AS.jpg", rating: 5, sortOrder: 14, stock: 50 },
  { id: 15, name: "عرق زنیان", category: "distillates", section: "organic", oldPrice: null, price: 170000, unit: "۱ لیتر", imageUrl: "/images/ARAG-ZN.jpg", rating: 5, sortOrder: 15, stock: 50 },
  { id: 16, name: "عرق زیره سیاه", category: "distillates", section: "organic", oldPrice: null, price: 170000, unit: "۱ لیتر", imageUrl: "/images/ARAG-ZS.jpg", rating: 5, sortOrder: 16, stock: 50 },
  { id: 17, name: "عرق کاسنی", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-KA.jpg", rating: 5, sortOrder: 17, stock: 50 },
  { id: 18, name: "عرق شاطره", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-SH.jpg", rating: 5, sortOrder: 18, stock: 50 },
  { id: 19, name: "عرق خارشتر", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-KH.jpg", rating: 5, sortOrder: 19, stock: 50 },
  { id: 20, name: "عرق خارمریم", category: "distillates", section: "organic", oldPrice: null, price: 170000, unit: "۱ لیتر", imageUrl: "/images/ARAG-KM.jpg", rating: 5, sortOrder: 20, stock: 50 },
  { id: 21, name: "عرق رازیانه", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-RA.jpg", rating: 5, sortOrder: 21, stock: 50 },
  { id: 22, name: "عرق زنجبیل", category: "distillates", section: "organic", oldPrice: null, price: 200000, unit: "۱ لیتر", imageUrl: "/images/ARAG-ZJ.jpg", rating: 5, sortOrder: 22, stock: 50 },
  { id: 23, name: "عرق دارچین", category: "distillates", section: "organic", oldPrice: null, price: 200000, unit: "۱ لیتر", imageUrl: "/images/ARAG-DA.jpg", rating: 5, sortOrder: 23, stock: 50 },
  { id: 24, name: "عرق شوید", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-SHV.jpg", rating: 5, sortOrder: 24, stock: 50 },
  { id: 25, name: "عرق آویشن", category: "distillates", section: "organic", oldPrice: null, price: 170000, unit: "۱ لیتر", imageUrl: "/images/ARAG-AV.jpg", rating: 5, sortOrder: 25, stock: 50 },
  { id: 26, name: "عرق بید", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-BID.jpg", rating: 5, sortOrder: 26, stock: 50 },
  { id: 27, name: "عرق بیدکاسنی", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-BK.jpg", rating: 5, sortOrder: 27, stock: 50 },
  { id: 28, name: "عرق طارونه", category: "distillates", section: "organic", oldPrice: null, price: 150000, unit: "۱ لیتر", imageUrl: "/images/ARAG-TA.jpg", rating: 5, sortOrder: 28, stock: 50 },
  { id: 29, name: "شوید خشک اعلا", category: "nuts", section: "organic", oldPrice: null, price: 900000, unit: "۱ کیلو", imageUrl: "/images/KH-SHV.jpg", rating: 5, sortOrder: 29, stock: 50 },
  { id: 30, name: "نعناع خشک اعلا", category: "nuts", section: "organic", oldPrice: null, price: 1000000, unit: "۱ کیلو", imageUrl: "/images/KH-NA.jpg", rating: 5, sortOrder: 30, stock: 50 },
  { id: 31, name: "پونه خشک اعلا", category: "nuts", section: "organic", oldPrice: null, price: 900000, unit: "۱ کیلو", imageUrl: "/images/KH-PO.jpg", rating: 5, sortOrder: 31, stock: 50 },
];


const FALLBACK_ARTICLES = [
  {
    slug: "chamomile-benefits",
    title: "خواص شگفت‌انگیز گل بابونه برای آرامش و خواب",
    date: "۲۵ آذر ۱۴۰۳ • زمان مطالعه: ۴ دقیقه",
    image: "/images/1515586000433-45406d8e6662.jpg",
    excerpt: "گل بابونه سرشار از آنتی‌اکسیدان آپیژنین است؛ ترکیبی که به بهبود کیفیت خواب، تسکین نفخ معده و تقویت سیستم ایمنی کمک می‌کند.",
    content: [
      "گل بابونه یکی از شناخته‌شده‌ترین گیاهان دارویی در طب سنتی است که قرن‌هاست برای آرامش اعصاب و بهبود کیفیت خواب استفاده می‌شود. ترکیب فعال اصلی آن، آپیژنین، یک آنتی‌اکسیدان است که به گیرنده‌های خاصی در مغز متصل می‌شود و می‌تواند احساس آرامش و خواب‌آلودگی ملایم ایجاد کند.",
      "دمنوش بابونه همچنین برای تسکین نفخ و دل‌درد خفیف مفید است. نوشیدن یک فنجان دمنوش گرم بابونه بعد از وعده غذایی سنگین می‌تواند به هضم بهتر کمک کند. برای تهیه آن کافی است یک قاشق غذاخوری گل خشک بابونه را در یک فنجان آب جوش بریزید، در قوری را بگذارید و اجازه دهید ۱۰ دقیقه دم بکشد؛ سپس صاف کنید و میل کنید.",
      "توجه داشته باشید که در صورت حساسیت به خانواده کاسنیان ممکن است واکنش حساسیتی رخ دهد. همچنین زنان باردار بهتر است پیش از مصرف منظم بابونه با پزشک مشورت کنند.",
      "در فروشگاه عطاری نادلی می‌توانید گیاهان خشک اعلا و عرقیجات طبیعی را با ضمانت خلوص تهیه کنید. اگر سؤال یا دیدگاهی درباره این مقاله دارید، از بخش دیدگاه‌ها و پرسش‌ها در حساب کاربری خود با ما در ارتباط باشید.",
    ],
  },
  {
    slug: "herbal-tea-brewing",
    title: "اصول طلایی طرز تهیه دمنوش‌های گیاهی بدون از دست رفتن خواص",
    date: "۱۸ آذر ۱۴۰۳ • زمان مطالعه: ۵ دقیقه",
    image: "/images/1576092768241-dec231779fc3.jpg",
    excerpt: "جوشاندن مستقیم گیاهان لطیف روغن‌های فرار آن‌ها را از بین می‌برد. دمای مناسب آب، زمان دم و نوع قوری را در این راهنما بخوانید.",
    content: [
      "بسیاری از خواص گیاهان دارویی در روغن‌های فرار آن‌ها نهفته است؛ موادی که با حرارت مستقیم و جوشاندن طولانی‌مدت از بین می‌روند. به همین دلیل روش درست تهیه دمنوش اهمیت زیادی دارد: آب را بجوشانید، سپس کمی صبر کنید تا دما اندکی پایین بیاید و آن را روی گیاه بریزید.",
      "برای گیاهان لطیف مثل بابونه، نعناع و پونه، دمای حدود ۸۵ تا ۹۰ درجه و زمان دم ۵ تا ۱۰ دقیقه کافی است. برای ریشه‌ها و پوست‌های سفت‌تر مثل دارچین و زنجبیل، می‌توانید زمان دم را تا ۱۵ دقیقه افزایش دهید یا آن‌ها را مدت کوتاهی روی حرارت ملایم نگه دارید.",
      "استفاده از قوری درب‌دار باعث می‌شود بخارهای معطر برگردند و عطر و خواص دمنوش حفظ شود. همچنین پس از دم‌کشیدن، دمنوش را سریع صاف کنید تا طعم آن تلخ نشود.",
      "در مجله نادلی به‌صورت منظم راهنمای مصرف عرقیجات و گیاهان دارویی منتشر می‌شود. پرسش‌های خود را از طریق حساب کاربری بخش «دیدگاه‌ها و پرسش‌ها» برای ما بفرستید تا پاسخ دهیم.",
    ],
  },
  {
    slug: "metabolism-herbal-teas",
    title: "بهترین دمنوش‌های طبیعی برای افزایش متابولیسم و سوخت‌وساز",
    date: "۱۰ آذر ۱۴۰۳ • زمان مطالعه: ۶ دقیقه",
    image: "/images/1627435601361-ec25f5b1d0e5.jpg",
    excerpt: "ترکیب چای سبز با لیموعمانی، دارچین و زنجبیل و زیره سبز؛ دمنوش‌هایی که در کنار تحرک روزانه به سوخت‌وساز بدن کمک می‌کنند.",
    content: [
      "متابولیسم بدن تحت تأثیر عوامل مختلفی مثل خواب، تحرک و تغذیه قرار دارد. برخی گیاهان دارویی می‌توانند در کنار سبک زندگی سالم، به سوخت‌وساز بهتر کمک کنند. چای سبز، دارچین، زنجبیل و زیره سبز از شناخته‌شده‌ترین گزینه‌ها در طب سنتی هستند.",
      "ترکیب چای سبز با لیموعمانی و کمی دارچین، نوشیدنی‌ای خوش‌طعم و کم‌کالری است که می‌توانید در طول روز بنوشید. عرق زنجبیل و عرق زیره سیاه نادلی نیز به‌صورت سنتی پس از وعده غذایی برای کمک به هضم استفاده می‌شوند.",
      "به یاد داشته باشید هیچ دمنوشی به‌تنهایی معجزه نمی‌کند؛ خواب کافی، تحرک روزانه و رژیم متعادل پایه‌های اصلی سلامت هستند. اگر بیماری زمینه‌ای دارید یا داروی خاص مصرف می‌کنید، پیش از مصرف منظم گیاهان دارویی با پزشک مشورت کنید.",
      "محصولات خشکبار و عرقیجات معرفی‌شده در این مقاله در دسته‌بندی‌های «عرقیجات» و «خشکبار» فروشگاه عطاری نادلی موجود است.",
    ],
  },
];

const ORDER_STATUSES = ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"];
const STATUS_LABELS = {
  pending: "در انتظار بررسی",
  confirmed: "تأیید شده",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};


function adminPassword(env) { return String(env.ADMIN_PASSWORD || "nadli1234"); }
function isAdmin(request, env) { return String(request.headers.get("x-admin-token") || "") === adminPassword(env); }
function corsHeaders() { return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type, x-admin-token, Authorization" }; }

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders() },
  });
}

function makePublicId() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return "NDL-" + Date.now().toString(36).toUpperCase().slice(-4) + rand;
}

function isOldCatalog(rows) {
  return Array.isArray(rows) && rows.length === 8 && rows.some((p) => p.name && p.name.includes("دمنوش چای سبز"));
}
function isNewCatalog(rows) {
  return Array.isArray(rows) && rows.length === 31 && rows.some((p) => p.name === "گلاب معمولی") && rows.some((p) => p.name === "عرق هل نیم‌لیتری");
}
async function listProducts(env) {
  // KV اولویت دارد؛ اگر کاتالوگ جدید ذخیره شده همان برگردد
  if (env.NADLI_KV) {
    try {
      const raw = await env.NADLI_KV.get("nadli:products");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isNewCatalog(parsed)) return parsed;
        if (Array.isArray(parsed) && parsed.length && !isOldCatalog(parsed)) return parsed;
        // لیست قدیمی ۸تایی: با کاتالوگ ۳۱ محصولی جایگزین و در KV ذخیره شود
        if (isOldCatalog(parsed)) {
          try { await env.NADLI_KV.put("nadli:products", JSON.stringify(FALLBACK_PRODUCTS)); } catch (e) { console.error("KV put products failed:", e); }
          return FALLBACK_PRODUCTS;
        }
      }
    } catch (e) { console.error("KV get products failed:", e); }
  }
  if (env.NADLI_DB) {
    try {
      const { results } = await env.NADLI_DB.prepare(
        "SELECT * FROM products WHERE isActive = 1 ORDER BY sortOrder ASC, id ASC"
      ).all();
      if (results && results.length > 0 && !isOldCatalog(results)) return results;
      if (results && results.length > 0 && isOldCatalog(results)) return FALLBACK_PRODUCTS;
      // جدول خالی است: داده پیش‌فرض را درج کن
      for (const p of FALLBACK_PRODUCTS) {
        await env.NADLI_DB.prepare(
          "INSERT INTO products (name, category, section, price, oldPrice, unit, imageUrl, rating, sortOrder, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)"
        ).bind(p.name, p.category, p.section, p.price, p.oldPrice, p.unit, p.imageUrl, p.rating, p.sortOrder).run();
      }
      const again = await env.NADLI_DB.prepare(
        "SELECT * FROM products WHERE isActive = 1 ORDER BY sortOrder ASC, id ASC"
      ).all();
      if (again.results && again.results.length > 0) return again.results;
    } catch (e) {
      console.error("D1 listProducts failed:", e);
    }
  }
  return FALLBACK_PRODUCTS;
}

async function getProductById(env, id) {
  const all = await listProducts(env);
  return all.find((p) => Number(p.id) === Number(id)) || null;
}

async function readOrders(env) {
  if (env.NADLI_KV) {
    try {
      const raw = await env.NADLI_KV.get("nadli:orders");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("KV get orders failed:", e);
    }
  }
  return [];
}

async function saveOrderKV(env, order) {
  if (!env.NADLI_KV) return;
  const orders = await readOrders(env);
  orders.unshift(order);
  await env.NADLI_KV.put("nadli:orders", JSON.stringify(orders.slice(0, 500)));
}


async function writeOrdersKV(env, orders) {
  if (!env.NADLI_KV) return;
  await env.NADLI_KV.put("nadli:orders", JSON.stringify(orders.slice(0, 500)));
}
async function updateOrderStatus(env, publicId, status, trackingCode) {
  const key = String(publicId);
  const code = trackingCode == null ? null : String(trackingCode).trim();
  let updatedInD1 = false;
  if (env.NADLI_DB) {
    try {
      let found = await env.NADLI_DB.prepare("SELECT id, publicId FROM orders WHERE publicId = ? LIMIT 1").bind(key).first();
      if (!found && /^\d+$/.test(key)) found = await env.NADLI_DB.prepare("SELECT id, publicId FROM orders WHERE id = ? LIMIT 1").bind(Number(key)).first();
      if (found) {
        if (code !== null) {
          try { await env.NADLI_DB.prepare("UPDATE orders SET status = ?, trackingCode = ? WHERE id = ?").bind(status, code, found.id).run(); }
          catch { await env.NADLI_DB.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(status, found.id).run(); }
        } else await env.NADLI_DB.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(status, found.id).run();
        updatedInD1 = true;
      }
    } catch (e) { console.error("D1 update status failed:", e); }
  }
  const orders = await readOrders(env);
  const idx = orders.findIndex((o) => [o.id, o.publicId, o.numericId].some((v) => String(v) === key));
  if (idx < 0) return updatedInD1;
  orders[idx].status = status;
  if (code !== null) orders[idx].trackingCode = code;
  await writeOrdersKV(env, orders);
  return true;
}
async function deleteOrder(env, publicId) {
  const key = String(publicId);
  let deletedFromD1 = false;
  if (env.NADLI_DB) {
    try {
      let found = await env.NADLI_DB.prepare("SELECT id FROM orders WHERE publicId = ? LIMIT 1").bind(key).first();
      if (!found && /^\d+$/.test(key)) found = await env.NADLI_DB.prepare("SELECT id FROM orders WHERE id = ? LIMIT 1").bind(Number(key)).first();
      if (found) {
        try { await env.NADLI_DB.prepare("DELETE FROM order_items WHERE orderId = ?").bind(found.id).run(); }
        catch (itemError) { console.error("D1 delete order items skipped:", itemError); }
        await env.NADLI_DB.prepare("DELETE FROM orders WHERE id = ?").bind(found.id).run();
        deletedFromD1 = true;
      }
    } catch (e) { console.error("D1 delete order failed:", e); }
  }
  const orders = await readOrders(env);
  const next = orders.filter((o) => ![o.id, o.publicId, o.numericId].some((v) => String(v) === key));
  if (next.length === orders.length) return deletedFromD1;
  await writeOrdersKV(env, next);
  return true;
}
async function listAllOrders(env) {
  let databaseOrders = [];
  if (env.NADLI_DB) {
    try {
      const { results } = await env.NADLI_DB.prepare("SELECT * FROM orders ORDER BY createdAt DESC LIMIT 500").all();
      databaseOrders = Array.isArray(results) ? results.map((o) => ({
        id: String(o.publicId ?? o.id), numericId: Number(o.id), customerName: o.customerName,
        phone: o.phone, address: o.address, paymentMethod: o.paymentMethod, status: o.status,
        total: Number(o.total) || 0, createdAt: o.createdAt, trackingCode: o.trackingCode || undefined,
        items: safeParseItems(o.itemsSnapshot),
      })) : [];
    } catch (e) { console.error("D1 listAllOrders failed:", e); }
  }

  // Orders may have been written to KV when a D1 insert temporarily failed.
  // Merge both stores so those orders remain visible and can still be managed.
  const kvOrders = (await readOrders(env)).map((o) => ({
    id: String(o.id ?? o.publicId ?? ""), numericId: /^\d+$/.test(String(o.numericId ?? "")) ? Number(o.numericId) : undefined,
    customerName: o.customerName, phone: o.phone, address: o.address,
    paymentMethod: o.paymentMethod, status: o.status, total: Number(o.total) || 0,
    createdAt: o.createdAt, trackingCode: o.trackingCode || undefined, items: o.items || [],
  })).filter((o) => o.id);

  const merged = new Map();
  for (const order of [...kvOrders, ...databaseOrders]) merged.set(String(order.id), order);
  return [...merged.values()].sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))).slice(0, 500);
}

async function handleCreateOrder(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "بدنه درخواست نامعتبر است." }, 400);
  }
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "برای ثبت سفارش ابتدا وارد حساب کاربری شوید." }, 401);
  const saved = auth.customer.addresses.find((a) => a.id === body.addressId);
  if (!saved) return json({ error: "یک آدرس تحویل انتخاب کنید." }, 400);
  const invalid = addressError(saved);
  if (invalid) return json({ error: "آدرس ناقص است: " + invalid }, 400);
  const paymentMethod = body.paymentMethod === "card_to_card" ? "card_to_card" : "cash_on_delivery";
  const quote = await cartQuote(request, env, body.items, saved.province, saved.city);
  if (quote.error) return json({ error: quote.error }, 400);
  const items = quote.items;
  if (quote.shipping) items.push({ productId: 0, name: "هزینه پست", price: quote.shipping.total, qty: 1 });
  const total = quote.goods + (quote.shipping?.total || 0);
  const phone = auth.customer.phone;
  const customerName = saved.receiverName;
  const address = `استان ${saved.province}، شهر ${saved.city}، ${saved.address}، کد پستی ${saved.postalCode}، تماس گیرنده ${saved.receiverPhone}`;

  const publicId = makePublicId();
  const createdAt = new Date().toISOString();
  const snapshot = JSON.stringify(items);

  if (env.NADLI_DB) {
    try {
      const res = await env.NADLI_DB.prepare(
        "INSERT INTO orders (publicId, customerName, phone, address, paymentMethod, status, total, itemsSnapshot, createdAt) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?)"
      ).bind(publicId, customerName, phone, address, paymentMethod, total, snapshot, createdAt).run();
      const orderId = res && res.meta ? res.meta.last_row_id : null;
      if (orderId) {
        for (const it of items) {
          try {
            await env.NADLI_DB.prepare(
              "INSERT INTO order_items (orderId, productId, productName, unitPrice, qty) VALUES (?, ?, ?, ?, ?)"
            ).bind(orderId, it.productId, it.name, it.price, it.qty).run();
          } catch (itemError) { console.error("D1 order item insert skipped:", itemError); }
        }
      }
      return json({ order: { id: publicId, total, status: "pending", paymentMethod, customerName, phone, address, items, createdAt } });
    } catch (e) {
      console.error("D1 createOrder failed, falling back to KV:", e);
    }
  }

  await saveOrderKV(env, {
    id: publicId,
    customerName,
    phone,
    address,
    paymentMethod,
    status: "pending",
    total,
    items,
    createdAt,
    trackingCode: undefined,
  });
  return json({ order: { id: publicId, total, status: "pending", paymentMethod, customerName, phone, address, items, createdAt } });
}

async function handleMyOrders(url, env) {
  const phone = String(url.searchParams.get("phone") ?? "").trim();
  if (!/^09\d{9}$/.test(phone)) return json({ error: "شماره موبایل معتبر نیست." }, 400);

  let databaseOrders = [];
  if (env.NADLI_DB) {
    try {
      const { results } = await env.NADLI_DB.prepare(
        "SELECT * FROM orders WHERE phone = ? ORDER BY createdAt DESC"
      ).bind(phone).all();
      databaseOrders = Array.isArray(results) ? results.map((o) => ({
        id: String(o.publicId ?? o.id), customerName: o.customerName, phone: o.phone,
        address: o.address, paymentMethod: o.paymentMethod, status: o.status,
        total: Number(o.total) || 0, createdAt: o.createdAt,
        trackingCode: o.trackingCode || undefined, items: safeParseItems(o.itemsSnapshot),
      })) : [];
    } catch (e) {
      console.error("D1 myOrders failed:", e);
    }
  }

  const kvOrders = (await readOrders(env)).filter((o) => o.phone === phone).map((o) => ({
    id: String(o.id ?? o.publicId ?? ""), customerName: o.customerName, phone: o.phone,
    address: o.address, paymentMethod: o.paymentMethod, status: o.status,
    total: Number(o.total) || 0, createdAt: o.createdAt,
    trackingCode: o.trackingCode || undefined, items: o.items || [],
  })).filter((o) => o.id);

  const merged = new Map();
  for (const order of [...kvOrders, ...databaseOrders]) merged.set(String(order.id), order);
  return json({ orders: [...merged.values()].sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))) });
}

function safeParseItems(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((i) => ({
        productId: Number(i.productId) || 0,
        name: String(i.name ?? ""),
        price: Number(i.price) || 0,
        qty: Number(i.qty) || 0,
      }));
    }
  } catch (e) {
    /* ignore */
  }
  return [];
}


const CUSTOMER_TOKEN_SECRET = "nadli-customer-secret-v1";
const STAFF_TOKEN_SECRET = "nadli-staff-secret-v1";
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hashPassword(password, salt) { return sha256Hex(salt + "::" + String(password)); }
function randomSalt() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
async function signToken(payload, secret) {
  const body = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const sig = await sha256Hex(secret + APP_SECRET + "::" + body);
  return body + "." + sig;
}
async function verifyToken(token, secret) {
  try {
    const raw = String(token || "");
    const parts = raw.split(".");
    if (parts.length !== 2) return null;
    const expected = await sha256Hex(secret + APP_SECRET + "::" + parts[0]);
    if (expected !== parts[1]) return null;
    const payload = JSON.parse(decodeURIComponent(escape(atob(parts[0]))));
    if (!payload || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch { return null; }
}
function bearerToken(request) {
  const h = String(request.headers.get("Authorization") || "");
  return h.startsWith("Bearer ") ? h.slice(7).trim() : "";
}
async function readCustomers(env) {
  if (!env.NADLI_KV) return [];
  try {
    const raw = await env.NADLI_KV.get("nadli:customers");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) { console.error("KV get customers failed:", e); return []; }
}
async function writeCustomers(env, customers) {
  if (!env.NADLI_KV) throw new Error("KV متصل نیست؛ ابتدا NADLI_KV را در Cloudflare وصل کنید.");
  await env.NADLI_KV.put("nadli:customers", JSON.stringify(customers.slice(0, 1000)));
}
async function readStaff(env) {
  if (!env.NADLI_KV) return [];
  try {
    const raw = await env.NADLI_KV.get("nadli:staff");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) { console.error("KV get staff failed:", e); return []; }
}
async function writeStaff(env, staff) {
  if (!env.NADLI_KV) throw new Error("KV متصل نیست؛ ابتدا NADLI_KV را در Cloudflare وصل کنید.");
  await env.NADLI_KV.put("nadli:staff", JSON.stringify(staff.slice(0, 200)));
}
function normalizeCustomerRecord(c) {
  const addresses = Array.isArray(c.addresses) ? c.addresses.filter((a) => a && String(a.address || "").trim().length > 0).map((a) => ({
    id: String(a.id || ("addr-" + Math.random().toString(36).slice(2, 9))),
    title: String(a.title || "آدرس من"), city: String(a.city || ""),
    province: String(a.province || ""), address: String(a.address || ""), postalCode: String(a.postalCode || ""),
    receiverName: String(a.receiverName || ""), receiverPhone: String(a.receiverPhone || ""),
    isDefault: Boolean(a.isDefault),
  })) : [];
  if (addresses.length === 0 && String(c.address || "").trim().length >= 10) {
    addresses.push({ id: "default-address", title: "آدرس پیش‌فرض", city: "", address: String(c.address), postalCode: "", receiverName: String(c.name || ""), receiverPhone: String(c.phone || ""), isDefault: true });
  }
  if (addresses.length > 0 && !addresses.some((a) => a.isDefault)) addresses[0].isDefault = true;
  const favorites = Array.isArray(c.favorites) ? [...new Set(c.favorites.map((x) => Number(x)).filter((n) => Number.isInteger(n) && n > 0))] : [];
  const feedbacks = Array.isArray(c.feedbacks) ? c.feedbacks.map((f) => ({
    id: String(f.id || ""), kind: f.kind === "question" ? "question" : "review",
    productId: f.productId == null ? null : Number(f.productId),
    productName: f.productName ? String(f.productName) : undefined,
    subject: f.subject ? String(f.subject) : undefined,
    rating: f.rating == null ? undefined : Number(f.rating),
    text: String(f.text || ""), status: f.status === "approved" || f.status === "answered" ? f.status : "pending",
    answer: f.answer ? String(f.answer) : undefined, createdAt: String(f.createdAt || new Date().toISOString()),
  })) : [];
  const visits = Array.isArray(c.visits) ? c.visits.slice(0, 50).map((v) => ({ type: String(v.type || "page"), title: String(v.title || ""), path: String(v.path || ""), at: String(v.at || new Date().toISOString()) })) : [];
  return { ...c, addresses, favorites, feedbacks, visits, privacyAccepted: Boolean(c.privacyAccepted), address: (addresses.find((a) => a.isDefault) || addresses[0] || {}).address || String(c.address || "") };
}
function publicCustomer(c) {
  const n = normalizeCustomerRecord(c || {});
  return { name: n.name, phone: n.phone, address: n.address || "", createdAt: n.createdAt, addresses: n.addresses, favorites: n.favorites, feedbacks: n.feedbacks, visits: n.visits, privacyAccepted: n.privacyAccepted };
}
async function getAuthedCustomer(request, env) {
  const payload = await verifyToken(bearerToken(request), CUSTOMER_TOKEN_SECRET);
  if (!payload || !payload.sub) return null;
  const customers = await readCustomers(env);
  const idx = customers.findIndex((c) => c.phone === payload.sub);
  if (idx < 0) return null;
  return { customers, idx, customer: normalizeCustomerRecord(customers[idx]) };
}
async function saveCustomerRecord(env, customers, idx, updated) {
  customers[idx] = { ...customers[idx], ...updated };
  await writeCustomers(env, customers);
  return publicCustomer(customers[idx]);
}
function publicStaff(u) { return { username: u.username, name: u.name, role: u.role, active: u.active !== false, createdAt: u.createdAt }; }
async function getStaffActor(request, env) {
  const token = bearerToken(request);
  if (token) {
    const payload = await verifyToken(token, STAFF_TOKEN_SECRET);
    if (payload && payload.sub) {
      if (payload.sub === "admin") return { username: "admin", name: "مدیر اصلی", role: "admin", active: true };
      const staff = await readStaff(env);
      const user = staff.find((u) => u.username === payload.sub && u.active !== false);
      if (user) return publicStaff(user);
    }
    return null;
  }
  if (isAdmin(request, env)) return { username: "admin", name: "مدیر اصلی", role: "admin", active: true };
  return null;
}
async function requireStaff(request, env) { return getStaffActor(request, env); }
async function requireAdmin(request, env) {
  const actor = await getStaffActor(request, env);
  return actor && actor.role === "admin" ? actor : null;
}
// ───── امنیت ورود: کد یک‌بارمصرف، قفل حساب و رفع مسدودی ─────
let APP_SECRET = "";
async function loadAppSecret(env) {
  if (env.TOKEN_SECRET) return (APP_SECRET = String(env.TOKEN_SECRET));
  if (APP_SECRET || !env.NADLI_KV) return APP_SECRET;
  let value = await env.NADLI_KV.get("nadli:token-secret");
  if (!value) {
    value = Array.from(crypto.getRandomValues(new Uint8Array(32))).map((b) => b.toString(16).padStart(2, "0")).join("");
    await env.NADLI_KV.put("nadli:token-secret", value);
  }
  return (APP_SECRET = value);
}
const MAX_PASSWORD_FAILS = 5;
const MAX_OTP_PER_DAY = 5;
const BLOCKED_MESSAGE = "حساب شما به دلیل تلاش‌های زیاد مسدود شده است. برای رفع مسدودی با پشتیبانی تماس بگیرید.";
const SEC_EMPTY = { fails: 0, blocked: 0, reason: "", blockedAt: "", otpDay: "", otpCount: 0, otpSentAt: 0, otpHash: "", otpExp: 0, otpPurpose: "", otpTries: 0 };
async function secTable(env) {
  await env.NADLI_DB.prepare("CREATE TABLE IF NOT EXISTS auth_security (phone TEXT PRIMARY KEY, fails INTEGER DEFAULT 0, blocked INTEGER DEFAULT 0, reason TEXT DEFAULT '', blockedAt TEXT DEFAULT '', otpDay TEXT DEFAULT '', otpCount INTEGER DEFAULT 0, otpSentAt INTEGER DEFAULT 0, otpHash TEXT DEFAULT '', otpExp INTEGER DEFAULT 0, otpPurpose TEXT DEFAULT '', otpTries INTEGER DEFAULT 0)").run();
}
async function secGet(env, phone) {
  if (env.NADLI_DB) {
    await secTable(env);
    const row = await env.NADLI_DB.prepare("SELECT * FROM auth_security WHERE phone = ?").bind(phone).first();
    return { ...SEC_EMPTY, ...(row || {}) };
  }
  return { ...SEC_EMPTY, ...JSON.parse((await env.NADLI_KV.get("nadli:sec:" + phone)) || "{}") };
}
async function secSet(env, phone, patch) {
  if (env.NADLI_DB) {
    await secTable(env);
    await env.NADLI_DB.prepare("INSERT OR IGNORE INTO auth_security (phone) VALUES (?)").bind(phone).run();
    const keys = Object.keys(patch).filter((k) => k in SEC_EMPTY);
    await env.NADLI_DB.prepare("UPDATE auth_security SET " + keys.map((k) => k + " = ?").join(", ") + " WHERE phone = ?").bind(...keys.map((k) => patch[k]), phone).run();
    return;
  }
  await env.NADLI_KV.put("nadli:sec:" + phone, JSON.stringify({ ...(await secGet(env, phone)), ...patch }));
}
// افزایش شمارنده (در D1 اتمیک است)
async function secBump(env, phone, field) {
  if (env.NADLI_DB) {
    await secTable(env);
    await env.NADLI_DB.prepare("INSERT OR IGNORE INTO auth_security (phone) VALUES (?)").bind(phone).run();
    const row = await env.NADLI_DB.prepare("UPDATE auth_security SET " + field + " = " + field + " + 1 WHERE phone = ? RETURNING " + field + " AS v").bind(phone).first();
    return Number(row.v);
  }
  const value = Number((await secGet(env, phone))[field] || 0) + 1;
  await secSet(env, phone, { [field]: value });
  return value;
}
async function readBlockedIndex(env) { return JSON.parse((await env.NADLI_KV.get("nadli:blocked")) || "[]"); }
async function blockPhone(env, phone, reason) {
  await secSet(env, phone, { blocked: 1, reason, blockedAt: new Date().toISOString(), otpHash: "" });
  const list = await readBlockedIndex(env);
  if (!list.includes(phone)) await env.NADLI_KV.put("nadli:blocked", JSON.stringify([phone, ...list]));
  return json({ error: BLOCKED_MESSAGE }, 423);
}
function smsConfigured(env) {
  if (env.SMS_PROVIDER === "kavenegar") return Boolean(env.KAVENEGAR_API_KEY && env.KAVENEGAR_TEMPLATE);
  if (env.SMS_PROVIDER === "smsir") return Boolean(env.SMSIR_API_KEY && env.SMSIR_TEMPLATE_ID);
  return false;
}
async function sendOtpSms(env, phone, code) {
  if (env.SMS_PROVIDER === "kavenegar") {
    const query = new URLSearchParams({ receptor: phone, token: code, template: env.KAVENEGAR_TEMPLATE });
    const res = await fetch(`https://api.kavenegar.com/v1/${env.KAVENEGAR_API_KEY}/verify/lookup.json?${query}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.return?.status !== 200) throw new Error("kavenegar " + res.status);
    return;
  }
  const res = await fetch("https://api.sms.ir/v1/send/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", "x-api-key": env.SMSIR_API_KEY },
    body: JSON.stringify({ mobile: phone, templateId: Number(env.SMSIR_TEMPLATE_ID), parameters: [{ name: "CODE", value: code }] }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.status !== 1) throw new Error("smsir " + res.status);
}
async function readAuthBody(request) { try { return await request.json(); } catch { return {}; } }
async function handleOtpRequest(request, env) {
  if (!env.NADLI_KV) return json({ error: "KV متصل نیست." }, 503);
  if (!smsConfigured(env)) return json({ error: "سامانه پیامک هنوز تنظیم نشده است." }, 503);
  const body = await readAuthBody(request);
  const phone = String(body.phone ?? "").trim();
  const purpose = body.purpose === "reset" ? "reset" : "register";
  if (!/^09\d{9}$/.test(phone)) return json({ error: "شماره موبایل معتبر نیست." }, 400);
  const sec = await secGet(env, phone);
  if (sec.blocked) return json({ error: BLOCKED_MESSAGE }, 423);
  const exists = (await readCustomers(env)).some((c) => c.phone === phone);
  if (purpose === "register" && exists) return json({ error: "با این شماره قبلاً حساب ساخته شده است. وارد شوید." }, 409);
  if (purpose === "reset" && !exists) return json({ error: "حسابی با این شماره یافت نشد." }, 404);
  if (Date.now() - sec.otpSentAt < 60000) return json({ error: "برای دریافت کد جدید یک دقیقه صبر کنید." }, 429);
  const day = new Date(Date.now() + 3.5 * 3600000).toISOString().slice(0, 10); // روز به وقت تهران
  if (sec.otpDay !== day) await secSet(env, phone, { otpDay: day, otpCount: 0 });
  const count = await secBump(env, phone, "otpCount");
  if (count > MAX_OTP_PER_DAY) return blockPhone(env, phone, "درخواست بیش از حد کد یک‌بارمصرف");
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await secSet(env, phone, { otpHash: await sha256Hex(APP_SECRET + phone + code), otpExp: Date.now() + 180000, otpPurpose: purpose, otpTries: 0, otpSentAt: Date.now() });
  try { await sendOtpSms(env, phone, code); }
  catch (e) {
    console.error("OTP send failed:", e.message);
    await secSet(env, phone, { otpHash: "", otpSentAt: 0, otpCount: count - 1 });
    return json({ error: "ارسال پیامک انجام نشد؛ کمی بعد دوباره تلاش کنید." }, 502);
  }
  return json({ ok: true });
}
// در صورت خطا پاسخ برمی‌گرداند و در صورت درستی کد، null
async function checkOtp(env, phone, purpose, code) {
  const sec = await secGet(env, phone);
  if (sec.blocked) return json({ error: BLOCKED_MESSAGE }, 423);
  if (!sec.otpHash || sec.otpPurpose !== purpose || Date.now() > sec.otpExp) return json({ error: "کد منقضی شده است؛ کد جدید بگیرید." }, 400);
  if ((await secBump(env, phone, "otpTries")) > 5) {
    await secSet(env, phone, { otpHash: "" });
    return json({ error: "تعداد تلاش برای این کد تمام شد؛ کد جدید بگیرید." }, 429);
  }
  if ((await sha256Hex(APP_SECRET + phone + String(code ?? ""))) !== sec.otpHash) return json({ error: "کد واردشده صحیح نیست." }, 400);
  await secSet(env, phone, { otpHash: "" });
  return null;
}
async function handlePasswordReset(request, env) {
  if (!env.NADLI_KV) return json({ error: "KV متصل نیست." }, 503);
  if (!smsConfigured(env)) return json({ error: "سامانه پیامک هنوز تنظیم نشده است." }, 503);
  const body = await readAuthBody(request);
  const phone = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");
  if (password.length < 6) return json({ error: "رمز عبور جدید باید حداقل ۶ کاراکتر باشد." }, 400);
  const customers = await readCustomers(env);
  const customer = customers.find((c) => c.phone === phone);
  if (!customer) return json({ error: "حسابی با این شماره یافت نشد." }, 404);
  const failed = await checkOtp(env, phone, "reset", body.code);
  if (failed) return failed;
  customer.verified = true;
  customer.salt = randomSalt();
  customer.passwordHash = await hashPassword(password, customer.salt);
  await writeCustomers(env, customers);
  await secSet(env, phone, { fails: 0 });
  return json({ ok: true });
}
async function handleBlockedList(env) {
  const customers = await readCustomers(env);
  const blocked = [];
  for (const phone of await readBlockedIndex(env)) {
    const sec = await secGet(env, phone);
    if (sec.blocked) blocked.push({ phone, name: customers.find((c) => c.phone === phone)?.name || "", reason: sec.reason, blockedAt: sec.blockedAt });
  }
  return json({ blocked });
}
async function handleUnblock(env, phone) {
  await secSet(env, phone, { blocked: 0, fails: 0, otpCount: 0, otpSentAt: 0, otpTries: 0, reason: "" });
  await env.NADLI_KV.put("nadli:blocked", JSON.stringify((await readBlockedIndex(env)).filter((p) => p !== phone)));
  return json({ ok: true });
}

// ───── آدرس استاندارد و هزینه پست ─────
let CITY_CACHE = null;
async function loadCities(request, env) {
  if (!CITY_CACHE) CITY_CACHE = await (await env.ASSETS.fetch(new Request(new URL("/iran-cities.json", request.url)))).json();
  return CITY_CACHE;
}
function addressError(a) {
  if (String(a.receiverName || "").trim().length < 3) return "نام و نام خانوادگی تحویل‌گیرنده را وارد کنید.";
  if (!/^09\d{9}$/.test(a.receiverPhone || "")) return "شماره موبایل تحویل‌گیرنده معتبر نیست.";
  if (!a.province || !a.city) return "استان و شهر را انتخاب کنید.";
  if (String(a.address || "").trim().length < 10) return "نشانی کامل را وارد کنید.";
  if (!/^\d{10}$/.test(a.postalCode || "")) return "کد پستی باید ۱۰ رقم باشد.";
  return "";
}
const SHIP_KEYS = ["base", "perKg", "perKg100km", "packaging", "service", "insurancePct", "taxPct", "defaultWeightG", "defaultVolumeCm3"];
async function readShipping(env) { return env.NADLI_KV ? JSON.parse((await env.NADLI_KV.get("nadli:shipping")) || "null") : null; }
// وزن و حجم هر کالا: مقدار ثبت‌شده مدیر، وگرنه برآورد از واحد محصول
function productSize(cfg, p) {
  const own = cfg.products?.[p.id];
  const unit = String(p.unit || "").replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776)).replace("٫", ".");
  const n = parseFloat(unit.match(/[\d.]+/)?.[0] || "1");
  let g = cfg.defaultWeightG, cm3 = cfg.defaultVolumeCm3;
  if (/لیتر/.test(unit)) { const ml = /میلی/.test(unit) ? n : n * 1000; g = ml * 1.3; cm3 = ml * 1.4; }
  else if (/کیلو/.test(unit)) { g = n * 1100; cm3 = n * 1800; }
  else if (/گرم/.test(unit)) { g = n * 1.15; cm3 = n * 2; }
  return { g: own?.g || g, cm3: own?.cm3 || cm3 };
}
function distanceKm(cities, cfg, province, city) {
  const a = cities[cfg.originProvince]?.[cfg.originCity], b = cities[province]?.[city];
  if (!a || !b) return null;
  if (cfg.originProvince === province && cfg.originCity === city) return 10;
  const r = Math.PI / 180;
  const h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return Math.max(30, Math.round(12742 * Math.asin(Math.sqrt(h)) * 1.3)); // ضریب ۱٫۳ برای مسیر جاده‌ای
}
// انتخاب کوچک‌ترین کارتنی که کالاها در آن جا می‌شوند (۸۵٪ حجم خارجی قابل استفاده)
function pickBox(boxes, volumeCm3, forced) {
  if (!boxes?.length) return null;
  const list = boxes.map((b, i) => ({ size: i + 1, price: b.price, vol: b.l * b.w * b.h })).sort((a, b) => a.vol - b.vol);
  const chosen = list.find((b) => b.size === forced);
  const box = chosen || list.find((b) => b.vol * 0.85 >= volumeCm3) || list[list.length - 1];
  return { ...box, count: Math.max(1, Math.ceil(volumeCm3 / (box.vol * 0.85))) };
}
function shippingFormula(cfg, { amount, weightG, volumeCm3, km, size }) {
  const box = pickBox(cfg.boxes, volumeCm3, size);
  if (box) volumeCm3 = box.vol * box.count; // وزن حجمی از ابعاد کارتن
  const kg = Math.ceil(Math.max(weightG / 1000, volumeCm3 / 6000) * 10) / 10; // وزن واقعی یا حجمی، هرکدام بیشتر
  const rows = { box: box ? box.price * box.count : 0, base: cfg.base, weight: kg * cfg.perKg, distance: kg * (km / 100) * cfg.perKg100km, packaging: cfg.packaging, service: cfg.service, insurance: (amount * cfg.insurancePct) / 100 };
  rows.tax = (Object.values(rows).reduce((s, v) => s + v, 0) * cfg.taxPct) / 100;
  for (const k in rows) rows[k] = Math.round(rows[k]);
  return { kg, km, boxSize: box?.size || 0, boxCount: box?.count || 0, ...rows, total: Math.ceil(Object.values(rows).reduce((s, v) => s + v, 0) / 1000) * 1000 };
}
async function cartQuote(request, env, rawItems, province, city) {
  const cfg = await readShipping(env);
  const items = [];
  let goods = 0, weightG = 0, volumeCm3 = 0;
  for (const raw of Array.isArray(rawItems) ? rawItems : []) {
    const product = await getProductById(env, Number(raw?.productId));
    if (!product) return { error: "یکی از محصولات سبد در دسترس نیست." };
    const qty = Math.max(1, Math.floor(Number(raw.qty) || 1));
    const price = Number(product.price) || 0;
    goods += price * qty;
    items.push({ productId: product.id, name: product.name, price, qty });
    if (cfg) { const s = productSize(cfg, product); weightG += s.g * qty; volumeCm3 += s.cm3 * qty; }
  }
  if (!items.length) return { error: "سبد خرید خالی است." };
  if (!cfg) return { items, goods, shipping: null };
  const km = distanceKm(await loadCities(request, env), cfg, province, city);
  if (km === null) return { error: "شهر انتخاب‌شده معتبر نیست." };
  return { items, goods, shipping: shippingFormula(cfg, { amount: goods, weightG, volumeCm3, km }) };
}
async function handleShipping(request, env, path) {
  const body = request.method === "GET" ? {} : await readAuthBody(request);
  if (path === "/api/shipping/quote") {
    const q = await cartQuote(request, env, body.items, body.province, body.city);
    return q.error ? json({ error: q.error }, 400) : json(q);
  }
  const staff = await getStaffActor(request, env);
  if (!staff) return json({ error: "ابتدا وارد پنل شوید." }, 401);
  if (path === "/api/staff/shipping/calc") {
    const cfg = await readShipping(env);
    if (!cfg) return json({ error: "فرمول هنوز توسط مدیر ذخیره نشده است." }, 400);
    const km = distanceKm(await loadCities(request, env), cfg, body.province, body.city);
    if (km === null) return json({ error: "استان و شهر را انتخاب کنید." }, 400);
    const num = (v) => Math.max(0, Number(v) || 0);
    return json(shippingFormula(cfg, { amount: num(body.amount), weightG: num(body.weightG), volumeCm3: num(body.volumeCm3), km, size: num(body.box) }));
  }
  if (request.method === "GET") return json({ settings: await readShipping(env) });
  if (request.method !== "PUT") return json({ error: "نامعتبر" }, 405);
  if (!(await requireAdmin(request, env))) return json({ error: "تغییر هزینه‌ها فقط توسط مدیر اصلی ممکن است." }, 403);
  const cities = await loadCities(request, env);
  if (!cities[body.originProvince]?.[body.originCity]) return json({ error: "شهر مبدأ (فروشگاه) را انتخاب کنید." }, 400);
  const cfg = { originProvince: body.originProvince, originCity: body.originCity, products: {} };
  for (const k of SHIP_KEYS) cfg[k] = Math.max(0, Number(body[k]) || 0);
  const boxes = Array.isArray(body.boxes) ? body.boxes : [];
  if (boxes.length !== 9 || boxes.some((b) => !(b.l > 0 && b.w > 0 && b.h > 0))) return json({ error: "ابعاد هر ۹ سایز کارتن را وارد کنید." }, 400);
  cfg.boxes = boxes.map((b) => ({ l: Number(b.l), w: Number(b.w), h: Number(b.h), price: Math.max(0, Number(b.price) || 0) }));
  for (const [id, s] of Object.entries(body.products || {})) if (s?.g > 0 || s?.cm3 > 0) cfg.products[id] = { g: Math.max(0, Number(s.g) || 0), cm3: Math.max(0, Number(s.cm3) || 0) };
  await env.NADLI_KV.put("nadli:shipping", JSON.stringify(cfg));
  return json({ settings: cfg });
}

async function handleCustomerRegister(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");
  const address = String(body.address ?? "").trim();
  if (name.length < 2) return json({ error: "نام و نام خانوادگی را وارد کنید." }, 400);
  if (!/^09\d{9}$/.test(phone)) return json({ error: "شماره موبایل معتبر نیست." }, 400);
  if (password.length < 6) return json({ error: "رمز عبور باید حداقل ۶ کاراکتر باشد." }, 400);
  const customers = await readCustomers(env);
  if (customers.some((c) => c.phone === phone)) return json({ error: "با این شماره موبایل قبلاً حساب ساخته شده است. وارد شوید." }, 409);
  if ((await secGet(env, phone)).blocked) return json({ error: BLOCKED_MESSAGE }, 423);
  const missing = addressError({ province: String(body.province ?? ""), city: String(body.city ?? ""), address, postalCode: String(body.postalCode ?? ""), receiverName: name, receiverPhone: phone });
  if (missing) return json({ error: missing }, 400);
  if (smsConfigured(env)) {
    const failed = await checkOtp(env, phone, "register", body.code);
    if (failed) return failed;
  }
  const first = { id: "default-address", title: "آدرس پیش‌فرض", province: String(body.province ?? ""), city: String(body.city ?? ""), address, postalCode: String(body.postalCode ?? ""), receiverName: name, receiverPhone: phone, isDefault: true };
  const salt = randomSalt();
  const customer = { verified: smsConfigured(env), name, phone, address, salt, passwordHash: await hashPassword(password, salt), createdAt: new Date().toISOString(), addresses: [first], favorites: [], feedbacks: [], visits: [], privacyAccepted: body.privacyAccepted !== false };
  customers.unshift(customer);
  await writeCustomers(env, customers);
  const token = await signToken({ sub: phone, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }, CUSTOMER_TOKEN_SECRET);
  return json({ customer: publicCustomer(customer), token });
}
async function handleCustomerLogin(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const phone = String(body.phone ?? "").trim();
  const password = String(body.password ?? "");
  if (!/^09\d{9}$/.test(phone)) return json({ error: "شماره موبایل معتبر نیست." }, 400);
  const customers = await readCustomers(env);
  const customer = customers.find((c) => c.phone === phone);
  if (!customer) return json({ error: "حسابی با این شماره یافت نشد. ابتدا ثبت‌نام کنید." }, 404);
  if ((await secGet(env, phone)).blocked) return json({ error: BLOCKED_MESSAGE }, 423);
  const attempt = await secBump(env, phone, "fails"); // قبل از بررسی شمرده می‌شود
  const hash = await hashPassword(password, customer.salt);
  if (attempt > MAX_PASSWORD_FAILS + 1 || hash !== customer.passwordHash) {
    if (attempt > MAX_PASSWORD_FAILS) return blockPhone(env, phone, "رمز عبور اشتباه بیش از ۵ بار");
    return json({ error: `رمز عبور صحیح نیست. ${(MAX_PASSWORD_FAILS + 1 - attempt).toLocaleString("fa-IR")} تلاش تا مسدود شدن باقی مانده است.` }, 401);
  }
  await secSet(env, phone, { fails: 0 });
  const token = await signToken({ sub: phone, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }, CUSTOMER_TOKEN_SECRET);
  return json({ customer: publicCustomer(customer), token });
}
async function handleCustomerAddress(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const payload = await verifyToken(bearerToken(request), CUSTOMER_TOKEN_SECRET);
  if (!payload || !payload.sub) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const address = String(body.address ?? "").trim();
  if (address.length < 10) return json({ error: "نشانی کامل را وارد کنید." }, 400);
  const customers = await readCustomers(env);
  const idx = customers.findIndex((c) => c.phone === payload.sub);
  if (idx < 0) return json({ error: "حساب کاربری یافت نشد." }, 404);
  const current = normalizeCustomerRecord(customers[idx]);
  let addrs = current.addresses;
  if (addrs.length === 0) {
    addrs = [{ id: "default-address", title: "آدرس پیش‌فرض", city: "", address, postalCode: "", receiverName: current.name, receiverPhone: current.phone, isDefault: true }];
  } else {
    const defIdx = addrs.findIndex((a) => a.isDefault);
    if (defIdx >= 0) addrs[defIdx] = { ...addrs[defIdx], address };
    else addrs[0] = { ...addrs[0], address, isDefault: true };
  }
  customers[idx] = { ...customers[idx], address, addresses: addrs };
  await writeCustomers(env, customers);
  return json({ customer: publicCustomer(customers[idx]) });
}
async function handleStaffLogin(request, env) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");
  if (!username || !password) return json({ error: "نام کاربری و رمز عبور را وارد کنید." }, 400);
  if (username === "admin" && password === adminPassword(env)) {
    const token = await signToken({ sub: "admin", exp: Date.now() + 1000 * 60 * 60 * 12 }, STAFF_TOKEN_SECRET);
    return json({ staff: { username: "admin", name: "مدیر اصلی", role: "admin", active: true, createdAt: new Date().toISOString() }, token });
  }
  if (!env.NADLI_KV) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
  const staff = await readStaff(env);
  const user = staff.find((u) => u.username === username && u.active !== false);
  if (!user) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
  const token = await signToken({ sub: user.username, exp: Date.now() + 1000 * 60 * 60 * 12 }, STAFF_TOKEN_SECRET);
  return json({ staff: publicStaff(user), token });
}
function normalizeProductInput(body) {
  const name = String(body.name ?? "").trim();
  const category = String(body.category ?? "").trim();
  const section = body.section === "organic" ? "organic" : "bestseller";
  const price = Math.floor(Number(body.price) || 0);
  const oldPrice = body.oldPrice == null || body.oldPrice === "" ? null : Math.floor(Number(body.oldPrice) || 0);
  const unit = String(body.unit ?? "").trim();
  const imageUrl = String(body.imageUrl ?? "").trim() || null;
  const rating = Math.max(1, Math.min(5, Math.floor(Number(body.rating) || 5)));
  const sortOrder = Math.floor(Number(body.sortOrder) || 0);
  const stock = body.stock == null || body.stock === "" ? 50 : Math.max(0, Math.floor(Number(body.stock) || 0));
  return { name, category, section, price, oldPrice, unit, imageUrl, rating, sortOrder, stock };
}
function validateProductInput(p) {
  if (p.name.length < 2) return "نام محصول را وارد کنید.";
  if (!["distillates", "special", "nuts"].includes(p.category)) return "دسته‌بندی محصول معتبر نیست؛ فقط عرقیجات، محصولات ویژه و خشکبار مجاز است.";
  if (!p.price || p.price <= 0) return "قیمت محصول را وارد کنید.";
  if (!p.unit) return "واحد یا وزن محصول را وارد کنید.";
  return null;
}
async function readProductsKV(env) {
  if (!env.NADLI_KV) return null;
  try {
    const raw = await env.NADLI_KV.get("nadli:products");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}
async function writeProductsKV(env, products) {
  if (!env.NADLI_KV) throw new Error("KV متصل نیست؛ ابتدا NADLI_KV را در Cloudflare وصل کنید.");
  await env.NADLI_KV.put("nadli:products", JSON.stringify(products));
}
async function getMutableProducts(env) {
  if (env.NADLI_DB) {
    const rows = await listProducts(env);
    return { source: "d1", products: rows };
  }
  const kv = await readProductsKV(env);
  if (kv && kv.length) return { source: "kv", products: kv };
  const base = FALLBACK_PRODUCTS.map((p) => ({ ...p }));
  if (env.NADLI_KV) await writeProductsKV(env, base);
  return { source: "kv", products: base };
}


async function handleCustomerProfile(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const name = String(body.name ?? "").trim();
  if (name.length < 2) return json({ error: "نام و نام خانوادگی را وارد کنید." }, 400);
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { name });
  return json({ customer: updated });
}
async function handleCustomerPassword(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");
  if (newPassword.length < 4) return json({ error: "رمز عبور جدید باید حداقل ۴ کاراکتر باشد." }, 400);
  const record = auth.customers[auth.idx];
  const hash = await hashPassword(currentPassword, record.salt);
  if (hash !== record.passwordHash) return json({ error: "رمز عبور فعلی صحیح نیست." }, 401);
  const salt = randomSalt();
  record.salt = salt;
  record.passwordHash = await hashPassword(newPassword, salt);
  await writeCustomers(env, auth.customers);
  return json({ ok: true });
}
async function handleDeleteAccount(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  const next = auth.customers.filter((c) => c.phone !== auth.customer.phone);
  await writeCustomers(env, next);
  return json({ ok: true });
}
function normalizeAddressInput(body, existingId) {
  return {
    id: String(body.id || existingId || ("addr-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6))),
    title: String(body.title || "آدرس من").trim() || "آدرس من",
    province: String(body.province || "").trim(),
    city: String(body.city || "").trim(),
    address: String(body.address || "").trim(),
    postalCode: String(body.postalCode || "").trim(),
    receiverName: String(body.receiverName || "").trim(),
    receiverPhone: String(body.receiverPhone || "").trim(),
    isDefault: Boolean(body.isDefault),
  };
}
async function handleSaveAddress(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const incoming = normalizeAddressInput(body, "");
  const invalid = addressError(incoming);
  if (invalid) return json({ error: invalid }, 400);
  let addrs = [...auth.customer.addresses];
  const existingIdx = addrs.findIndex((a) => a.id === incoming.id);
  if (existingIdx >= 0) addrs[existingIdx] = incoming;
  else addrs.push(incoming);
  if (incoming.isDefault || addrs.length === 1) addrs = addrs.map((a) => ({ ...a, isDefault: a.id === incoming.id }));
  const def = addrs.find((a) => a.isDefault) || addrs[0];
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { addresses: addrs, address: def ? def.address : "" });
  return json({ customer: updated });
}
async function handleDeleteAddress(request, env, id) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let addrs = auth.customer.addresses.filter((a) => a.id !== id);
  if (addrs.length > 0 && !addrs.some((a) => a.isDefault)) addrs[0] = { ...addrs[0], isDefault: true };
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { addresses: addrs, address: addrs.length ? addrs[0].address : "" });
  return json({ customer: updated });
}
async function handleToggleFavorite(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const productId = Number(body.productId);
  if (!Number.isInteger(productId) || productId <= 0) return json({ error: "محصول معتبر نیست." }, 400);
  let favorites = [...auth.customer.favorites];
  favorites = favorites.includes(productId) ? favorites.filter((x) => x !== productId) : [...favorites, productId];
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { favorites });
  return json({ customer: updated });
}
async function handleSubmitFeedback(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const kind = body.kind === "question" ? "question" : "review";
  const text = String(body.text || "").trim();
  if (text.length < 3) return json({ error: "متن دیدگاه یا پرسش را وارد کنید." }, 400);
  const feedback = {
    id: "fb-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    kind,
    productId: body.productId == null ? null : Number(body.productId),
    productName: body.productName ? String(body.productName) : undefined,
    subject: body.subject ? String(body.subject) : undefined,
    rating: body.rating == null ? undefined : Math.max(1, Math.min(5, Math.floor(Number(body.rating) || 5))),
    text, status: "pending", createdAt: new Date().toISOString(),
  };
  const feedbacks = [feedback, ...auth.customer.feedbacks].slice(0, 200);
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { feedbacks });
  return json({ customer: updated });
}
async function handleDeleteFeedback(request, env, id) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  const feedbacks = auth.customer.feedbacks.filter((f) => f.id !== id);
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { feedbacks });
  return json({ customer: updated });
}
async function handleAddVisit(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const entry = { type: String(body.type || "page"), title: String(body.title || ""), path: String(body.path || ""), at: String(body.at || new Date().toISOString()) };
  if (!entry.title && !entry.path) return json({ ok: true });
  const rest = auth.customer.visits.filter((v) => !(v.path === entry.path && v.title === entry.title));
  const visits = [entry, ...rest].slice(0, 50);
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { visits });
  return json({ customer: updated });
}
async function handleClearVisits(request, env) {
  if (!env.NADLI_KV) return json({ error: "ذخیره حساب فعال نیست؛ KV را در Cloudflare وصل کنید." }, 503);
  const auth = await getAuthedCustomer(request, env);
  if (!auth) return json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
  const updated = await saveCustomerRecord(env, auth.customers, auth.idx, { visits: [] });
  return json({ customer: updated });
}
async function readArticles(env) {
  if (env.NADLI_KV) {
    try {
      const raw = await env.NADLI_KV.get("nadli:articles");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) { console.error("KV get articles failed:", e); }
  }
  return FALLBACK_ARTICLES;
}
async function writeArticles(env, articles) {
  if (!env.NADLI_KV) throw new Error("KV متصل نیست؛ ابتدا NADLI_KV را در Cloudflare وصل کنید.");
  await env.NADLI_KV.put("nadli:articles", JSON.stringify(articles));
}
function normalizeArticleInput(body) {
  return {
    slug: String(body.slug || "").trim(),
    title: String(body.title || "").trim(),
    date: String(body.date || "").trim(),
    image: String(body.image || "").trim(),
    excerpt: String(body.excerpt || "").trim(),
    content: Array.isArray(body.content) ? body.content.map((x) => String(x)).filter((x) => x.trim().length > 0) : [],
  };
}
function slugifyFa(text) {
  return String(text || "").trim().toLowerCase().replace(/[\s]+/g, "-").replace(/[^\u0600-\u06FFa-z0-9-]/g, "").slice(0, 80) || ("article-" + Date.now().toString(36));
}
async function handleSaveArticle(request, env) {
  const actor = await requireAdmin(request, env);
  if (!actor) return json({ error: "فقط مدیر اصلی به ویرایش مجله دسترسی دارد." }, 403);
  if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const article = normalizeArticleInput(body);
  if (article.title.length < 3) return json({ error: "عنوان مقاله را وارد کنید." }, 400);
  if (!article.slug) article.slug = slugifyFa(article.title);
  if (article.content.length === 0 && article.excerpt) article.content = [article.excerpt];
  const articles = await readArticles(env);
  const idx = articles.findIndex((a) => a.slug === article.slug);
  if (idx >= 0) articles[idx] = article;
  else articles.unshift(article);
  await writeArticles(env, articles);
  return json({ articles });
}
async function handleDeleteArticle(request, env, slug) {
  const actor = await requireAdmin(request, env);
  if (!actor) return json({ error: "فقط مدیر اصلی به ویرایش مجله دسترسی دارد." }, 403);
  if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
  const articles = await readArticles(env);
  const next = articles.filter((a) => a.slug !== slug);
  if (next.length === articles.length) return json({ error: "مقاله یافت نشد." }, 404);
  await writeArticles(env, next);
  return json({ articles: next });
}
async function handleAdminFeedbacks(request, env) {
  const actor = await requireStaff(request, env);
  if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
  const customers = await readCustomers(env);
  const all = [];
  for (const c of customers) {
    const n = normalizeCustomerRecord(c);
    for (const f of n.feedbacks) all.push({ ...f, customerName: n.name, phone: n.phone });
  }
  all.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return json({ feedbacks: all });
}
async function handleAdminFeedbackPatch(request, env, id) {
  const actor = await requireStaff(request, env);
  if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
  if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
  const customers = await readCustomers(env);
  for (let i = 0; i < customers.length; i++) {
    const n = normalizeCustomerRecord(customers[i]);
    const fIdx = n.feedbacks.findIndex((f) => f.id === id);
    if (fIdx >= 0) {
      if (body.status === "approved" || body.status === "answered" || body.status === "pending") n.feedbacks[fIdx].status = body.status;
      if (body.answer != null) n.feedbacks[fIdx].answer = String(body.answer);
      customers[i] = { ...customers[i], ...n };
      await writeCustomers(env, customers);
      return json({ ok: true });
    }
  }
  return json({ error: "دیدگاه یا پرسش یافت نشد." }, 404);
}
async function handleAdminFeedbackDelete(request, env, id) {
  const actor = await requireStaff(request, env);
  if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
  if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
  const customers = await readCustomers(env);
  for (let i = 0; i < customers.length; i++) {
    const n = normalizeCustomerRecord(customers[i]);
    const next = n.feedbacks.filter((f) => f.id !== id);
    if (next.length !== n.feedbacks.length) {
      customers[i] = { ...customers[i], ...n, feedbacks: next };
      await writeCustomers(env, customers);
      return json({ ok: true });
    }
  }
  return json({ error: "دیدگاه یا پرسش یافت نشد." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path.startsWith("/api/")) await loadAppSecret(env);

    if (path === "/api/health") return json({ status: "ok", runtime: "cloudflare-pages" });

    if (path === "/api/products" && request.method === "GET") {
      const rows = await listProducts(env);
      return json({
        products: rows.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          categoryLabel: CATEGORY_LABELS[p.category] || p.category,
          section: p.section,
          price: p.price,
          oldPrice: p.oldPrice,
          unit: p.unit,
          imageUrl: p.imageUrl,
          image_url: p.imageUrl,
          rating: p.rating,
          stock: p.stock == null ? 50 : Number(p.stock),
        })),
      });
    }

    if (path === "/api/orders" && request.method === "POST") {
      return handleCreateOrder(request, env);
    }

    if (request.method === "OPTIONS" && path.startsWith("/api/")) {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (path === "/api/platform/config.js") {
      return new Response("window.__MANUS_CONFIG__={};", { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" } });
    }

    if (path === "/api/shipping/quote" && request.method === "POST") return handleShipping(request, env, path);
    if (path === "/api/staff/shipping" || path === "/api/staff/shipping/calc") return handleShipping(request, env, path);
    if (path === "/api/auth/profile" && request.method === "GET") {
      const auth = env.NADLI_KV ? await getAuthedCustomer(request, env) : null;
      return auth ? json({ customer: publicCustomer(auth.customer) }) : json({ error: "ابتدا وارد حساب کاربری شوید." }, 401);
    }
    if (path === "/api/auth/config" && request.method === "GET") return json({ otp: smsConfigured(env) });
    if (path === "/api/auth/otp" && request.method === "POST") return handleOtpRequest(request, env);
    if (path === "/api/auth/reset" && request.method === "POST") return handlePasswordReset(request, env);
    const blockedMatch = path.match(/^\/api\/admin\/blocked(?:\/(09\d{9}))?$/);
    if (blockedMatch) {
      if (!(await requireAdmin(request, env))) return json({ error: "فقط مدیر اصلی به این بخش دسترسی دارد." }, 403);
      if (!env.NADLI_KV) return json({ error: "KV متصل نیست." }, 503);
      if (request.method === "GET" && !blockedMatch[1]) return handleBlockedList(env);
      if (request.method === "DELETE" && blockedMatch[1]) return handleUnblock(env, blockedMatch[1]);
    }
    if (path === "/api/auth/register" && request.method === "POST") return handleCustomerRegister(request, env);
    if (path === "/api/auth/login" && request.method === "POST") return handleCustomerLogin(request, env);
    if (path === "/api/auth/address" && request.method === "PATCH") return handleCustomerAddress(request, env);
    if (path === "/api/auth/profile" && request.method === "PATCH") return handleCustomerProfile(request, env);
    if (path === "/api/auth/password" && request.method === "PATCH") return handleCustomerPassword(request, env);
    if (path === "/api/auth/delete-account" && request.method === "DELETE") return handleDeleteAccount(request, env);
    if (path === "/api/auth/addresses" && request.method === "POST") return handleSaveAddress(request, env);
    const customerAddressMatch = path.match(/^\/api\/auth\/addresses\/([^/]+)$/);
    if (customerAddressMatch && request.method === "DELETE") return handleDeleteAddress(request, env, decodeURIComponent(customerAddressMatch[1]));
    if (path === "/api/auth/favorites" && request.method === "POST") return handleToggleFavorite(request, env);
    if (path === "/api/auth/feedbacks" && request.method === "POST") return handleSubmitFeedback(request, env);
    const customerFeedbackMatch = path.match(/^\/api\/auth\/feedbacks\/([^/]+)$/);
    if (customerFeedbackMatch && request.method === "DELETE") return handleDeleteFeedback(request, env, decodeURIComponent(customerFeedbackMatch[1]));
    if (path === "/api/auth/visits" && request.method === "POST") return handleAddVisit(request, env);
    if (path === "/api/auth/visits" && request.method === "DELETE") return handleClearVisits(request, env);
    if (path === "/api/articles" && request.method === "GET") return json({ articles: await readArticles(env) });
    if (path === "/api/admin/articles" && request.method === "POST") return handleSaveArticle(request, env);
    const adminArticleMatch = path.match(/^\/api\/admin\/articles\/([^/]+)$/);
    if (adminArticleMatch && request.method === "DELETE") return handleDeleteArticle(request, env, decodeURIComponent(adminArticleMatch[1]));
    if (path === "/api/admin/feedbacks" && request.method === "GET") return handleAdminFeedbacks(request, env);
    const adminFeedbackMatch = path.match(/^\/api\/admin\/feedbacks\/([^/]+)$/);
    if (adminFeedbackMatch && request.method === "PATCH") return handleAdminFeedbackPatch(request, env, decodeURIComponent(adminFeedbackMatch[1]));
    if (adminFeedbackMatch && request.method === "DELETE") return handleAdminFeedbackDelete(request, env, decodeURIComponent(adminFeedbackMatch[1]));
    if (path === "/api/staff/login" && request.method === "POST") return handleStaffLogin(request, env);

    if (path === "/api/admin/stats" && request.method === "GET") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      const orders = await listAllOrders(env);
      const products = await listProducts(env);
      return json({
        totalOrders: orders.length,
        totalRevenue: orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + (Number(o.total) || 0), 0),
        pendingOrders: orders.filter((o) => o.status === "pending").length,
        totalProducts: products.length,
      });
    }
    if (path === "/api/admin/staff" && request.method === "GET") {
      const actor = await requireAdmin(request, env);
      if (!actor) return json({ error: "فقط مدیر اصلی به این بخش دسترسی دارد." }, 403);
      const staff = await readStaff(env);
      return json({ staff: staff.map(publicStaff) });
    }
    if (path === "/api/admin/staff" && request.method === "POST") {
      const actor = await requireAdmin(request, env);
      if (!actor) return json({ error: "فقط مدیر اصلی به این بخش دسترسی دارد." }, 403);
      if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
      let body;
      try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
      const username = String(body.username ?? "").trim();
      const name = String(body.name ?? "").trim();
      const password = String(body.password ?? "");
      const role = body.role === "admin" ? "admin" : "seller";
      if (username.length < 3) return json({ error: "نام کاربری باید حداقل ۳ کاراکتر باشد." }, 400);
      if (username === "admin") return json({ error: "این نام کاربری رزرو شده است." }, 400);
      if (name.length < 2) return json({ error: "نام فروشنده را وارد کنید." }, 400);
      if (password.length < 4) return json({ error: "رمز عبور باید حداقل ۴ کاراکتر باشد." }, 400);
      const staff = await readStaff(env);
      if (staff.some((u) => u.username === username)) return json({ error: "این نام کاربری قبلاً ساخته شده است." }, 409);
      const salt = randomSalt();
      const user = { username, name, role, active: true, salt, passwordHash: await hashPassword(password, salt), createdAt: new Date().toISOString() };
      staff.unshift(user);
      await writeStaff(env, staff);
      return json({ staff: publicStaff(user) });
    }
    const staffUserMatch = path.match(/^\/api\/admin\/staff\/([^/]+)$/);
    if (staffUserMatch && request.method === "PATCH") {
      const actor = await requireAdmin(request, env);
      if (!actor) return json({ error: "فقط مدیر اصلی به این بخش دسترسی دارد." }, 403);
      let body;
      try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
      const staff = await readStaff(env);
      const username = decodeURIComponent(staffUserMatch[1]);
      const idx = staff.findIndex((u) => u.username === username);
      if (idx < 0) return json({ error: "کاربر یافت نشد." }, 404);
      staff[idx].active = body.active !== false;
      await writeStaff(env, staff);
      return json({ staff: publicStaff(staff[idx]) });
    }
    if (staffUserMatch && request.method === "DELETE") {
      const actor = await requireAdmin(request, env);
      if (!actor) return json({ error: "فقط مدیر اصلی به این بخش دسترسی دارد." }, 403);
      const staff = await readStaff(env);
      const username = decodeURIComponent(staffUserMatch[1]);
      const next = staff.filter((u) => u.username !== username);
      if (next.length === staff.length) return json({ error: "کاربر یافت نشد." }, 404);
      await writeStaff(env, next);
      return json({ ok: true });
    }
    if (path === "/api/admin/products" && request.method === "POST") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
      const input = normalizeProductInput(body);
      const errMsg = validateProductInput(input);
      if (errMsg) return json({ error: errMsg }, 400);
      if (env.NADLI_DB) {
        try {
          const res = await env.NADLI_DB.prepare("INSERT INTO products (name, category, section, price, oldPrice, unit, imageUrl, rating, sortOrder, isActive) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)").bind(input.name, input.category, input.section, input.price, input.oldPrice, input.unit, input.imageUrl, input.rating, input.sortOrder).run();
          const id = res && res.meta ? res.meta.last_row_id : Date.now();
          return json({ product: { id, ...input } });
        } catch (e) { console.error("D1 create product failed:", e); }
      }
      if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
      const current = await getMutableProducts(env);
      const id = current.products.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;
      const product = { id, ...input, isActive: 1 };
      current.products.push(product);
      current.products.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.id - b.id);
      await writeProductsKV(env, current.products);
      return json({ product });
    }
    const adminProductMatch = path.match(/^\/api\/admin\/products\/(\d+)$/);
    if (adminProductMatch && request.method === "PATCH") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
      const input = normalizeProductInput(body);
      const errMsg = validateProductInput(input);
      if (errMsg) return json({ error: errMsg }, 400);
      const id = Number(adminProductMatch[1]);
      if (env.NADLI_DB) {
        try {
          await env.NADLI_DB.prepare("UPDATE products SET name = ?, category = ?, section = ?, price = ?, oldPrice = ?, unit = ?, imageUrl = ?, rating = ?, sortOrder = ? WHERE id = ?").bind(input.name, input.category, input.section, input.price, input.oldPrice, input.unit, input.imageUrl, input.rating, input.sortOrder, id).run();
          return json({ product: { id, ...input } });
        } catch (e) { console.error("D1 update product failed:", e); }
      }
      if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
      const current = await getMutableProducts(env);
      const idx = current.products.findIndex((p) => Number(p.id) === id);
      if (idx < 0) return json({ error: "محصول یافت نشد." }, 404);
      current.products[idx] = { ...current.products[idx], ...input };
      await writeProductsKV(env, current.products);
      return json({ product: current.products[idx] });
    }
    if (adminProductMatch && request.method === "DELETE") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      const id = Number(adminProductMatch[1]);
      if (env.NADLI_DB) {
        try {
          await env.NADLI_DB.prepare("UPDATE products SET isActive = 0 WHERE id = ?").bind(id).run();
          return json({ ok: true });
        } catch (e) { console.error("D1 delete product failed:", e); }
      }
      if (!env.NADLI_KV) return json({ error: "KV متصل نیست؛ ابتدا NADLI_KV را وصل کنید." }, 503);
      const current = await getMutableProducts(env);
      const next = current.products.filter((p) => Number(p.id) !== id);
      if (next.length === current.products.length) return json({ error: "محصول یافت نشد." }, 404);
      await writeProductsKV(env, next);
      return json({ ok: true });
    }

    if (path === "/api/admin/orders" && request.method === "GET") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      return json({ orders: await listAllOrders(env) });
    }
    const adminStatusMatch = path.match(/^\/api\/admin\/orders\/([^/]+)\/status$/);
    if (adminStatusMatch && request.method === "PATCH") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "بدنه درخواست نامعتبر است." }, 400); }
      const status = String(body.status ?? "");
      if (!ORDER_STATUSES.includes(status)) return json({ error: "وضعیت نامعتبر است." }, 400);
      const ok = await updateOrderStatus(env, decodeURIComponent(adminStatusMatch[1]), status, body.trackingCode);
      if (!ok) return json({ error: "سفارش یافت نشد." }, 404);
      return json({ ok: true });
    }
    const adminOrderMatch = path.match(/^\/api\/admin\/orders\/([^/]+)$/);
    if (adminOrderMatch && request.method === "DELETE") {
      const actor = await requireStaff(request, env);
      if (!actor) return json({ error: "نام کاربری یا رمز عبور صحیح نیست." }, 401);
      const ok = await deleteOrder(env, decodeURIComponent(adminOrderMatch[1]));
      if (!ok) return json({ error: "سفارش یافت نشد." }, 404);
      return json({ ok: true });
    }

    if (path === "/api/orders" && request.method === "GET") {
      const auth = env.NADLI_KV ? await getAuthedCustomer(request, env) : null;
      if (!auth) return json({ error: "برای پیگیری سفارش وارد حساب کاربری خود شوید." }, 401);
      if (url.searchParams.get("phone") !== auth.customer.phone) return json({ error: "فقط سفارش‌های شماره حساب خودتان قابل مشاهده است." }, 403);
      const response = await handleMyOrders(url, env);
      if (auth.customer.verified) return response;
      // شماره تأییدنشده با پیامک: سفارش‌های قبل از ساخت حساب نمایش داده نمی‌شوند
      const { orders = [] } = await response.json();
      return json({ orders: orders.filter((o) => String(o.createdAt) >= String(auth.customer.createdAt)) });
    }

    if (path.startsWith("/api/")) return json({ error: "مسیر API یافت نشد." }, 404);
    if (path === "/_worker.js" || path === "/_redirects") return new Response("Not Found", { status: 404 });
    // بقیه مسیرها: فایل‌های استاتیک (SPA fallback به index.html)
    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) return assetRes;
      const indexUrl = new URL("/index.html", request.url);
      return env.ASSETS.fetch(new Request(indexUrl.toString(), request));
    }

    return new Response("Not Found", { status: 404 });
  },
};
