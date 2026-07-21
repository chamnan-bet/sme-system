/* Inventory page — product table with category filter, search, add/edit/delete. */
(function () {
  let products = PRODUCTS.map(p => ({ ...p }));  // local working copy
  let activeCat = "All";
  let query = "";
  let editingId = null; // null while the "Add" form is open

  const rowsEl = document.getElementById("invRows");
  const chipsEl = document.getElementById("invChips");
  const categories = ["All", ...new Set(PRODUCTS.map(p => p.category))];

  const editIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/></svg>';
  const delIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';

  /* ---------- Add / Edit modal ---------- */
  const overlay = document.getElementById("productModalOverlay");
  const form = document.getElementById("productForm");
  const fName = document.getElementById("fName");
  const fSku = document.getElementById("fSku");
  const fCategory = document.getElementById("fCategory");
  const fPrice = document.getElementById("fPrice");
  const fStock = document.getElementById("fStock");

  document.getElementById("stockHint").textContent = `Marked "low" at or below ${LOW_STOCK_THRESHOLD} units.`;
  fCategory.innerHTML = categories.filter(c => c !== "All").map(c => `<option value="${c}">${c}</option>`).join("");

  function nextId() {
    const n = products.reduce((max, p) => Math.max(max, parseInt(p.id.slice(1), 10) || 0), 0);
    return "p" + (n + 1);
  }

  function openModal(product) {
    editingId = product ? product.id : null;
    document.getElementById("modalTitle").textContent = product ? "Edit Product" : "Add Product";
    document.getElementById("modalSub").textContent = product ? "Update the details of this item" : "Add a new item to your catalog";
    fName.value = product ? product.name : "";
    fSku.value = product ? product.sku : "";
    fCategory.value = product ? product.category : fCategory.options[0].value;
    fPrice.value = product ? product.price : "";
    fStock.value = product ? product.stock : "";
    overlay.classList.add("open");
    fName.focus();
  }

  function closeModal() {
    overlay.classList.remove("open");
    form.reset();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = {
      name: fName.value.trim(),
      sku: fSku.value.trim(),
      category: fCategory.value,
      price: parseFloat(fPrice.value),
      stock: parseInt(fStock.value, 10)
    };
    if (editingId) {
      products = products.map(p => p.id === editingId ? { ...p, ...values } : p);
    } else {
      products.push({ id: nextId(), emoji: "\u{1F4E6}", swatch: "#eef2f6", ...values });
    }
    closeModal();
    render();
  });

  document.getElementById("addProductBtn").addEventListener("click", () => openModal(null));
  document.getElementById("modalCancel").addEventListener("click", closeModal);
  document.getElementById("modalClose").addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && overlay.classList.contains("open")) closeModal(); });

  function renderChips() {
    chipsEl.innerHTML = categories.map(c =>
      `<button class="chip ${c === activeCat ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
    chipsEl.querySelectorAll(".chip").forEach(b =>
      b.addEventListener("click", () => { activeCat = b.dataset.cat; render(); }));
  }

  function render() {
    const rows = products.filter(p =>
      (activeCat === "All" || p.category === activeCat) &&
      (!query || p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query)));
    const low = products.filter(p => p.stock <= LOW_STOCK_THRESHOLD).length;
    document.getElementById("invCount").textContent = `${products.length} products · ${low} low or out of stock`;

    rowsEl.innerHTML = rows.map(p => {
      const s = stockBadge(p.stock);
      return `
        <div class="trow inv-cols">
          <span class="num" style="font-size:12.5px;font-weight:700;color:var(--muted)">${p.sku}</span>
          <div class="cell-name"><div class="thumb" style="background:${p.swatch}">${p.emoji}</div><span class="name ellip">${p.name}</span></div>
          <span><span class="pill">${p.category}</span></span>
          <span class="right num" style="font-weight:700;font-size:13.5px">${fmt(p.price)}</span>
          <div class="center"><span class="badge ${s.cls}"><span class="bd"></span>${s.text}</span></div>
          <div class="actions">
            <button class="mini-btn edit" title="Edit" data-edit="${p.id}">${editIcon}</button>
            <button class="mini-btn del" title="Delete" data-del="${p.id}">${delIcon}</button>
          </div>
        </div>`;
    }).join("");
    rowsEl.querySelectorAll("[data-edit]").forEach(b =>
      b.addEventListener("click", () => openModal(products.find(p => p.id === b.dataset.edit))));
    rowsEl.querySelectorAll("[data-del]").forEach(b =>
      b.addEventListener("click", () => { products = products.filter(p => p.id !== b.dataset.del); render(); }));
  }

  document.addEventListener("search", e => { query = e.detail; render(); });
  renderChips(); render();
})();
