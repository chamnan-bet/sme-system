/* Dashboard page — renders the Top Selling Products feed. */
(function () {
  const el = document.getElementById("topSelling");
  el.innerHTML = TOP_SELLING.map((t, i) => {
    const p = productById(t.id);
    return `
      <div class="feed-row">
        <div class="rank">${i + 1}</div>
        <div class="thumb" style="background:${p.swatch}">${p.emoji}</div>
        <div style="min-width:0;flex:1">
          <div class="name ellip" style="font-size:13px">${p.name}</div>
          <div style="font-size:11.5px;color:var(--muted);font-weight:500">${t.units} sold</div>
        </div>
        <div style="font-size:13px;font-weight:800" class="num">${fmt(t.units * p.price)}</div>
      </div>`;
  }).join("");
})();
