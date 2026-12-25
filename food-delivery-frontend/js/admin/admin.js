function renderAdmin(route, user) {
  if (route.page === 'home') return renderAdminHome();
  if (route.page === 'users') return renderAdminUsers();
  if (route.page === 'vendors') return renderAdminVendors();
  if (route.page === 'riders') return renderAdminRiders();
  if (route.page === 'orders') return renderAdminOrders();
  if (route.page === 'reports') return renderAdminReports();
  if (route.page === 'profile') return renderProfile(user);
  if (route.page === 'notifications') return renderNotifications(user);
  return '';
}

function renderAdminHome() {
  const delivered = state.orders.filter((order) => order.status === 'delivered');
  const active = state.orders.filter((order) => !['delivered', 'cancelled', 'rejected'].includes(order.status));
  const revenue = delivered.reduce((sum, order) => sum + order.subtotal, 0);
  const latest = state.orders.slice().sort(byNewest).slice(0, 6);
  const counts = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled', 'rejected']
    .map((status) => ({ status, count: state.orders.filter((order) => order.status === status).length }));
  const maxCount = Math.max(1, ...counts.map((entry) => entry.count));
  return `${pageTitle('PLATFORM OVERVIEW', 'Operations dashboard', 'A quick pulse on your campus marketplace.')}<div class="stats-grid four">${statCard('Total users', String(state.users.length), `${state.users.filter((item) => item.isActive).length} active accounts`, '♙')}${statCard('Vendors', String(state.vendors.length), `${state.vendors.filter((item) => item.isOpen).length} open now`, '▦')}${statCard('Riders', String(state.riders.length), `${state.riders.filter((item) => item.isAvailable).length} available`, '♧')}${statCard('Orders in progress', String(active.length), 'Across all campus vendors', '▤')}</div>
    <div class="admin-overview-grid">
    <section class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">ORDER FLOW</span>
    <h2>Orders by status</h2>
    </div>
    <a class="text-link" href="#admin/orders">All orders →</a>
    </div>
    <div class="bar-chart">${counts.filter((entry) => entry.count || ['pending', 'ready', 'delivered'].includes(entry.status)).map((entry) => `<div class="bar-row">
    <span>${esc(statusLabel(entry.status))}</span>
    <div class="bar-track">
    <i style="width:${Math.max(3, entry.count / maxCount * 100)}%">
    </i>
    </div>
    <b>${entry.count}</b>
    </div>`).join('')}</div>
    </section>
    <section class="panel revenue-highlight">
    <span class="eyebrow">DELIVERED ORDER SALES</span>
    <div class="revenue-value">${money(revenue)}</div>
    <p>Delivered orders · platform fee total ${money(delivered.reduce((sum, order) => sum + order.commissionAmount, 0))}</p>
    <a class="button button-light" href="#admin/reports">Open reports →</a>
    <div class="revenue-decoration">↗</div>
    </section>
    </div>
    <div class="section-heading compact-heading">
    <div>
    <span class="eyebrow">LATEST ACTIVITY</span>
    <h2>Recent orders</h2>
    </div>
    <a class="text-link" href="#admin/orders">Manage all orders →</a>
    </div>${orderTable(latest, { audience: 'admin', compact: true })}<div class="quick-action-grid">
    <a class="quick-action" href="#admin/users">
    <span>♙</span>
    <b>Manage accounts</b>
    <small>Review active user accounts</small>
    <i>→</i>
    </a>
    <a class="quick-action" href="#admin/vendors">
    <span>▦</span>
    <b>Manage vendors</b>
    <small>Create and review vendor profiles</small>
    <i>→</i>
    </a>
    <a class="quick-action" href="#admin/riders">
    <span>♧</span>
    <b>Manage riders</b>
    <small>Review availability and deliveries</small>
    <i>→</i>
    </a>
    </div>`;
}

