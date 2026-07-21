/* ============================================================
   Mock data + shared helpers.
   TODO(backend): replace these arrays with fetch() calls to your
   Spring REST API, e.g.
      const products = await fetch('/api/products').then(r => r.json());
   The field names below intentionally mirror the suggested JPA
   entities (Product, Order, Customer) so the swap is 1:1.
   ============================================================ */

const PRODUCTS = [
  { id: "p1", name: "Arabica Coffee Beans 1kg", sku: "COF-1001", category: "Grocery",     price: 18.50, stock: 42, emoji: "☕", swatch: "#efe4d6" },
  { id: "p2", name: "Jasmine Rice 5kg",         sku: "GRN-2210", category: "Grocery",     price: 12.00, stock: 8,  emoji: "🍚", swatch: "#eef3e5" },
  { id: "p3", name: "Bluetooth Earbuds Pro",    sku: "ELC-3320", category: "Electronics", price: 45.90, stock: 0,  emoji: "🎧", swatch: "#e6ecf6" },
  { id: "p4", name: "Stainless Water Bottle",   sku: "HOM-4102", category: "Home",        price: 9.75,  stock: 63, emoji: "🥤", swatch: "#e3eef0" },
  { id: "p5", name: "Cotton T-Shirt (M)",       sku: "APP-5540", category: "Apparel",     price: 14.25, stock: 6,  emoji: "👕", swatch: "#f3e6ee" },
  { id: "p6", name: "USB-C Fast Charger 30W",   sku: "ELC-3388", category: "Electronics", price: 21.00, stock: 27, emoji: "🔌", swatch: "#e6ecf6" },
  { id: "p7", name: "Organic Honey 500g",       sku: "GRC-1188", category: "Grocery",     price: 8.90,  stock: 34, emoji: "🍯", swatch: "#f6eed6" },
  { id: "p8", name: "Desk Lamp LED",            sku: "HOM-4210", category: "Home",        price: 26.50, stock: 15, emoji: "💡", swatch: "#e3eef0" }
];

const ORDERS = [
  { id: "ORD-10482", date: "20 Jul 2026", customer: "Dara Chan",   total: 64.20,  status: "Paid" },
  { id: "ORD-10481", date: "20 Jul 2026", customer: "Sokha Meas",  total: 128.90, status: "Paid" },
  { id: "ORD-10480", date: "19 Jul 2026", customer: "Vichea Long", total: 42.00,  status: "Pending" },
  { id: "ORD-10479", date: "19 Jul 2026", customer: "Bopha Nou",   total: 231.50, status: "Paid" },
  { id: "ORD-10478", date: "18 Jul 2026", customer: "Rithy Sok",   total: 18.90,  status: "Cancelled" },
  { id: "ORD-10477", date: "18 Jul 2026", customer: "Chenda Pich", total: 96.75,  status: "Paid" },
  { id: "ORD-10476", date: "17 Jul 2026", customer: "Malis Ke",    total: 54.30,  status: "Pending" },
  { id: "ORD-10475", date: "17 Jul 2026", customer: "Panha Ung",   total: 312.00, status: "Paid" },
  // Older than 7 days but still within the current month/year — makes the
  // Today / Last 7 Days / This Month / All Time filters actually diverge.
  { id: "ORD-10474", date: "10 Jul 2026", customer: "Dara Chan",   total: 76.40,  status: "Paid" },
  { id: "ORD-10473", date: "28 Jun 2026", customer: "Bopha Nou",   total: 152.00, status: "Paid" },
  { id: "ORD-10472", date: "14 May 2026", customer: "Sokha Meas",  total: 45.10,  status: "Cancelled" }
];

const CUSTOMERS = [
  { name: "Dara Chan",   email: "dara.chan@gmail.com",    phone: "+855 12 345 678", since: "Since 2023", spent: 1840, loyalty: "Gold" },
  { name: "Sokha Meas",  email: "sokha.m@outlook.com",    phone: "+855 96 221 004", since: "Since 2024", spent: 1210, loyalty: "Gold" },
  { name: "Vichea Long", email: "vichea.long@gmail.com",  phone: "+855 78 998 112", since: "Since 2025", spent: 320,  loyalty: "Silver" },
  { name: "Bopha Nou",   email: "bopha.nou@yahoo.com",    phone: "+855 15 447 200", since: "Since 2022", spent: 3120, loyalty: "Gold" },
  { name: "Rithy Sok",   email: "rithy.sok@gmail.com",    phone: "+855 92 116 583", since: "Since 2026", spent: 48,   loyalty: "New" },
  { name: "Chenda Pich", email: "chenda.p@gmail.com",     phone: "+855 10 774 220", since: "Since 2024", spent: 690,  loyalty: "Silver" },
  { name: "Panha Ung",   email: "panha.ung@outlook.com",  phone: "+855 69 305 118", since: "Since 2023", spent: 1560, loyalty: "Gold" }
];

const TOP_SELLING = [
  { id: "p4", units: 218 }, { id: "p1", units: 184 }, { id: "p7", units: 156 },
  { id: "p6", units: 142 }, { id: "p8", units: 97 }
];

/* config */
const TAX_RATE = 10;            // percent
const LOW_STOCK_THRESHOLD = 10; // units

/* ---------- helpers ---------- */
const fmt = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const productById = (id) => PRODUCTS.find(p => p.id === id);
const initials = (nm) => nm.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

const AVATAR_PALETTE = [["#eef2ff","#6366f1"],["#effcf9","#0d9488"],["#fff5eb","#d97706"],["#fef1f3","#e11d48"],["#f3e8ff","#9333ea"]];
const avatarFor = (nm) => AVATAR_PALETTE[nm.length % AVATAR_PALETTE.length];

const STATUS_CLASS  = { Paid: "green", Pending: "amber", Cancelled: "red" };
const LOYALTY_CLASS = { Gold: "amber", Silver: "green", Bronze: "amber", New: "green" };

function stockBadge(stock) {
  if (stock === 0) return { cls: "red",   text: "Out" };
  if (stock <= LOW_STOCK_THRESHOLD) return { cls: "amber", text: stock + " left" };
  return { cls: "green", text: stock + " in stock" };
}
