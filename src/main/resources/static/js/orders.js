/* Orders page — table + search + period/status filters + row menu + detail drawer. */
(function () {
  let query = "";
  let period = "month";     // today | week | month | all
  let statusFilter = "All"; // All | Paid | Pending | Cancelled
  let orders = ORDERS.map(o => ({ ...o }));
  let openMenu = null;      // row id whose (...) menu is open
  let openFilter = null;    // "period" | "status" | null

  const rowsEl = document.getElementById("ordRows");
  const dots = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>';
  const tick = '<svg class="tick" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  const eye = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const STATUSES = ["Paid", "Pending", "Cancelled"];
  const MONTHS = { Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11 };
  const TODAY = new Date(2026, 6, 20); // matches the demo data's "today"

  const parseDate = (s) => { const [d,m,y] = s.split(" "); return new Date(+y, MONTHS[m], +d); };
  const daysAgo = (dt) => Math.round((TODAY - dt) / 86400000);

  const PERIODS = [
    { key: "today", label: "Today" },
    { key: "week",  label: "Last 7 Days" },
    { key: "month", label: "This Month" },
    { key: "all",   label: "All Time" }
  ];

  function inPeriod(o) {
    if (period === "all") return true;
    const d = daysAgo(parseDate(o.date));
    if (period === "today") return d === 0;
    if (period === "week") return d <= 7;
    if (period === "month") { const dt = parseDate(o.date); return dt.getMonth() === TODAY.getMonth() && dt.getFullYear() === TODAY.getFullYear(); }
    return true;
  }

  // ---- filter dropdowns ----
  function renderFilters() {
    document.getElementById("periodLabel").textContent = PERIODS.find(p => p.key === period).label;
    document.getElementById("statusLabel").textContent = statusFilter === "All" ? "All Status" : statusFilter;

    const pm = document.getElementById("periodMenu");
    pm.className = "menu" + (openFilter === "period" ? " open" : "");
    pm.innerHTML = PERIODS.map(p =>
      `<button class="menu-item" data-period="${p.key}">${p.label}${p.key === period ? tick : ""}</button>`).join("");

    const sm = document.getElementById("statusMenu");
    sm.className = "menu" + (openFilter === "status" ? " open" : "");
    sm.innerHTML = ["All", ...STATUSES].map(s =>
      `<button class="menu-item" data-sfilter="${s}">${s === "All" ? "All Status" : s}${s === statusFilter ? tick : ""}</button>`).join("");

    pm.querySelectorAll("[data-period]").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); period = b.dataset.period; openFilter = null; renderFilters(); render(); }));
    sm.querySelectorAll("[data-sfilter]").forEach(b => b.addEventListener("click", e => { e.stopPropagation(); statusFilter = b.dataset.sfilter; openFilter = null; renderFilters(); render(); }));
  }

  function rowMenu(o) {
    const opts = STATUSES.map(s =>
      `<button class="menu-item" data-status="${s}" data-id="${o.id}"><span class="badge ${STATUS_CLASS[s]}" style="padding:2px 8px"><span class="bd"></span>${s}</span>${s === o.status ? tick : ""}</button>`).join("");
    return `
      <div class="menu ${openMenu === o.id ? "open" : ""}">
        <button class="menu-item" data-view="${o.id}">${eye}View details</button>
        <div class="menu-sep"></div>
        <div class="menu-label">Set status</div>
        ${opts}
      </div>`;
  }

  function render() {
    const rows = orders.filter(o =>
      inPeriod(o) &&
      (statusFilter === "All" || o.status === statusFilter) &&
      (!query || o.id.toLowerCase().includes(query) || o.customer.toLowerCase().includes(query)));
    document.getElementById("ordCount").textContent = rows.length + " transactions";

    rowsEl.innerHTML = rows.map(o => {
      const [ab, ac] = avatarFor(o.customer);
      return `
        <div class="trow ord-cols">
          <span class="num" style="font-size:12.5px;font-weight:700;color:var(--teal-d)">${o.id}</span>
          <span style="font-size:12.5px;font-weight:500;color:var(--sub)">${o.date}</span>
          <div class="cell-name">
            <div class="avatar" style="width:34px;height:34px;background:${ab};color:${ac};font-size:12px">${initials(o.customer)}</div>
            <span class="ellip" style="font-size:13.5px;font-weight:600">${o.customer}</span>
          </div>
          <span class="right num" style="font-size:13.5px;font-weight:800">${fmt(o.total)}</span>
          <div class="center"><span class="badge ${STATUS_CLASS[o.status]}"><span class="bd"></span>${o.status}</span></div>
          <div class="right"><div class="menu-wrap"><button class="mini-btn" data-menu="${o.id}">${dots}</button>${rowMenu(o)}</div></div>
        </div>`;
    }).join("") || `<div style="padding:44px;text-align:center;color:var(--muted);font-size:13px;font-weight:500">No orders match these filters.</div>`;

    rowsEl.querySelectorAll("[data-menu]").forEach(b =>
      b.addEventListener("click", e => { e.stopPropagation(); openMenu = openMenu === b.dataset.menu ? null : b.dataset.menu; render(); }));
    rowsEl.querySelectorAll("[data-status]").forEach(b =>
      b.addEventListener("click", e => { e.stopPropagation(); orders.find(o => o.id === b.dataset.id).status = b.dataset.status; openMenu = null; render(); }));
    rowsEl.querySelectorAll("[data-view]").forEach(b =>
      b.addEventListener("click", e => { e.stopPropagation(); openMenu = null; openDrawer(orders.find(x => x.id === b.dataset.view)); render(); }));
  }

  // ---- detail drawer ----
  // Derive deterministic line items from the order total so the drawer looks real.
  function lineItems(o) {
    const subtotal = o.total / (1 + TAX_RATE / 100);
    const pool = [PRODUCTS[0], PRODUCTS[3], PRODUCTS[6]]; // coffee, bottle, honey
    const seed = o.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const count = (seed % 3) + 1;
    const items = [];
    for (let i = 0; i < count; i++) {
      const p = pool[(seed + i) % pool.length];
      items.push({ p, qty: ((seed >> i) % 3) + 1 });
    }
    return { items, subtotal };
  }

  function openDrawer(o) {
    const { items, subtotal } = lineItems(o);
    const tax = o.total - subtotal;
    document.getElementById("dOrderId").textContent = o.id;
    document.getElementById("dOrderDate").textContent = "Placed " + o.date;
    document.getElementById("dCustomer").textContent = o.customer;
    document.getElementById("dDate").textContent = o.date;
    document.getElementById("dStatus").innerHTML = `<span class="badge ${STATUS_CLASS[o.status]}"><span class="bd"></span>${o.status}</span>`;
    document.getElementById("dPayment").textContent = o.status === "Paid" ? "Cash / Card" : (o.status === "Pending" ? "Awaiting payment" : "Refunded");
    document.getElementById("dItems").innerHTML = items.map(({ p, qty }) => `
      <div class="line-item">
        <div class="thumb" style="background:${p.swatch}">${p.emoji}</div>
        <div style="flex:1;min-width:0"><div class="name ellip" style="font-size:13px">${p.name}</div><div class="num" style="font-size:12px;color:var(--muted);font-weight:600">${fmt(p.price)} × ${qty}</div></div>
        <div class="num" style="font-weight:800;font-size:13px">${fmt(p.price * qty)}</div>
      </div>`).join("");
    document.getElementById("dSubtotal").textContent = fmt(subtotal);
    document.getElementById("dTax").textContent = fmt(tax);
    document.getElementById("dTotal").textContent = fmt(o.total);
    document.getElementById("drawer").classList.add("open");
    document.getElementById("drawerOverlay").classList.add("open");
  }
  function closeDrawer() {
    document.getElementById("drawer").classList.remove("open");
    document.getElementById("drawerOverlay").classList.remove("open");
  }

  document.getElementById("periodBtn").addEventListener("click", e => { e.stopPropagation(); openFilter = openFilter === "period" ? null : "period"; renderFilters(); });
  document.getElementById("statusBtn").addEventListener("click", e => { e.stopPropagation(); openFilter = openFilter === "status" ? null : "status"; renderFilters(); });
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  document.getElementById("drawerCancel").addEventListener("click", closeDrawer);
  document.getElementById("drawerOverlay").addEventListener("click", closeDrawer);
  document.getElementById("drawerPrint").addEventListener("click", () => window.print());
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
  document.addEventListener("click", () => {
    let changed = false;
    if (openMenu !== null) { openMenu = null; changed = true; }
    if (openFilter !== null) { openFilter = null; renderFilters(); }
    if (changed) render();
  });
  document.addEventListener("search", e => { query = e.detail; render(); });

  renderFilters();
  render();
})();