function renderAdminUsers() {
  const users = state.users.filter((user) => {
    const match = `${user.firstName} ${user.lastName} ${user.phone} ${user.email} ${user.role}`.toLowerCase().includes(searchTerm.toLowerCase());
    const role = filterValues['user-role-filter'] || 'all';
    const active = filterValues['user-active-filter'] || 'all';
    return match && (role === 'all' || user.role === role) && (active === 'all' || String(user.isActive) === active);
  });
  return `${pageTitle('PLATFORM ACCESS', 'User accounts', 'Browse accounts across every role and manage access.')}<div class="toolbar">
    <label class="search-box">
    <span>⌕</span>
    <input data-search placeholder="Search name, phone, email or role" value="${esc(searchTerm)}">
    </label>
    <label class="compact-select">
    <span>Role</span>
    <select id="user-role-filter" data-rerender>
    <option value="all">All roles</option>${['student', 'vendor', 'rider', 'admin'].map((role) => `<option value="${role}" ${role === roleFilterValue() ? 'selected' : ''}>${esc(role)}</option>`).join('')}</select>
    </label>
    <label class="compact-select">
    <span>Access</span>
    <select id="user-active-filter" data-rerender>
    <option value="all">All accounts</option>
    <option value="true" ${filterValues['user-active-filter'] === 'true' ? 'selected' : ''}>Active</option>
    <option value="false" ${filterValues['user-active-filter'] === 'false' ? 'selected' : ''}>Deactivated</option>
    </select>
    </label>
    </div>
    <div class="table-wrap">
    <table>
    <thead>
    <tr>
    <th>Account</th>
    <th>Phone</th>
    <th>Role</th>
    <th>Created / ID</th>
    <th>Access</th>
    <th>Action</th>
    </tr>
    </thead>
    <tbody>${users.map((item) => `<tr>
    <td>
    <div class="table-person">${avatar(item)}<span>
    <b>${esc(item.firstName)} ${esc(item.lastName)}</b>
    <small>${esc(item.email)}</small>
    </span>
    </div>
    </td>
    <td>${esc(item.phone)}</td>
    <td>
    <span class="role-tag role-${esc(item.role)}">${esc(item.role)}</span>
    </td>
    <td>${esc(item.studentId || `#${item.id}`)}</td>
    <td>${item.isActive ? '<span class="access-label access-active">Active</span>' : '<span class="access-label access-inactive">Deactivated</span>'}</td>
    <td>${item.id === 1 ? '<span class="muted">Protected</span>' : `<button class="text-button ${item.isActive ? 'danger-text' : ''}" data-action="toggle-user" data-id="${item.id}">${item.isActive ? 'Deactivate' : 'Reactivate'}</button>`}</td>
    </tr>`).join('')}</tbody>
    </table>
    </div>
    <p class="fine-print">Deactivated users cannot sign in to their local demo account.</p>`;
}

function renderAdminVendors() {
  const vendors = state.vendors.filter((vendor) => `${vendor.businessName} ${vendor.businessAddress}`.toLowerCase().includes(searchTerm.toLowerCase()));
  return `${pageTitle('MARKETPLACE', 'Campus vendors', 'Create vendor access and keep an eye on marketplace performance.')}<div class="toolbar">
    <label class="search-box">
    <span>⌕</span>
    <input data-search placeholder="Search vendor or address" value="${esc(searchTerm)}">
    </label>
    <button class="button button-primary" data-action="new-vendor">＋ Create vendor</button>
    </div>
    <div class="vendor-admin-grid">${vendors.map((vendor) => {
    const account = userById(vendor.userId);
    return `<article class="vendor-admin-card">
      <div class="vendor-admin-top">
      <div class="vendor-admin-logo">${vendorImage(vendor)}</div>
      <div>
      <h3>${esc(vendor.businessName)}</h3>
      <span>${esc(account ? `${account.firstName} ${account.lastName}` : 'Marketplace listing')}</span>
      </div>${vendor.isOpen ? '<span class="access-label access-active">Open</span>' : '<span class="access-label access-inactive">Closed</span>'}</div>
      <p>${esc(vendor.description)}</p>
      <div class="vendor-admin-metrics">
      <span>
      <b>${vendor.totalOrders}</b>
      <small>Orders</small>
      </span>
      <span>
      <b>${money(vendor.totalRevenue)}</b>
      <small>Gross sales</small>
      </span>
      <span>
      <b>★ ${Number(vendor.rating).toFixed(1)}</b>
      <small>${vendor.reviewCount} ratings</small>
      </span>
      </div>
      <div class="vendor-admin-bottom">
      <span>⌖ ${esc(vendor.businessAddress)}</span>${account ? `<a href="#admin/users" class="text-link">Account #${account.id}</a>` : '<span class="muted">No login account</span>'}</div>
      </article>`;
  }).join('')}</div>`;
}

