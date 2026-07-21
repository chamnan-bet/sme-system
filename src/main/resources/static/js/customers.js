/* Customers page — CRM table + search + Add Customer form + profile drawer. */
(function () {
  let query = "";
  let customers = CUSTOMERS.map(c => ({ ...c }));  // local working copy
  const rowsEl = document.getElementById("cusRows");
  const star = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';
  const eye = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z"/><circle cx="12" cy="12" r="3"/></svg>';

  function render() {
    const rows = customers.filter(c =>
      !query || c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query));
    document.getElementById("cusCount").textContent = rows.length + " customers in your CRM";

    rowsEl.innerHTML = rows.map(c => {
      const [ab, ac] = avatarFor(c.name);
      return `
        <div class="trow cus-cols">
          <div class="cell-name">
            <div class="avatar" style="width:40px;height:40px;background:${ab};color:${ac};font-size:13px">${initials(c.name)}</div>
            <div style="min-width:0"><div class="name ellip">${c.name}</div><div style="font-size:11.5px;color:var(--muted);font-weight:500">${c.since}</div></div>
          </div>
          <div style="min-width:0"><div class="ellip" style="font-size:13px;font-weight:600;color:#334155">${c.email}</div><div style="font-size:12px;color:var(--muted);font-weight:500">${c.phone}</div></div>
          <span class="right num" style="font-size:13.5px;font-weight:800">${fmt(c.spent)}</span>
          <div class="center"><span class="badge ${LOYALTY_CLASS[c.loyalty]}">${star}${c.loyalty}</span></div>
          <div class="right"><button class="mini-btn view" title="View profile" data-view="${c.name}">${eye}</button></div>
        </div>`;
    }).join("") || `<div style="padding:44px;text-align:center;color:var(--muted);font-size:13px;font-weight:500">No customers match your search.</div>`;

    rowsEl.querySelectorAll("[data-view]").forEach(b =>
      b.addEventListener("click", () => openDrawer(customers.find(c => c.name === b.dataset.view))));
  }

  // ---- profile drawer ----
  function openDrawer(c) {
    const [ab, ac] = avatarFor(c.name);
    const av = document.getElementById("pAvatar");
    av.style.background = ab; av.style.color = ac; av.textContent = initials(c.name);
    document.getElementById("pName").textContent = c.name;
    document.getElementById("pSince").textContent = c.since;
    document.getElementById("pEmail").textContent = c.email;
    document.getElementById("pPhone").textContent = c.phone;
    document.getElementById("pLoyalty").innerHTML = `<span class="badge ${LOYALTY_CLASS[c.loyalty]}">${star}${c.loyalty}</span>`;
    document.getElementById("pSince2").textContent = c.since;
    document.getElementById("pSpent").textContent = fmt(c.spent);
    document.getElementById("pOrders").textContent = Math.max(1, Math.round(c.spent / 45));
    document.getElementById("drawer").classList.add("open");
    document.getElementById("drawerOverlay").classList.add("open");
  }
  function closeDrawer() {
    document.getElementById("drawer").classList.remove("open");
    document.getElementById("drawerOverlay").classList.remove("open");
  }

  // ---- add customer modal ----
  const modal = document.getElementById("customerModal");
  const form = document.getElementById("cmForm");
  const f = {
    name: document.getElementById("cmName"), email: document.getElementById("cmEmail"),
    phone: document.getElementById("cmPhone"), loyalty: document.getElementById("cmLoyalty"),
    spent: document.getElementById("cmSpent")
  };
  function openModal() {
    form.reset();
    modal.classList.add("open");
    setTimeout(() => f.name.focus(), 60);
  }
  function closeModal() { modal.classList.remove("open"); }

  form.addEventListener("submit", e => {
    e.preventDefault();
    customers.unshift({
      name: f.name.value.trim(),
      email: f.email.value.trim(),
      phone: f.phone.value.trim() || "—",
      since: "Since 2026",
      spent: parseFloat(f.spent.value) || 0,
      loyalty: f.loyalty.value
    });
    closeModal();
    render();
  });

  document.getElementById("addCustomer").addEventListener("click", openModal);
  document.getElementById("cmClose").addEventListener("click", closeModal);
  document.getElementById("cmCancel").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  document.getElementById("drawerCancel").addEventListener("click", closeDrawer);
  document.getElementById("drawerOverlay").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); closeDrawer(); } });
  document.addEventListener("search", e => { query = e.detail; render(); });

  render();
})();
