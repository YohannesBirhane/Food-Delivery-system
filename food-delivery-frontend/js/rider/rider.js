function renderRider(route, user) {
  const rider = riderForUser(user);
  if (!rider) return `${pageTitle('RIDER WORKSPACE', 'Your rider profile is not set up', 'Ask an administrator to connect a rider profile to this account.')}`;
  const assigned = state.orders.filter((order) => order.riderId === rider.id && !['delivered', 'cancelled', 'rejected'].includes(order.status)).sort(byNewest);
  const available = state.orders.filter((order) => order.status === 'ready' && !order.riderId).sort(byNewest);
  const completed = state.orders.filter((order) => order.riderId === rider.id && order.status === 'delivered').sort(byNewest);
  if (route.page === 'home') {
    return `${pageTitle('RIDER OVERVIEW', `Hello, ${user.firstName}`, 'Ready when you are. Check the board for a delivery nearby.')}<section class="rider-availability ${rider.isAvailable ? 'availability-on' : 'availability-off'}">
      <div class="availability-orb">${rider.isAvailable ? '✓' : 'Ⅱ'}</div>
      <div>
      <span class="eyebrow">YOUR STATUS</span>
      <h2>${rider.isAvailable ? 'You’re available for deliveries' : 'You’re currently offline'}</h2>
      <p>${rider.isAvailable ? 'You can claim an order from the delivery board.' : 'Turn availability on when you’re ready to ride.'}</p>
      </div>
      <button class="button ${rider.isAvailable ? 'button-secondary' : 'button-primary'}" data-action="rider-availability">${rider.isAvailable ? 'Go offline' : 'Go online'}</button>
      </section>
      <div class="stats-grid three">${statCard('Active delivery', String(assigned.length), assigned.length ? 'Order assigned to you' : 'No active order', '▤')}${statCard('Completed deliveries', String(rider.totalDeliveries), 'Your campus delivery count', '✓')}${statCard('Current balance', money(rider.currentBalance), `Rating ★ ${Number(rider.rating).toFixed(1)}`, '↗')}</div>
      <div class="delivery-board-preview">
      <div>
      <span class="eyebrow">READY NEAR YOU</span>
      <h2>Available orders</h2>
      <p>Ready orders can be claimed while you’re online.</p>
      </div>
      <a class="button button-secondary" href="#rider/orders">Open delivery board →</a>
      </div>${available.length ? renderRiderOrderCards(available.slice(0, 3), rider, false) : emptyState('No ready orders right now', 'Check back when a vendor marks an order ready.')}${assigned.length ? `<div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">YOUR CURRENT RUN</span>
      <h2>Active delivery</h2>
      </div>
      <a class="text-link" href="#rider/orders">View board →</a>
      </div>${renderRiderOrderCards(assigned, rider, true)}` : ''}`;
  }
  if (route.page === 'orders') {
    const visibleAvailable = rider.isAvailable ? available : [];
    return `${pageTitle('DELIVERY BOARD', 'Orders & deliveries', 'Claim ready orders and update the status of your assigned deliveries.')}<div class="notice-card">
      <span>ⓘ</span>
      <p>Available orders are shown only while you are online. When delivered, your availability returns automatically.</p>
      </div>
      <section class="section-block">
      <div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">READY FOR PICKUP</span>
      <h2>Available orders <span class="count-badge">${visibleAvailable.length}</span>
      </h2>
      </div>
      <button class="availability-toggle ${rider.isAvailable ? 'toggle-on' : ''}" data-action="rider-availability">
      <i>
      </i>${rider.isAvailable ? 'Online' : 'Offline'}</button>
      </div>${visibleAvailable.length ? renderRiderOrderCards(visibleAvailable, rider, false) : emptyState(rider.isAvailable ? 'No ready orders right now' : 'You’re offline', rider.isAvailable ? 'New ready orders will appear here.' : 'Go online to browse available orders.', !rider.isAvailable ? '<button class="button button-primary" data-action="rider-availability">Go online</button>' : '')}</section>
      <section class="section-block">
      <div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">ALREADY ASSIGNED</span>
      <h2>Your active deliveries <span class="count-badge">${assigned.length}</span>
      </h2>
      </div>
      </div>${assigned.length ? renderRiderOrderCards(assigned, rider, true) : emptyState('Nothing assigned to you', 'Claim a ready order to start your next delivery.')}</section>
      <section class="section-block">
      <div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">COMPLETED</span>
      <h2>Recent deliveries</h2>
      </div>
      <a class="text-link" href="#rider/earnings">View earnings →</a>
      </div>${completed.length ? orderTable(completed.slice(0, 5), { audience: 'rider', compact: true }) : emptyState('No completed deliveries yet', 'Your completed deliveries will be listed here.')}</section>`;
  }
  if (route.page === 'earnings') return renderRiderEarnings(rider, completed);
  if (route.page === 'profile') return renderProfile(user);
  if (route.page === 'notifications') return renderNotifications(user);
  return '';
}