function renderAdminRiders() {
  const riders = state.riders.filter((rider) => {
    const account = userById(rider.userId);
    const availability = filterValues['rider-availability-filter'] || 'all';
    return `${account?.firstName || ''} ${account?.lastName || ''} ${rider.vehicleNumber}`.toLowerCase().includes(searchTerm.toLowerCase()) && (availability === 'all' || String(rider.isAvailable) === availability);
  });
  return `${pageTitle('DELIVERY NETWORK', 'Campus riders', 'Create rider accounts and review delivery capacity.')}<div class="toolbar">
    <label class="search-box">
    <span>⌕</span>
    <input data-search placeholder="Search rider or vehicle" value="${esc(searchTerm)}">
    </label>
    <label class="compact-select">
    <span>Availability</span>
    <select id="rider-availability-filter" data-rerender>
    <option value="all">Everyone</option>
    <option value="true" ${filterValues['rider-availability-filter'] === 'true' ? 'selected' : ''}>Available</option>
    <option value="false" ${filterValues['rider-availability-filter'] === 'false' ? 'selected' : ''}>On delivery / offline</option>
    </select>
    </label>
    <button class="button button-primary" data-action="new-rider">＋ Create rider</button>
    </div>
    <div class="table-wrap">
    <table>
    <thead>
    <tr>
    <th>Rider</th>
    <th>Vehicle</th>
    <th>Status</th>
    <th>Deliveries</th>
    <th>Rating</th>
    <th>Earnings</th>
    </tr>
    </thead>
    <tbody>${riders.map((rider) => {
    const account = userById(rider.userId);
    return `<tr>
      <td>
      <div class="table-person">${avatar(account)}<span>
      <b>${esc(account ? `${account.firstName} ${account.lastName}` : 'Unassigned rider')}</b>
      <small>${esc(account?.phone || 'No account')}</small>
      </span>
      </div>
      </td>
      <td>${esc(rider.vehicleType)} · ${esc(rider.vehicleNumber)}</td>
      <td>${rider.isAvailable ? '<span class="access-label access-active">Available</span>' : '<span class="access-label access-inactive">On delivery / offline</span>'}</td>
      <td>${rider.totalDeliveries}</td>
      <td>★ ${Number(rider.rating).toFixed(1)} <small>(${rider.reviewCount})</small>
      </td>
      <td class="table-amount">${money(rider.totalEarnings)}</td>
      </tr>`;
  }).join('')}</tbody></table></div>`;
}

function renderAdminOrders() {
  const orders = state.orders.filter((order) => {
    const statusFilter = filterValues['admin-order-status'] || 'all';
    const vendorFilter = filterValues['admin-order-vendor'] || 'all';
    const matchesSearch = `${order.orderNumber} ${userById(order.studentId)?.firstName || ''} ${vendorById(order.vendorId)?.businessName || ''}`.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch && (statusFilter === 'all' || order.status === statusFilter) && (vendorFilter === 'all' || String(order.vendorId) === vendorFilter);
  }).sort(byNewest);
  return `${pageTitle('ORDER OPERATIONS', 'All orders', 'Review campus-wide orders and assign ready deliveries.')}<div class="toolbar">
    <label class="search-box">
    <span>⌕</span>
    <input data-search placeholder="Search order, student or vendor" value="${esc(searchTerm)}">
    </label>
    <label class="compact-select">
    <span>Status</span>
    <select id="admin-order-status" data-rerender>
    <option value="all">All statuses</option>${['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled', 'rejected'].map((status) => `<option value="${status}" ${filterValues['admin-order-status'] === status ? 'selected' : ''}>${esc(statusLabel(status))}</option>`).join('')}</select>
    </label>
    <label class="compact-select">
    <span>Vendor</span>
    <select id="admin-order-vendor" data-rerender>
    <option value="all">All vendors</option>${state.vendors.map((vendor) => `<option value="${vendor.id}" ${String(vendor.id) === filterValues['admin-order-vendor'] ? 'selected' : ''}>${esc(vendor.businessName)}</option>`).join('')}</select>
    </label>
    </div>${orders.length ? `<div class="table-wrap">
    <table>
    <thead>
    <tr>
    <th>Order</th>
    <th>Student</th>
    <th>Vendor</th>
    <th>Created</th>
    <th>Status</th>
    <th>Rider</th>
    <th>Total</th>
    <th>Actions</th>
    </tr>
    </thead>
    <tbody>${orders.map((order) => {
    const student = userById(order.studentId);
    const rider = riderById(order.riderId);
    const riderUser = rider ? userById(rider.userId) : null;
    return `<tr>
      <td>
      <button class="table-primary text-button" data-action="order-detail" data-id="${order.id}">${esc(order.orderNumber)}</button>
      </td>
      <td>${esc(student ? `${student.firstName} ${student.lastName}` : 'Student')}</td>
      <td>${esc(vendorById(order.vendorId)?.businessName || 'Vendor')}</td>
      <td>${dateTime(order.createdAt)}</td>
      <td>${statusPill(order.status)}</td>
      <td>${esc(riderUser ? `${riderUser.firstName} ${riderUser.lastName}` : 'Unassigned')}</td>
      <td class="table-amount">${money(order.totalAmount)}</td>
      <td>${order.status === 'ready' && !order.riderId ? `<button class="text-button" data-action="assign-rider" data-id="${order.id}">Assign rider</button>` : `<button class="text-button" data-action="order-detail" data-id="${order.id}">Details</button>`}</td>
      </tr>`;
  }).join('')}</tbody></table></div>` : emptyState('No orders match your filters', 'Try adjusting the search or status.')}`;
}

