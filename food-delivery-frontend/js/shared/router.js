function routeInfo() {
  const raw = (location.hash || '#landing').slice(1);
  const parts = raw.split('/').filter(Boolean);
  return { raw, role: parts[0], page: parts[1] || 'home', id: parts[2] || '' };
}

function roleFilterValue() {
  return filterValues['user-role-filter'] || 'all';
}

function render() {
  const route = routeInfo();
  const user = currentUser();
  if (!route.role || route.role === 'landing') {
    app.innerHTML = renderLanding();
    return;
  }
  if (route.role === 'login') {
    app.innerHTML = renderLogin();
    return;
  }
  if (route.role === 'register') {
    app.innerHTML = renderRegister();
    return;
  }
  if (route.role === 'about') {
    app.innerHTML = renderAbout();
    return;
  }
  if (route.role === 'contact') {
    app.innerHTML = renderContact();
    return;
  }
  if (!user) {
    location.hash = '#login';
    return;
  }
  if (route.role !== user.role) {
    location.hash = `#${user.role}/home`;
    toast('That workspace belongs to a different role.', 'error');
    return;
  }

  let content = '';
  if (user.role === 'student') content = renderStudent(route, user);
  if (user.role === 'vendor') content = renderVendor(route, user);
  if (user.role === 'rider') content = renderRider(route, user);
  if (user.role === 'admin') content = renderAdmin(route, user);
  app.innerHTML = roleShell(user, `${route.role}/${route.page}`, content || emptyState('Page not found', 'Choose a section from the menu.'));
  const savedAddress = app.querySelector('[name="savedAddress"]');
  if (savedAddress?.value) savedAddress.dispatchEvent(new Event('change', { bubbles: true }));
  if (searchTerm) {
    const search = app.querySelector('[data-search]');
    if (search) {
      search.value = searchTerm;
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
    }
  }
}

function statCard(label, value, note, icon) {
  return `<article class="stat-card">
    <div class="stat-icon">${icon}</div>
    <div class="stat-copy">
    <span>${esc(label)}</span>
    <strong>${esc(value)}</strong>
    <small>${esc(note)}</small>
    </div>
    </article>`;
}

