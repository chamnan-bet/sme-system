/* Point of Sale page — interactive catalog + checkout cart. */
(function () {
  let cart = [ { id: "p1", qty: 2 }, { id: "p7", qty: 1 }, { id: "p6", qty: 1 } ];
  let activeCat = "All";
  let query = "";

  const catalogEl = document.getElementById("catalog");
  const cartEl = document.getElementById("cartBody");
  const chipsEl = document.getElementById("posChips");
  const categories = ["All", ...new Set(PRODUCTS.map(p => p.category))];

  function renderChips() {
    chipsEl.innerHTML = categories.map(c =>
      `<button class="chip ${c === activeCat ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
    chipsEl.querySelectorAll(".chip").forEach(b =>
      b.addEventListener("click", () => { activeCat = b.dataset.cat; renderCatalog(); renderChips(); }));
  }

  function renderCatalog() {
    const rows = PRODUCTS.filter(p =>
      (activeCat === "All" || p.category === activeCat) &&
      (!query || p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)));
    document.getElementById("catalogCount").textContent = rows.length + " items · tap Add to build the order";
    catalogEl.innerHTML = rows.map(p => {
      const s = stockBadge(p.stock);
      return `
        <div class="trow pos-cols">
          <div class="cell-name">
            <div class="thumb" style="background:${p.swatch}">${p.emoji}</div>
            <div style="min-width:0"><div class="name ellip">${p.name}</div><div style="font-size:11.5px;color:var(--muted);font-weight:500">${p.sku} · ${p.category}</div></div>
          </div>
          <div class="right num" style="font-weight:700;font-size:13.5px">${fmt(p.price)}</div>
          <div class="center"><span class="badge ${s.cls}"><span class="bd"></span>${s.text}</span></div>
          <div class="right"><button class="add-btn" data-add="${p.id}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>Add</button></div>
        </div>`;
    }).join("");
    catalogEl.querySelectorAll("[data-add]").forEach(b =>
      b.addEventListener("click", () => addToCart(b.dataset.add)));
  }

  function renderCart() {
    if (cart.length === 0) {
      cartEl.innerHTML = `<div class="empty"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg><div style="font-size:13px;font-weight:600;color:var(--muted);margin-top:12px">No items yet</div><div style="font-size:12px;color:#cbd5e1;margin-top:2px">Add products to start the sale</div></div>`;
    } else {
      cartEl.innerHTML = cart.map(c => {
        const p = productById(c.id);
        return `
          <div class="cart-item">
            <div class="thumb" style="background:${p.swatch}">${p.emoji}</div>
            <div style="min-width:0;flex:1"><div class="name ellip" style="font-size:13px">${p.name}</div><div class="num" style="font-size:12px;color:var(--muted);font-weight:600">${fmt(p.price)} each</div></div>
            <div class="qty"><button data-dec="${c.id}">−</button><span class="num" style="min-width:20px;text-align:center;font-size:13px;font-weight:700">${c.qty}</span><button data-inc="${c.id}">+</button></div>
            <div class="num" style="width:66px;text-align:right;font-size:13px;font-weight:800">${fmt(p.price * c.qty)}</div>
          </div>`;
      }).join("");
      cartEl.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => changeQty(b.dataset.inc, 1)));
      cartEl.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => changeQty(b.dataset.dec, -1)));
    }
    renderTotals();
  }

  function renderTotals() {
    const subtotal = cart.reduce((s, c) => s + productById(c.id).price * c.qty, 0);
    const tax = subtotal * (TAX_RATE / 100);
    const total = subtotal + tax;
    document.getElementById("subtotal").textContent = fmt(subtotal);
    document.getElementById("taxLabel").textContent = `Tax (${TAX_RATE}%)`;
    document.getElementById("tax").textContent = fmt(tax);
    document.getElementById("total").textContent = fmt(total);
    document.getElementById("chargeAmt").textContent = fmt(total);
  }

  function addToCart(id) {
    const ex = cart.find(c => c.id === id);
    if (ex) ex.qty++; else cart.push({ id, qty: 1 });
    renderCart();
  }
  function changeQty(id, d) {
    const ex = cart.find(c => c.id === id);
    if (!ex) return;
    ex.qty += d;
    if (ex.qty <= 0) cart = cart.filter(c => c.id !== id);
    renderCart();
  }

  document.getElementById("clearCart").addEventListener("click", () => { cart = []; renderCart(); });
  document.getElementById("charge").addEventListener("click", () => { cart = []; renderCart(); });
  document.addEventListener("search", e => { query = e.detail; renderCatalog(); });

  renderChips(); renderCatalog(); renderCart();
})();