function renderAdminReports() {
  const period = filterValues['report-period'] || 'monthly';
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (period === 'weekly') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  if (period === 'monthly') start.setDate(1);
  if (period === 'yearly') start.setMonth(0, 1);
  const reportOrders = state.orders.filter((order) => new Date(order.createdAt) >= start);
  const delivered = reportOrders.filter((order) => order.status === 'delivered');
  const revenue = delivered.reduce((sum, order) => sum + order.subtotal, 0);
  const commission = delivered.reduce((sum, order) => sum + order.commissionAmount, 0);
  const daily = new Map();
  delivered.forEach((order) => {
    const day = new Date(order.createdAt).toLocaleDateString();
    daily.set(day, (daily.get(day) || 0) + order.subtotal);
  });
  const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled', 'rejected'];
  const statusCounts = statuses.map((status) => `<div class="status-count-row">
    <span>${statusPill(status)}</span>
    <b>${reportOrders.filter((order) => order.status === status).length}</b>
    </div>`).join('');
  return `${pageTitle('BUSINESS INTELLIGENCE', 'Reports', 'Operational snapshots for orders, vendors, riders, and users.')}<div class="toolbar">
    <label class="compact-select">
    <span>Summary period</span>
    <select id="report-period" data-rerender>
    <option value="daily" ${period === 'daily' ? 'selected' : ''}>Today</option>
    <option value="weekly" ${period === 'weekly' ? 'selected' : ''}>This week</option>
    <option value="monthly" ${period === 'monthly' ? 'selected' : ''}>This month</option>
    <option value="yearly" ${period === 'yearly' ? 'selected' : ''}>This year</option>
    </select>
    </label>
    <span class="fine-print">Local demo report · current browser data</span>
    </div>
    <div class="stats-grid three">${statCard('Delivered orders', String(delivered.length), 'Completed in this prototype', '✓')}${statCard('Gross sales', money(revenue), 'Delivered item subtotal', '◉')}${statCard('Platform commission', money(commission), 'Commission on delivered orders', '↗')}</div>
    <div class="admin-overview-grid">
    <section class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">ORDER STATUS</span>
    <h2>${esc(period[0].toUpperCase() + period.slice(1))} summary</h2>
    </div>
    </div>
    <div class="status-count-list">${statusCounts}</div>
    </section>
    <section class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">VENDOR PERFORMANCE</span>
    <h2>Marketplace leaders</h2>
    </div>
    </div>${state.vendors.slice().sort((a, b) => b.totalOrders - a.totalOrders).map((vendor) => `<div class="performance-row">
    <div class="vendor-small-logo">${vendorImage(vendor)}</div>
    <div>
    <b>${esc(vendor.businessName)}</b>
    <small>${vendor.totalOrders} lifetime orders · ★ ${Number(vendor.rating).toFixed(1)}</small>
    </div>
    <strong>${money(vendor.totalRevenue)}</strong>
    </div>`).join('')}</section>
    </div>
    <div class="admin-overview-grid">
    <section class="panel">
    <span class="eyebrow">RIDER PERFORMANCE</span>
    <h2>Delivery network</h2>${state.riders.map((rider) => `<div class="performance-row">${avatar(userById(rider.userId))}<div>
    <b>${esc(userById(rider.userId)?.firstName || 'Rider')} ${esc(userById(rider.userId)?.lastName || '')}</b>
    <small>${rider.totalDeliveries} deliveries · ★ ${Number(rider.rating).toFixed(1)}</small>
    </div>
    <strong>${money(rider.totalEarnings)}</strong>
    </div>`).join('')}</section>
    <section class="panel">
    <span class="eyebrow">DAILY REVENUE</span>
    <h2>Delivered sales by day</h2>${daily.size ? [...daily.entries()].map(([day, value]) => `<div class="summary-line">
    <span>${esc(day)}</span>
    <b>${money(value)}</b>
    </div>`).join('') : '<p class="muted">Delivered order revenue will appear here.</p>'}</section>
    </div>`;
}

