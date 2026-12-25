function adminDonutChart(counts) {
  const total = Math.max(1, counts.reduce((sum, entry) => sum + entry.count, 0));
  const realTotal = counts.reduce((sum, entry) => sum + entry.count, 0);
  const active = counts.filter((entry) => entry.count > 0);
  const palette = ['#030359', '#EC7F2D', 'rgba(3, 3, 89, .55)', 'rgba(236, 127, 45, .55)'];
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const slices = active.map((entry, idx) => {
    const fraction = entry.count / total;
    const dash = fraction * circumference;
    const color = palette[idx % palette.length];
    const segment = `
      <circle
        cx="70"
        cy="70"
        r="${radius}"
        fill="none"
        stroke="${color}"
        stroke-width="20"
        stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 70 70)"
      />`;
    offset += dash;
    return segment;
  }).join('');

  const legend = (active.length ? active : counts.slice(0, 3)).map((entry, idx) => {
    const pct = realTotal ? Math.round((entry.count / realTotal) * 100) : 0;
    const color = palette[idx % palette.length];
    return `
      <div class="donut-legend-row">
        <i style="background:${color}"></i>
        <span>${esc(statusLabel(entry.status))}</span>
        <b>${entry.count} (${pct}%)</b>
      </div>`;
  }).join('');

  return `
    <div class="donut-wrap">
      <svg class="donut-svg" viewBox="0 0 140 140" role="img" aria-label="Orders by status donut chart">
        <circle cx="70" cy="70" r="${radius}" fill="none" stroke="rgba(3, 3, 89, .08)" stroke-width="20" />
        ${slices}
        <text x="70" y="66" text-anchor="middle" class="donut-total">${realTotal}</text>
        <text x="70" y="83" text-anchor="middle" class="donut-label">orders</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    </div>`;
}

function adminVendorChart() {
  const rows = state.vendors.map((vendor) => {
    const orders = state.orders.filter((order) => order.vendorId === vendor.id);
    const sales = orders
      .filter((order) => order.status === 'delivered')
      .reduce((sum, order) => sum + order.subtotal, 0);
    return {
      name: vendor.businessName.split(' ')[0],
      fullName: vendor.businessName,
      count: orders.length,
      sales
    };
  });
  const max = Math.max(1, ...rows.map((row) => row.count));
  const bars = rows.map((row, idx) => {
    const height = Math.max(10, Math.round((row.count / max) * 100));
    const fill = idx % 2 === 0 ? '#030359' : '#EC7F2D';
    return `
      <div class="vbar-col" title="${esc(row.fullName)}: ${row.count} orders · ${money(row.sales)}">
        <span class="vbar-val">${row.count}</span>
        <div class="vbar-track">
          <div class="vbar-fill" style="height:${height}%; background:${fill}"></div>
        </div>
        <span class="vbar-label">${esc(row.name)}</span>
      </div>`;
  }).join('');

  return `
    <div class="vbar-chart" role="img" aria-label="Orders per vendor bar chart">
      ${bars || '<p class="muted">No vendors yet.</p>'}
    </div>`;
}

function adminFlowDiagram() {
  const stages = [
    ['pending', 'Pending'],
    ['confirmed', 'Confirmed'],
    ['preparing', 'Preparing'],
    ['ready', 'Ready'],
    ['picked_up', 'Picked up'],
    ['delivered', 'Delivered']
  ];
  const nodes = stages.map(([key, label], idx) => {
    const count = state.orders.filter((order) => order.status === key).length;
    const isHighlight = count > 0;
    const arrow = idx < stages.length - 1 ? '<span class="flow-arrow">→</span>' : '';
    return `
      <div class="flow-step ${isHighlight ? 'is-active' : ''}">
        <span class="flow-count">${count}</span>
        <b>${esc(label)}</b>
      </div>
      ${arrow}`;
  }).join('');

  return `
    <div class="flow-diagram" role="img" aria-label="Order lifecycle flow diagram">
      ${nodes}
    </div>`;
}
