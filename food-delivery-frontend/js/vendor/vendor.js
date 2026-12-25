function nextStatusLabel(status) {
  return ({ pending: 'Vendor confirmation', confirmed: 'Preparation', preparing: 'Ready for pickup', ready: 'Rider pickup', picked_up: 'Delivery' })[status] || 'Next update';
}

function renderVendor(route, user) {
  const vendor = vendorForUser(user);
  if (!vendor) return `${pageTitle('VENDOR WORKSPACE', 'Your shop is not set up', 'Ask an administrator to connect a vendor profile to this account.')}`;
  const orders = state.orders.filter((order) => order.vendorId === vendor.id).sort(byNewest);
  if (route.page === 'home') {
    const awaiting = orders.filter((order) => ['pending', 'confirmed', 'preparing'].includes(order.status));
    const today = orders.filter((order) => new Date(order.createdAt).toDateString() === new Date().toDateString());
    return `${pageTitle('VENDOR OVERVIEW', `Good day, ${user.firstName}`, 'Here’s what’s happening in your kitchen today.')}<section class="vendor-status-banner">
      <div class="status-illustration">✦</div>
      <div>
      <span class="eyebrow">YOUR KITCHEN IS</span>
      <h2>${vendor.isOpen ? 'Open for orders' : 'Currently closed'}</h2>
      <p>${vendor.isOpen ? 'Students can find your menu and place an order.' : 'You will not appear in student browsing while closed.'}</p>
      </div>
      <button class="button ${vendor.isOpen ? 'button-light-outline' : 'button-primary'}" data-action="vendor-open">${vendor.isOpen ? 'Close kitchen' : 'Open kitchen'}</button>
      </section>
      <div class="stats-grid three">${statCard('Orders today', String(today.length), 'Orders placed today', '▤')}${statCard('Needs attention', String(awaiting.length), 'Pending and in-kitchen orders', '◷')}${statCard('Current balance', money(vendor.currentBalance), 'Available vendor balance', '↗')}</div>
      <div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">LATEST ACTIVITY</span>
      <h2>Recent orders</h2>
      </div>
      <a class="text-link" href="#vendor/orders">Manage orders →</a>
      </div>${orderTable(orders.slice(0, 5), { audience: 'vendor', compact: true })}<div class="quick-action-grid">
      <a class="quick-action" href="#vendor/menu">
      <span>▦</span>
      <b>Update your menu</b>
      <small>Keep dishes and availability current</small>
      <i>→</i>
      </a>
      <a class="quick-action" href="#vendor/earnings">
      <span>↗</span>
      <b>View earnings</b>
      <small>Review your recent performance</small>
      <i>→</i>
      </a>
      </div>`;
  }
  if (route.page === 'menu') {
    const items = state.menuItems.filter((item) => item.vendorId === vendor.id);
    return `${pageTitle('KITCHEN MANAGEMENT', 'Your menu', 'Update dishes, pricing, and availability for students.')}<div class="toolbar">
      <span class="result-count">${items.length} menu items</span>
      <button class="button button-primary" data-action="new-menu-item">＋ Add menu item</button>
      </div>${items.length ? `<div class="table-wrap">
      <table>
      <thead>
      <tr>
      <th>Dish</th>
      <th>Category</th>
      <th>Price</th>
      <th>Availability</th>
      <th>Prep time</th>
      <th>Actions</th>
      </tr>
      </thead>
      <tbody>${items.map((item) => `<tr>
      <td>
      <div class="table-item">
      <span class="table-food-icon">${item.isVegetarian ? '🥗' : '🍴'}</span>
      <span>
      <b>${esc(item.name)}</b>
      <small>${esc(item.description)}</small>
      </span>
      </div>
      </td>
      <td>${esc(item.category)}</td>
      <td class="table-amount">${money(item.discountPrice || item.price)}${item.discountPrice ? `<small>
      <del>${money(item.price)}</del>
      </small>` : ''}</td>
      <td>
      <button class="availability-toggle ${item.isAvailable ? 'toggle-on' : ''}" data-action="menu-availability" data-id="${item.id}">
      <i>
      </i>${item.isAvailable ? 'Available' : 'Hidden'}</button>
      </td>
      <td>${item.preparationTime || 15} min</td>
      <td>
      <div class="table-actions">
      <button class="text-button" data-action="edit-menu-item" data-id="${item.id}">Edit</button>
      <button class="text-button danger-text" data-action="delete-menu-item" data-id="${item.id}">Delete</button>
      </div>
      </td>
      </tr>`).join('')}</tbody>
      </table>
      </div>` : emptyState('No menu items yet', 'Add a dish to begin building your campus menu.', '<button class="button button-primary" data-action="new-menu-item">Add your first dish</button>')}`;
  }
  if (route.page === 'orders') {
    const filtered = orders.filter((order) => !searchTerm || `${order.orderNumber} ${order.status} ${userById(order.studentId)?.firstName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));
    const statusFilter = filterValues['vendor-order-status'] || 'all';
    const visible = filtered.filter((order) => statusFilter === 'all' || order.status === statusFilter);
    return `${pageTitle('ORDER MANAGEMENT', 'Kitchen orders', 'Confirm new orders and keep students updated.')}<div class="toolbar">
      <label class="search-box">
      <span>⌕</span>
      <input data-search placeholder="Search orders" value="${esc(searchTerm)}">
      </label>
      <label class="compact-select">
      <span>Status</span>
      <select id="vendor-order-status" data-rerender>
      <option value="all">All statuses</option>${['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'rejected', 'cancelled'].map((status) => `<option value="${status}" ${filterValues['vendor-order-status'] === status ? 'selected' : ''}>${esc(statusLabel(status))}</option>`).join('')}</select>
      </label>
      </div>
      <div id="vendor-orders-table">${vendorOrderTable(visible)}</div>
      <div class="notice-card">
      <span>ⓘ</span>
      <p>Orders move from <b>Pending → Confirmed → Preparing → Ready for pickup</b>. Once ready, riders can claim them or an administrator can assign a rider.</p>
      </div>`;
  }
  if (route.page === 'earnings') return renderVendorEarnings(vendor, orders);
  if (route.page === 'profile') return renderProfile(user);
  if (route.page === 'notifications') return renderNotifications(user);
  return '';
}

function renderVendorEarnings(vendor, orders) {
  const delivered = orders.filter((order) => order.status === 'delivered');
  const totalSales = delivered.reduce((sum, order) => sum + order.subtotal, 0);
  const commission = delivered.reduce((sum, order) => sum + order.commissionAmount, 0);
  const earnings = delivered.reduce((sum, order) => sum + order.vendorEarnings, 0);
  return `${pageTitle('YOUR BUSINESS', 'Earnings', 'A clear view of your delivered orders and vendor share.')}<div class="stats-grid four">${statCard('Delivered orders', String(delivered.length), 'All-time in this demo', '▤')}${statCard('Gross sales', money(totalSales), 'Before commission', '◉')}${statCard('Platform commission', money(commission), `${Math.round((vendor.commissionRate || 0.15) * 100)}% of item subtotal`, '↘')}${statCard('Your earnings', money(earnings), 'After platform commission', '↗')}</div>
    <div class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">DELIVERED ORDERS</span>
    <h2>Recent earnings activity</h2>
    </div>
    <span class="balance-chip">Current balance · ${money(vendor.currentBalance)}</span>
    </div>${delivered.length ? `<div class="table-wrap">
    <table>
    <thead>
    <tr>
    <th>Order</th>
    <th>Delivered</th>
    <th>Subtotal</th>
    <th>Commission</th>
    <th>Your earnings</th>
    </tr>
    </thead>
    <tbody>${delivered.map((order) => `<tr>
    <td class="table-primary">${esc(order.orderNumber)}</td>
    <td>${dateTime(order.createdAt)}</td>
    <td>${money(order.subtotal)}</td>
    <td>${money(order.commissionAmount)}</td>
    <td class="table-amount">${money(order.vendorEarnings)}</td>
    </tr>`).join('')}</tbody>
    </table>
    </div>` : emptyState('No delivered orders in the demo yet', 'Completed orders will be summarized here.')}</div>`;
}