function renderProfile(user) {
  const vendor = vendorForUser(user);
  const rider = riderForUser(user);
  const addresses = state.addresses.filter((address) => address.userId === user.id);
  const vendorForm = user.role === 'vendor' ? `<div class="panel">
    <span class="eyebrow">BUSINESS DETAILS</span>
    <h2>Vendor profile</h2>
    <form data-form="vendor-profile" class="form-stack profile-form">
    <label>Business name<input name="businessName" required value="${esc(vendor?.businessName || '')}">
    </label>
    <label>Business address<input name="businessAddress" required value="${esc(vendor?.businessAddress || '')}">
    </label>
    <div class="form-row">
    <label>Business phone<input name="businessPhone" value="${esc(vendor?.phone || '')}">
    </label>
    <label>Delivery radius (km)<input name="deliveryRadius" type="number" min="1" step="0.5" value="${vendor?.deliveryRadius || 5}">
    </label>
    </div>
    <div class="form-row">
    <label>Minimum order (ETB)<input name="minimumOrder" type="number" min="0" step="1" value="${vendor?.minimumOrder || 0}">
    </label>
    <label>Average prep time (min)<input name="averagePrepTime" type="number" min="1" value="${vendor?.averagePrepTime || 15}">
    </label>
    </div>
    <label>Description<textarea name="description" rows="3">${esc(vendor?.description || '')}</textarea>
    </label>
    <label>Logo image<input name="logoFile" type="file" accept="image/*">
    <small>Stored locally in this browser for the prototype.</small>
    </label>
    <button class="button button-primary" type="submit">Save business profile</button>
    </form>
    </div>` : '';
  const riderForm = user.role === 'rider' ? `<div class="panel">
    <span class="eyebrow">RIDER DETAILS</span>
    <h2>Delivery profile</h2>
    <form data-form="rider-profile" class="form-stack profile-form">
    <div class="form-row">
    <label>Vehicle number<input name="vehicleNumber" value="${esc(rider?.vehicleNumber || '')}">
    </label>
    <label>Vehicle type<input name="vehicleType" value="${esc(rider?.vehicleType || '')}">
    </label>
    </div>
    <div class="form-row">
    <label>Current latitude<input name="latitude" type="number" step="any" value="${rider?.currentLatitude || ''}" placeholder="Enter coordinates manually">
    </label>
    <label>Current longitude<input name="longitude" type="number" step="any" value="${rider?.currentLongitude || ''}" placeholder="Enter coordinates manually">
    </label>
    </div>
    <small>Location services are not used; coordinates remain in local demo data.</small>
    <button class="button button-primary" type="submit">Save rider profile</button>
    </form>
    </div>` : '';
  const addressPanel = user.role === 'student' ? `<div class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">DELIVERY DESTINATIONS</span>
    <h2>Saved addresses</h2>
    </div>
    <button class="button button-secondary button-small" data-action="new-address">＋ Add address</button>
    </div>${addresses.length ? addresses.map((address) => `<div class="address-row">
    <div class="address-pin">⌖</div>
    <div>
    <strong>${esc(address.addressLine1)}</strong>
    <small>${esc(address.addressLine2 || '')} ${address.isDefault ? ' · Default address' : ''}</small>
    <span>${esc(address.addressType || 'campus')}</span>
    </div>
    <button class="icon-button" data-action="delete-address" data-id="${address.id}" aria-label="Delete address">×</button>
    </div>`).join('') : '<p class="muted">Add an address to make checkout quicker.</p>'}</div>` : '';
  return `${pageTitle('ACCOUNT', 'Profile & settings', 'Manage your account details and campus preferences.')}<div class="profile-layout">
    <section class="profile-main">
    <div class="panel">
    <div class="profile-intro">${avatar(user, 'avatar-large')}<div>
    <span class="eyebrow">${esc(user.role)} ACCOUNT</span>
    <h2>${esc(user.firstName)} ${esc(user.lastName)}</h2>
    <p>${esc(user.email)}</p>
    </div>
    <label class="button button-secondary button-small upload-label">Change photo<input type="file" accept="image/*" data-upload-avatar hidden>
    </label>
    </div>
    <form data-form="profile" class="form-stack profile-form">
    <div class="form-row">
    <label>First name<input name="firstName" required value="${esc(user.firstName)}">
    </label>
    <label>Last name<input name="lastName" required value="${esc(user.lastName)}">
    </label>
    </div>
    <div class="form-row">
    <label>Phone number<input name="phone" required value="${esc(user.phone)}">
    </label>
    <label>Email address<input value="${esc(user.email)}" disabled>
    <small>Email is fixed for this demo account.</small>
    </label>
    </div>${user.role === 'student' ? `<label>Student ID<input value="${esc(user.studentId || '')}" disabled>
    </label>` : ''}<button class="button button-primary" type="submit">Save profile</button>
    </form>
    </div>${vendorForm}${riderForm}${addressPanel}<div class="panel">
    <span class="eyebrow">ACCOUNT SECURITY</span>
    <h2>Change password</h2>
    <form data-form="change-password" class="form-stack profile-form">
    <label>Current password<input name="oldPassword" type="password" required>
    </label>
    <label>New password<input name="newPassword" type="password" minlength="6" required>
    <small>Use at least 6 characters.</small>
    </label>
    <button class="button button-secondary" type="submit">Update password</button>
    </form>
    </div>
    </section>
    <aside class="profile-aside">
    <div class="profile-summary-card">
    <span class="eyebrow eyebrow-light">YOUR CAMPUSBITE ACCOUNT</span>
    <h2>${esc(user.role[0].toUpperCase() + user.role.slice(1))} workspace</h2>
    <p>Your prototype data is saved in this browser on this device. There is no server account.</p>
    <div class="account-detail">
    <span>Account ID</span>
    <b>#${user.id}</b>
    </div>
    <div class="account-detail">
    <span>Access</span>
    <b>${user.isActive ? 'Active' : 'Deactivated'}</b>
    </div>
    </div>
    <div class="notice-card">
    <span>ⓘ</span>
    <p>This is a local demo. Passwords and sample data are stored in your browser and are not suitable for real accounts.</p>
    </div>
    </aside>
    </div>`;
}