function renderRiderOrderCards(orders, rider, isAssigned) {
  return `<div class="rider-order-grid">${orders.map((order) => {
    const vendor = vendorById(order.vendorId);
    const customer = userById(order.studentId);
    const action = isAssigned
      ? order.status === 'ready' ? `<button class="button button-primary button-full" data-action="pickup-order" data-id="${order.id}">Confirm pickup →</button>` : order.status === 'picked_up' ? `<button class="button button-primary button-full" data-action="deliver-order" data-id="${order.id}">Mark delivered ✓</button>` : ''
      : `<button class="button button-primary button-full" data-action="claim-order" data-id="${order.id}">Claim delivery →</button>`;
    return `<article class="rider-order-card">
      <div class="rider-order-top">
      <span class="order-number">${esc(order.orderNumber)}</span>${statusPill(order.status)}</div>
      <h3>${esc(vendor?.businessName || 'Campus vendor')}</h3>
      <div class="delivery-route">
      <div>
      <i class="route-dot route-pickup">
      </i>
      <span>
      <small>PICK UP FROM</small>
      <b>${esc(vendor?.businessAddress || 'Campus vendor')}</b>
      </span>
      </div>
      <div>
      <i class="route-dot route-drop">
      </i>
      <span>
      <small>DELIVER TO</small>
      <b>${esc(order.deliveryAddress)}</b>
      </span>
      </div>
      </div>
      <div class="rider-order-details">
      <span>Student · ${esc(customer ? `${customer.firstName} ${customer.lastName}` : 'Campus student')}</span>
      <span>☎ ${esc(order.customerPhone)}</span>
      </div>
      <div class="rider-order-bottom">
      <span>◷ Placed ${dateTime(order.createdAt)}</span>
      <strong>${money(order.totalAmount)}</strong>
      </div>${action}</article>`;
  }).join('')}</div>`;
}

function renderRiderEarnings(rider, completed) {
  const total = completed.reduce((sum, order) => sum + order.riderEarnings, 0);
  const daily = new Map();
  completed.forEach((order) => {
    const day = new Date(order.createdAt).toLocaleDateString();
    daily.set(day, (daily.get(day) || 0) + order.riderEarnings);
  });
  return `${pageTitle('YOUR RIDES', 'Earnings & history', 'See delivery earnings and your completed campus runs.')}<div class="stats-grid three">${statCard('Total deliveries', String(rider.totalDeliveries), `Rating ★ ${Number(rider.rating).toFixed(1)}`, '✓')}${statCard('Earnings in demo', money(total), `${completed.length} completed orders`, '↗')}${statCard('Current balance', money(rider.currentBalance), 'Rider share of delivery fees', '◉')}</div>
    <div class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">DELIVERY HISTORY</span>
    <h2>Completed runs</h2>
    </div>
    </div>${completed.length ? `<div class="table-wrap">
    <table>
    <thead>
    <tr>
    <th>Order</th>
    <th>Delivered</th>
    <th>Vendor</th>
    <th>Customer</th>
    <th>Delivery earnings</th>
    </tr>
    </thead>
    <tbody>${completed.map((order) => `<tr>
    <td class="table-primary">${esc(order.orderNumber)}</td>
    <td>${dateTime(order.deliveredAt || order.createdAt)}</td>
    <td>${esc(vendorById(order.vendorId)?.businessName || 'Campus vendor')}</td>
    <td>${esc(userById(order.studentId)?.firstName || 'Student')}</td>
    <td class="table-amount">${money(order.riderEarnings)}</td>
    </tr>`).join('')}</tbody>
    </table>
    </div>` : emptyState('No delivery history yet', 'Completed deliveries and daily totals will appear here.')}</div>
    <div class="panel daily-breakdown">
    <span class="eyebrow">BY DELIVERY DAY</span>
    <h2>Daily earnings</h2>${daily.size ? [...daily.entries()].map(([day, value]) => `<div class="summary-line">
    <span>${esc(day)}</span>
    <b>${money(value)}</b>
    </div>`).join('') : '<p class="muted">Your daily totals will appear after your first delivery.</p>'}</div>`;
}