function orderTable(orders, { audience = 'student', compact = false } = {}) {
  if (!orders.length) return emptyState('No orders yet', 'When an order is placed, it will show up here.');
  return `<div class="table-wrap">
    <table class="${compact ? 'table-compact' : ''}">
    <thead>
    <tr>
    <th>Order</th>${audience !== 'student' ? '<th>Customer</th>' : '<th>Vendor</th>'}<th>Placed</th>
    <th>Status</th>
    <th>Total</th>
    <th>
    </th>
    </tr>
    </thead>
    <tbody>${orders.map((order) => {
    const customer = userById(order.studentId);
    const vendor = vendorById(order.vendorId);
    const url = audience === 'student' ? `#student/orders/${order.id}` : `#${audience}/orders`;
    return `<tr>
      <td>
      <a class="table-primary" href="${url}">${esc(order.orderNumber)}</a>
      <small>#${order.id}</small>
      </td>
      <td>${audience === 'student' ? esc(vendor?.businessName || 'Vendor') : esc(customer ? `${customer.firstName} ${customer.lastName}` : 'Student')}</td>
      <td>${dateTime(order.createdAt)}</td>
      <td>${statusPill(order.status)}</td>
      <td class="table-amount">${money(order.totalAmount)}</td>
      <td>
      <button class="icon-button" data-action="order-detail" data-id="${order.id}" aria-label="View order">↗</button>
      </td>
      </tr>`;
  }).join('')}</tbody></table></div>`;
}

function vendorOrderTable(orders) {
  if (!orders.length) return emptyState('No orders in this view', 'New orders will appear here when students check out.');
  return `<div class="table-wrap">
    <table>
    <thead>
    <tr>
    <th>Order</th>
    <th>Student</th>
    <th>Placed</th>
    <th>Status</th>
    <th>Total</th>
    <th>Next step</th>
    </tr>
    </thead>
    <tbody>${orders.map((order) => {
    const student = userById(order.studentId);
    let action = `<button class="text-button" data-action="order-detail" data-id="${order.id}">Details</button>`;
    if (order.status === 'pending') action = `<button class="button button-small button-primary" data-action="vendor-status" data-next="confirmed" data-id="${order.id}">Accept</button>
      <button class="text-button danger-text" data-action="vendor-status" data-next="rejected" data-id="${order.id}">Decline</button>`;
    if (order.status === 'confirmed') action = `<button class="button button-small button-primary" data-action="vendor-status" data-next="preparing" data-id="${order.id}">Start preparing</button>`;
    if (order.status === 'preparing') action = `<button class="button button-small button-primary" data-action="vendor-status" data-next="ready" data-id="${order.id}">Mark ready</button>`;
    return `<tr>
      <td>
      <span class="table-primary">${esc(order.orderNumber)}</span>
      <small>#${order.id}</small>
      </td>
      <td>${esc(student ? `${student.firstName} ${student.lastName}` : 'Student')}<small>${esc(order.customerPhone)}</small>
      </td>
      <td>${dateTime(order.createdAt)}</td>
      <td>${statusPill(order.status)}</td>
      <td class="table-amount">${money(order.totalAmount)}</td>
      <td>${action}</td>
      </tr>`;
  }).join('')}</tbody></table></div>`;
}

function renderStudent(route, user) {
  const vendor = vendorForUser(user);
  if (route.page === 'home') {
    const orders = studentOrders(user.id);
    const active = orders.filter((order) => !['delivered', 'cancelled', 'rejected'].includes(order.status));
    return `${pageTitle('STUDENT DASHBOARD', `Welcome back, ${user.firstName}`, 'Find something good and get it delivered to your door.')}<section class="student-welcome">
      <div>
      <span class="eyebrow eyebrow-light">A LITTLE SOMETHING DELICIOUS</span>
      <h2>What are you craving today?</h2>
      <p>Explore kitchens around campus and see what's cooking.</p>
      <a href="#student/vendors" class="button button-light">Browse campus vendors <span>→</span>
      </a>
      </div>
      <div class="welcome-decoration">🍽️</div>
      </section>
      <div class="stats-grid three">${statCard('Total orders', String(orders.length), `${user.totalOrders || 0} lifetime deliveries`, '▤')}${statCard('In progress', String(active.length), active.length ? 'Keep an eye on your order' : 'Nothing on the way right now', '◷')}${statCard('Campus ID', user.studentId || '—', 'Your student account', '◎')}</div>
      <div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">YOUR LATEST</span>
      <h2>Recent orders</h2>
      </div>
      <a href="#student/orders" class="text-link">View all <span>→</span>
      </a>
      </div>${orderTable(orders.slice(0, 4), { audience: 'student', compact: true })}<div class="section-heading compact-heading">
      <div>
      <span class="eyebrow">OPEN RIGHT NOW</span>
      <h2>Campus favorites</h2>
      </div>
      <a href="#student/vendors" class="text-link">All vendors <span>→</span>
      </a>
      </div>
      <div class="vendor-grid">${state.vendors.filter((item) => item.isOpen).slice(0, 3).map(vendorCard).join('')}</div>`;
  }
  if (route.page === 'vendors') {
    if (route.id) return renderStudentMenu(Number(route.id));
    const openVendors = state.vendors.filter((item) => item.isOpen && `${item.businessName} ${item.description} ${item.businessAddress}`.toLowerCase().includes(searchTerm.toLowerCase()));
    return `${pageTitle('DISCOVER', 'Campus vendors', 'Browse open kitchens and find your next favorite.')}<div class="toolbar">
      <label class="search-box">
      <span>⌕</span>
      <input data-search placeholder="Search vendors or dishes" value="${esc(searchTerm)}">
      </label>
      <span class="result-count">${openVendors.length} open ${openVendors.length === 1 ? 'vendor' : 'vendors'}</span>
      </div>${openVendors.length ? `<div class="vendor-grid vendor-grid-wide">${openVendors.map(vendorCard).join('')}</div>` : emptyState('No open vendors found', 'Try a different search, or check back later.')}`;
  }
  if (route.page === 'cart') return renderCart();
  if (route.page === 'checkout') return renderCheckout(user);
  if (route.page === 'orders' && route.id) return renderStudentOrderDetail(Number(route.id), user);
  if (route.page === 'orders') return `${pageTitle('YOUR ACTIVITY', 'My orders', 'Track in-progress orders and revisit your order history.')}<div class="filter-row">
    <button class="filter-chip is-selected" data-action="student-order-filter" data-filter="all">All orders</button>
    <button class="filter-chip" data-action="student-order-filter" data-filter="active">In progress</button>
    <button class="filter-chip" data-action="student-order-filter" data-filter="delivered">Delivered</button>
    </div>
    <div id="student-order-list">${orderTable(studentOrders(user.id), { audience: 'student' })}</div>`;
  if (route.page === 'profile') return renderProfile(user);
  if (route.page === 'notifications') return renderNotifications(user);
  return '';
}