function renderNotifications(user) {
  const list = state.notifications.filter((item) => item.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `${pageTitle('UPDATES', 'Notifications', 'Order and account updates for your workspace.')}<div class="toolbar">
    <span class="result-count">${unreadCount(user.id)} unread</span>${unreadCount(user.id) ? '<button class="button button-secondary button-small" data-action="mark-all-read">Mark all as read</button>' : ''}</div>
    <div class="notification-list">${list.length ? list.map((item) => `<article class="notification-card ${item.isRead ? '' : 'notification-unread'}">
    <span class="notification-symbol">${item.type === 'order_update' || item.type === 'new_order' ? '▤' : '✦'}</span>
    <div>
    <div class="notification-title-row">
    <h3>${esc(item.title)}</h3>${item.isRead ? '' : '<span class="unread-dot"></span>'}</div>
    <p>${esc(item.message)}</p>
    <small>${dateTime(item.createdAt)}</small>
    </div>
    <div class="notification-actions">${item.referenceId ? `<button class="text-button" data-action="notification-order" data-id="${esc(item.referenceId)}">View order</button>` : ''}${item.isRead ? '' : `<button class="text-button" data-action="mark-read" data-id="${item.id}">Mark read</button>`}</div>
    </article>`).join('') : emptyState('All caught up', 'New order and account updates will appear here.')}</div>`;
}
