/* ============================================================
   Shared shell: renders the sidebar + topbar on every page and
   highlights the active nav item. Each page sets:
     window.PAGE       = "dashboard" | "pos" | "inventory" | "orders" | "customers"
     window.PAGE_META  = { title, subtitle, search }
   and may listen for the "search" event (detail = query string).
   ============================================================ */
const ICONS = {
  dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>',
  pos: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  inventory: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7 12 3 4 7l8 4 8-4Z"/><path d="M4 7v10l8 4 8-4V7"/><path d="M12 11v10"/></svg>',
  orders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M9 13h6"/><path d="M9 17h4"/></svg>',
  customers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
  help: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>'
};

const NAV = [
  { key: "dashboard", label: "Dashboard",     href: "dashboard.html" },
  { key: "pos",       label: "Point of Sale", href: "pos.html" },
  { key: "inventory", label: "Inventory",     href: "inventory.html" },
  { key: "orders",    label: "Orders",        href: "orders.html" },
  { key: "customers", label: "Customers",     href: "customers.html" }
];

const BUSINESS_NAME = "Nokor Retail";

function renderSidebar() {
  const items = NAV.map(n => `
    <a class="nav-item ${n.key === window.PAGE ? "active" : ""}" href="${n.href}">
      ${ICONS[n.key]}${n.label}
    </a>`).join("");
  return `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">S</div>
        <div><div class="brand-name">${BUSINESS_NAME}</div><div class="brand-role">Sales Manager</div></div>
      </div>
      <div class="nav-label">MENU</div>
      <nav class="nav">${items}</nav>
      <div class="nav-label" style="padding-top:22px">GENERAL</div>
      <nav class="nav">
        <a class="nav-item" href="#">${ICONS.settings}Settings</a>
        <a class="nav-item" href="#">${ICONS.help}Help Center</a>
      </nav>
      <div class="sidebar-user">
        <div class="av">SR</div>
        <div style="min-width:0;line-height:1.2">
          <div style="font-weight:700;font-size:12.5px" class="ellip">Sophea Ret</div>
          <div style="font-size:11px;color:var(--muted)">Store Manager</div>
        </div>
        <span style="margin-left:auto">${ICONS.chevron}</span>
      </div>
    </aside>`;
}

function renderTopbar() {
  const m = window.PAGE_META || {};
  return `
    <header class="topbar">
      <div>
        <div class="topbar-title">${m.title || ""}</div>
        <div class="topbar-sub">${m.subtitle || ""}</div>
      </div>
      <div class="topbar-actions">
        <div class="search">${ICONS.search}<input id="globalSearch" placeholder="${m.search || "Search…"}"/></div>
        <button class="icon-btn">${ICONS.bell}<span class="dot"></span></button>
      </div>
    </header>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const sb = document.getElementById("sidebar");
  const tb = document.getElementById("topbar");
  if (sb) sb.outerHTML = renderSidebar();
  if (tb) tb.outerHTML = renderTopbar();

  const input = document.getElementById("globalSearch");
  if (input) input.addEventListener("input", e => {
    document.dispatchEvent(new CustomEvent("search", { detail: e.target.value.toLowerCase() }));
  });
});
