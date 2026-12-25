(() => {
  'use strict';

  const STORE_KEY = 'campusbite-prototype-v1';
  const DELIVERY_FEE = 25;
  const SERVICE_FEE_RATE = 0.05;
  const RIDER_EARNINGS_RATE = 0.8;
  const app = document.getElementById('app');
  const dialog = document.getElementById('app-dialog');
  let state = loadState();
  let searchTerm = '';
  const filterValues = {};
  let lastRoute = '';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.warn('Could not restore prototype data from local storage.', error);
    }
    const initial = clone(window.CAMPUSBITE_SEED);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(initial));
    } catch (error) {
      console.warn('Could not persist prototype data in this browser.', error);
    }
    return initial;
  }

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (error) {
      toast('Browser storage is full; some changes may not persist.', 'error');
      console.error('Could not save prototype data.', error);
    }
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function money(value) {
    return new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 2 }).format(Number(value) || 0);
  }

  function dateTime(value) {
    if (!value) return '—';
    return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }

  function dateOnly(value) {
    if (!value) return '';
    return new Date(value).toLocaleDateString([], { dateStyle: 'medium' });
  }

  function toast(message, kind = 'success') {
    const region = document.getElementById('toast-region');
    const node = document.createElement('div');
    node.className = `toast toast-${kind}`;
    node.textContent = message;
    region.append(node);
    window.setTimeout(() => node.remove(), 3400);
  }

  function currentUser() {
    return state.users.find((user) => user.id === state.sessionUserId) || null;
  }

  function signedIn() {
    return Boolean(currentUser());
  }

  function vendorForUser(user) {
    return state.vendors.find((vendor) => vendor.userId === user?.id) || null;
  }

  function riderForUser(user) {
    return state.riders.find((rider) => rider.userId === user?.id) || null;
  }

  function userById(id) {
    return state.users.find((user) => user.id === Number(id)) || null;
  }

  function vendorById(id) {
    return state.vendors.find((vendor) => vendor.id === Number(id)) || null;
  }

  function riderById(id) {
    return state.riders.find((rider) => rider.id === Number(id)) || null;
  }

  function studentOrders(userId) {
    return state.orders.filter((order) => order.studentId === Number(userId)).sort(byNewest);
  }

  function byNewest(a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt);
  }

  function statusLabel(status) {
    return ({
      pending: 'Pending',
      confirmed: 'Confirmed',
      preparing: 'Preparing',
      ready: 'Ready for pickup',
      picked_up: 'On the way',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      rejected: 'Rejected'
    })[status] || status;
  }

  function statusPill(status) {
    return `<span class="status status-${esc(status)}">${esc(statusLabel(status))}</span>`;
  }

  function pageTitle(eyebrow, title, subtitle = '') {
    return `<div class="page-heading"><div><span class="eyebrow">${esc(eyebrow)}</span><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div></div>`;
  }

  function emptyState(title, copy, action = '') {
    return `<div class="empty-state"><span class="empty-icon">✦</span><h3>${esc(title)}</h3><p>${esc(copy)}</p>${action}</div>`;
  }

  function avatar(user, extraClass = '') {
    const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';
    return user?.profileImageUrl
      ? `<img class="avatar ${extraClass}" src="${esc(user.profileImageUrl)}" alt="">`
      : `<span class="avatar avatar-fallback ${extraClass}">${esc(initials)}</span>`;
  }

  function safeImage(path) {
    if (!path) return '';
    if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(path)) return path;
    if (/^public\/[a-z0-9_.-]+$/i.test(path)) return path;
    return '';
  }

  function vendorImage(vendor) {
    const image = safeImage(vendor.logoUrl);
    return image
      ? `<img src="${esc(image)}" alt="${esc(vendor.businessName)}" loading="lazy">`
      : `<span class="vendor-monogram">${esc(vendor.businessName.split(/\s+/).map((part) => part[0]).slice(0, 2).join(''))}</span>`;
  }

  function navLink(path, label, icon, active) {
    return `<a class="nav-link ${active ? 'is-active' : ''}" href="#${esc(path)}"><span class="nav-icon">${icon}</span><span>${esc(label)}</span></a>`;
  }

  function unreadCount(userId) {
    return state.notifications.filter((item) => item.userId === userId && !item.isRead).length;
  }

  function notificationLink(user) {
    const count = unreadCount(user.id);
    return `<a class="notification-link" href="#${user.role}/notifications" aria-label="Notifications"><span>♧</span><span class="notification-label">Alerts</span>${count ? `<b>${count > 9 ? '9+' : count}</b>` : ''}</a>`;
  }

  function roleShell(user, active, content) {
    const base = user.role;
    const navs = {
      student: [
        ['student/home', 'Overview', '⌂'],
        ['student/vendors', 'Find food', '⌕'],
        ['student/orders', 'My orders', '▤'],
        ['student/cart', `My cart${state.cart.items.length ? ` (${state.cart.items.reduce((sum, item) => sum + item.quantity, 0)})` : ''}`, '◫'],
        ['student/profile', 'Profile & addresses', '◎']
      ],
      vendor: [
        ['vendor/home', 'Overview', '⌂'],
        ['vendor/menu', 'Menu manager', '▦'],
        ['vendor/orders', 'Orders', '▤'],
        ['vendor/earnings', 'Earnings', '↗'],
        ['vendor/profile', 'Business profile', '◎']
      ],
      rider: [
        ['rider/home', 'Overview', '⌂'],
        ['rider/orders', 'Delivery board', '▤'],
        ['rider/earnings', 'Earnings & history', '↗'],
        ['rider/profile', 'My profile', '◎']
      ],
      admin: [
        ['admin/home', 'Overview', '⌂'],
        ['admin/users', 'Users', '♙'],
        ['admin/vendors', 'Vendors', '▦'],
        ['admin/riders', 'Riders', '♧'],
        ['admin/orders', 'Orders', '▤'],
        ['admin/reports', 'Reports', '▥'],
        ['admin/profile', 'My profile', '◎']
      ]
    };
    const displayName = `${user.firstName} ${user.lastName}`.trim() || user.email;
    return `
      <div class="app-shell">
        <aside class="sidebar">
          <a class="brand brand-sidebar" href="#${base}/home"><span class="brand-mark">cb</span><span>campus<span class="brand-accent">bite</span></span></a>
          <div class="side-label">${esc(base)} workspace</div>
          <nav class="side-nav">${navs[base].map(([path, label, icon]) => navLink(path, label, icon, active === path)).join('')}</nav>
          <div class="sidebar-bottom">
            <a class="nav-link ${active === `${base}/notifications` ? 'is-active' : ''}" href="#${base}/notifications"><span class="nav-icon">♧</span><span>Notifications</span>${unreadCount(user.id) ? `<b class="nav-count">${unreadCount(user.id)}</b>` : ''}</a>
            <a class="nav-link ${active === `${base}/profile` ? 'is-active' : ''}" href="#${base}/profile"><span class="nav-icon">◎</span><span>Account settings</span></a>
            <button class="nav-link nav-button" data-action="logout"><span class="nav-icon">↗</span><span>Sign out</span></button>
            <div class="sidebar-user">${avatar(user)}<div><strong>${esc(displayName)}</strong><small>${esc(base)}</small></div></div>
          </div>
        </aside>
        <main class="main-panel">
          <header class="topbar">
            <div class="mobile-brand"><a class="brand" href="#${base}/home"><span class="brand-mark">cb</span><span>campus<span class="brand-accent">bite</span></span></a></div>
            <div class="topbar-note">${esc(new Intl.DateTimeFormat([], { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()))}</div>
            <div class="topbar-actions">${notificationLink(user)}<button class="user-chip" data-action="go-profile">${avatar(user)}<span>${esc(displayName.split(' ')[0])}</span><span class="chevron">⌄</span></button><button class="mobile-logout" data-action="logout">Sign out</button></div>
          </header>
          <div class="page-content">${content}<footer class="site-footer"><span>CampusBite prototype</span><span>Local demo data · changes stay in this browser</span></footer></div>
        </main>
      </div>`;
  }

  function publicHeader() {
    return `<header class="public-header"><a class="brand" href="#landing"><span class="brand-mark">cb</span><span>campus<span class="brand-accent">bite</span></span></a><nav><a href="#landing">How it works</a><a href="#login">Sign in</a><a class="button button-small button-primary" href="#register">Create student account</a></nav></header>`;
  }

  function renderLanding() {
    const open = state.vendors.filter((vendor) => vendor.isOpen);
    return `<div class="public-page">${publicHeader()}
      <section class="hero"><div class="hero-copy"><span class="eyebrow eyebrow-light">MADE FOR CAMPUS LIFE</span><h1>Your campus.<br><em>Your cravings.</em><br>Delivered.</h1><p>Find the campus favorites you love, order in a few taps, and get it delivered right to your residence hall.</p><div class="hero-actions"><a class="button button-primary button-large" href="#register">Start ordering <span>→</span></a><a class="button button-glass button-large" href="#login">I already have an account</a></div><div class="hero-proof"><span class="proof-avatars"><i>MT</i><i>DA</i><i>LA</i><i>+</i></span><span><strong>Campus favorites, all in one place</strong><small>Students · local kitchens · campus riders</small></span></div></div>
      <div class="hero-art"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><img class="hero-homepage-image" src="./public/homepage.png" alt="Food delivery rider on a bicycle"><div class="floating-card card-delivery"><span class="mini-icon">✓</span><span><b>On the way</b><small>Fresh from the kitchen</small></span></div><div class="floating-card card-rating"><span class="rating-star">★</span><span><b>4.9 / 5</b><small>Campus rated</small></span></div><div class="art-caption">GOOD FOOD<br>GOOD MOOD</div></div></section>
      <section class="public-section"><div class="section-heading"><div><span class="eyebrow">AROUND YOUR CAMPUS</span><h2>What sounds good?</h2><p>Local spots students come back to.</p></div><a href="#register" class="text-link">Explore all vendors <span>→</span></a></div><div class="vendor-grid">${open.slice(0, 4).map(vendorCard).join('')}</div></section>
      <section class="feature-strip"><div><span>01</span><b>Find your favorite</b><small>Browse campus vendors and fresh menus.</small></div><div><span>02</span><b>Make it yours</b><small>Add notes, choose a payment method, and check out.</small></div><div><span>03</span><b>Meet it at your door</b><small>Follow your order from kitchen to residence hall.</small></div></section>
      <footer class="public-footer"><a class="brand" href="#landing"><span class="brand-mark">cb</span><span>campus<span class="brand-accent">bite</span></span></a><span>Good food belongs on campus.</span><a href="#login">Sign in to your workspace →</a></footer></div>`;
  }

  function vendorCard(vendor) {
    return `<article class="vendor-card"><a href="${signedIn() && currentUser().role === 'student' ? `#student/vendors/${vendor.id}` : '#login'}" class="vendor-image">${vendorImage(vendor)}<span class="open-tag"><i></i> Open now</span></a><div class="vendor-card-body"><div class="vendor-title-row"><h3>${esc(vendor.businessName)}</h3><span class="rating">★ ${Number(vendor.rating).toFixed(1)}</span></div><p>${esc(vendor.description)}</p><div class="vendor-meta"><span>⌖ ${esc(vendor.businessAddress.split(',')[0])}</span><span>◷ ${vendor.averagePrepTime || 15} min</span></div></div></article>`;
  }

  function renderLogin() {
    return `<div class="auth-page"><div class="auth-aside"><a class="brand brand-light" href="#landing"><span class="brand-mark">cb</span><span>campus<span class="brand-accent">bite</span></span></a><div><span class="eyebrow eyebrow-light">WELCOME BACK</span><h1>Good to see<br>you again.</h1><p>Your campus favorites are just around the corner.</p></div><div class="auth-aside-foot">One campus. Many good meals.</div></div><main class="auth-main"><a href="#landing" class="back-link">← Back to CampusBite</a><div class="auth-card"><span class="eyebrow">YOUR WORKSPACE</span><h2>Sign in</h2><p class="muted">Use your phone number and password.</p><form data-form="login" class="form-stack"><label>Phone number<input name="phone" autocomplete="tel" inputmode="tel" required placeholder="555 000 0002"></label><label>Password<input name="password" type="password" autocomplete="current-password" required placeholder="Your password"></label><button class="button button-primary button-full" type="submit">Continue to your dashboard <span>→</span></button></form><p class="auth-switch">New to CampusBite? <a href="#register">Create a student account</a></p><details class="demo-credentials"><summary>Demo accounts for each role</summary><div class="credentials-grid"><span><b>Student</b><code>5550000002 / student123</code></span><span><b>Vendor</b><code>5550000003 / vendor123</code></span><span><b>Rider</b><code>5550000004 / rider123</code></span><span><b>Admin</b><code>5550000001 / admin123</code></span></div><small>Prototype only. These demo credentials are stored locally in your browser.</small></details>    <button class="text-button reset-demo" data-action="reset-demo">Reset demo data</button><div class="prototype-note">Frontend prototype · no server connection</div></div></main></div>`;
  }

  function renderRegister() {
    return `<div class="auth-page"><div class="auth-aside"><a class="brand brand-light" href="#landing"><span class="brand-mark">cb</span><span>campus<span class="brand-accent">bite</span></span></a><div><span class="eyebrow eyebrow-light">YOUR CAMPUS, ON THE MENU</span><h1>Good food<br>is closer than<br>you think.</h1><p>Create your student account to discover nearby kitchens and follow every order.</p></div><div class="auth-aside-foot">Student accounts are open for registration.</div></div><main class="auth-main"><a href="#landing" class="back-link">← Back to CampusBite</a><div class="auth-card"><span class="eyebrow">GET STARTED</span><h2>Create account</h2><p class="muted">A few details, then you're ready to order.</p><form data-form="register" class="form-stack"><div class="form-row"><label>First name<input name="firstName" required autocomplete="given-name"></label><label>Last name<input name="lastName" required autocomplete="family-name"></label></div><label>Student ID<input name="studentId" required placeholder="e.g. STU-20542"></label><label>Phone number<input name="phone" required autocomplete="tel" inputmode="tel" placeholder="555 000 0000"></label><label>Password<input name="password" type="password" minlength="6" required autocomplete="new-password"><small>At least 6 characters.</small></label><button class="button button-primary button-full" type="submit">Create student account <span>→</span></button></form><p class="auth-switch">Already have an account? <a href="#login">Sign in</a></p><div class="prototype-note">Vendor and rider accounts are managed by an administrator.</div></div></main></div>`;
  }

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
    return `<article class="stat-card"><div class="stat-icon">${icon}</div><div class="stat-copy"><span>${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></div></article>`;
  }

  function orderTable(orders, { audience = 'student', compact = false } = {}) {
    if (!orders.length) return emptyState('No orders yet', 'When an order is placed, it will show up here.');
    return `<div class="table-wrap"><table class="${compact ? 'table-compact' : ''}"><thead><tr><th>Order</th>${audience !== 'student' ? '<th>Customer</th>' : '<th>Vendor</th>'}<th>Placed</th><th>Status</th><th>Total</th><th></th></tr></thead><tbody>${orders.map((order) => {
      const customer = userById(order.studentId);
      const vendor = vendorById(order.vendorId);
      const url = audience === 'student' ? `#student/orders/${order.id}` : `#${audience}/orders`;
      return `<tr><td><a class="table-primary" href="${url}">${esc(order.orderNumber)}</a><small>#${order.id}</small></td><td>${audience === 'student' ? esc(vendor?.businessName || 'Vendor') : esc(customer ? `${customer.firstName} ${customer.lastName}` : 'Student')}</td><td>${dateTime(order.createdAt)}</td><td>${statusPill(order.status)}</td><td class="table-amount">${money(order.totalAmount)}</td><td><button class="icon-button" data-action="order-detail" data-id="${order.id}" aria-label="View order">↗</button></td></tr>`;
    }).join('')}</tbody></table></div>`;
  }

  function vendorOrderTable(orders) {
    if (!orders.length) return emptyState('No orders in this view', 'New orders will appear here when students check out.');
    return `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Student</th><th>Placed</th><th>Status</th><th>Total</th><th>Next step</th></tr></thead><tbody>${orders.map((order) => {
      const student = userById(order.studentId);
      let action = `<button class="text-button" data-action="order-detail" data-id="${order.id}">Details</button>`;
      if (order.status === 'pending') action = `<button class="button button-small button-primary" data-action="vendor-status" data-next="confirmed" data-id="${order.id}">Accept</button> <button class="text-button danger-text" data-action="vendor-status" data-next="rejected" data-id="${order.id}">Decline</button>`;
      if (order.status === 'confirmed') action = `<button class="button button-small button-primary" data-action="vendor-status" data-next="preparing" data-id="${order.id}">Start preparing</button>`;
      if (order.status === 'preparing') action = `<button class="button button-small button-primary" data-action="vendor-status" data-next="ready" data-id="${order.id}">Mark ready</button>`;
      return `<tr><td><span class="table-primary">${esc(order.orderNumber)}</span><small>#${order.id}</small></td><td>${esc(student ? `${student.firstName} ${student.lastName}` : 'Student')}<small>${esc(order.customerPhone)}</small></td><td>${dateTime(order.createdAt)}</td><td>${statusPill(order.status)}</td><td class="table-amount">${money(order.totalAmount)}</td><td>${action}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }

  function renderStudent(route, user) {
    const vendor = vendorForUser(user);
    if (route.page === 'home') {
      const orders = studentOrders(user.id);
      const active = orders.filter((order) => !['delivered', 'cancelled', 'rejected'].includes(order.status));
      return `${pageTitle('STUDENT DASHBOARD', `Welcome back, ${user.firstName}`, 'Find something good and get it delivered to your door.')}<section class="student-welcome"><div><span class="eyebrow eyebrow-light">A LITTLE SOMETHING DELICIOUS</span><h2>What are you craving today?</h2><p>Explore kitchens around campus and see what's cooking.</p><a href="#student/vendors" class="button button-light">Browse campus vendors <span>→</span></a></div><div class="welcome-decoration">🍽️</div></section><div class="stats-grid three">${statCard('Total orders', String(orders.length), `${user.totalOrders || 0} lifetime deliveries`, '▤')}${statCard('In progress', String(active.length), active.length ? 'Keep an eye on your order' : 'Nothing on the way right now', '◷')}${statCard('Campus ID', user.studentId || '—', 'Your student account', '◎')}</div><div class="section-heading compact-heading"><div><span class="eyebrow">YOUR LATEST</span><h2>Recent orders</h2></div><a href="#student/orders" class="text-link">View all <span>→</span></a></div>${orderTable(orders.slice(0, 4), { audience: 'student', compact: true })}<div class="section-heading compact-heading"><div><span class="eyebrow">OPEN RIGHT NOW</span><h2>Campus favorites</h2></div><a href="#student/vendors" class="text-link">All vendors <span>→</span></a></div><div class="vendor-grid">${state.vendors.filter((item) => item.isOpen).slice(0, 3).map(vendorCard).join('')}</div>`;
    }
    if (route.page === 'vendors') {
      if (route.id) return renderStudentMenu(Number(route.id));
      const openVendors = state.vendors.filter((item) => item.isOpen && `${item.businessName} ${item.description} ${item.businessAddress}`.toLowerCase().includes(searchTerm.toLowerCase()));
      return `${pageTitle('DISCOVER', 'Campus vendors', 'Browse open kitchens and find your next favorite.')}<div class="toolbar"><label class="search-box"><span>⌕</span><input data-search placeholder="Search vendors or dishes" value="${esc(searchTerm)}"></label><span class="result-count">${openVendors.length} open ${openVendors.length === 1 ? 'vendor' : 'vendors'}</span></div>${openVendors.length ? `<div class="vendor-grid vendor-grid-wide">${openVendors.map(vendorCard).join('')}</div>` : emptyState('No open vendors found', 'Try a different search, or check back later.')}`;
    }
    if (route.page === 'cart') return renderCart();
    if (route.page === 'checkout') return renderCheckout(user);
    if (route.page === 'orders' && route.id) return renderStudentOrderDetail(Number(route.id), user);
    if (route.page === 'orders') return `${pageTitle('YOUR ACTIVITY', 'My orders', 'Track in-progress orders and revisit your order history.')}<div class="filter-row"><button class="filter-chip is-selected" data-action="student-order-filter" data-filter="all">All orders</button><button class="filter-chip" data-action="student-order-filter" data-filter="active">In progress</button><button class="filter-chip" data-action="student-order-filter" data-filter="delivered">Delivered</button></div><div id="student-order-list">${orderTable(studentOrders(user.id), { audience: 'student' })}</div>`;
    if (route.page === 'profile') return renderProfile(user);
    if (route.page === 'notifications') return renderNotifications(user);
    return '';
  }

  function renderStudentMenu(vendorId) {
    const vendor = vendorById(vendorId);
    if (!vendor || !vendor.isOpen) return `${pageTitle('CAMPUS MENU', 'Kitchen currently closed', 'This menu is unavailable while the vendor is closed.')}<a class="button button-secondary" href="#student/vendors">Back to vendors</a>`;
    const menu = state.menuItems.filter((item) => item.vendorId === vendor.id && item.isAvailable);
    const categories = [...new Set(menu.map((item) => item.category))];
    return `${pageTitle('CAMPUS MENU', vendor.businessName, `${vendor.description} · ${vendor.averagePrepTime} min average prep`)}<div class="vendor-menu-banner"><div class="vendor-menu-logo">${vendorImage(vendor)}</div><div><strong>${esc(vendor.businessName)}</strong><span>★ ${Number(vendor.rating).toFixed(1)} · ${esc(vendor.businessAddress)}</span></div><a class="text-link" href="#student/vendors">← All vendors</a></div>${categories.map((category) => `<section class="menu-category"><div class="section-heading compact-heading"><div><span class="eyebrow">FROM THE KITCHEN</span><h2>${esc(category)}</h2></div></div><div class="menu-grid">${menu.filter((item) => item.category === category).map(menuCard).join('')}</div></section>`).join('')}`;
  }

  function menuCard(item) {
    const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price;
    return `<article class="menu-card"><div class="menu-card-art"><span>${item.isVegetarian ? '🥗' : item.isSpicy ? '🍲' : '🍴'}</span>${item.isSpicy ? '<i class="food-tag">Spicy</i>' : ''}</div><div class="menu-card-content"><span class="eyebrow">${esc(item.category)}</span><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p><div class="menu-card-bottom"><div><strong>${money(price)}</strong>${price < item.price ? `<del>${money(item.price)}</del>` : ''}<small>◷ ${item.preparationTime || 15} min</small></div><button class="button button-primary button-add" data-action="add-cart" data-id="${item.id}">Add <span>＋</span></button></div></div></article>`;
  }

  function renderCart() {
    const cart = state.cart.items;
    if (!cart.length) return `${pageTitle('YOUR BAG', 'Your cart', 'A good meal is only a few taps away.')}<div class="centered-empty">${emptyState('Your cart is taking a break', 'Browse campus kitchens and add something delicious.', '<a class="button button-primary" href="#student/vendors">Explore vendors →</a>')}</div>`;
    const vendor = vendorById(state.cart.vendorId);
    const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const total = subtotal + DELIVERY_FEE + subtotal * SERVICE_FEE_RATE;
    return `${pageTitle('READY WHEN YOU ARE', 'Your cart', `Items from ${vendor?.businessName || 'one campus kitchen'}.`)}<div class="checkout-layout"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">YOUR SELECTION</span><h2>${cart.reduce((n, item) => n + item.quantity, 0)} items</h2></div><button class="text-button danger-text" data-action="clear-cart">Clear cart</button></div>${cart.map((line) => `<div class="cart-line"><div class="cart-item-mark">${line.isVegetarian ? '🥗' : '🍴'}</div><div class="cart-line-info"><strong>${esc(line.name)}</strong><small>${money(line.price)} each</small></div><div class="quantity-control"><button data-action="cart-quantity" data-id="${line.menuItemId}" data-step="-1" aria-label="Decrease quantity">−</button><span>${line.quantity}</span><button data-action="cart-quantity" data-id="${line.menuItemId}" data-step="1" aria-label="Increase quantity">+</button></div><strong class="cart-line-total">${money(line.price * line.quantity)}</strong><button class="icon-button remove-button" data-action="remove-cart" data-id="${line.menuItemId}" aria-label="Remove item">×</button></div>`).join('')}</section><aside class="panel order-summary"><span class="eyebrow">PRICE DETAILS</span><h2>Order summary</h2><div class="summary-line"><span>Subtotal</span><b>${money(subtotal)}</b></div><div class="summary-line"><span>Delivery fee</span><b>${money(DELIVERY_FEE)}</b></div><div class="summary-line"><span>Service fee</span><b>${money(subtotal * SERVICE_FEE_RATE)}</b></div><div class="summary-total"><span>Total</span><strong>${money(total)}</strong></div><a href="#student/checkout" class="button button-primary button-full">Continue to checkout <span>→</span></a><small class="fine-print">The final total is calculated from the latest menu prices at checkout.</small></aside></div>`;
  }

  function renderCheckout(user) {
    const cart = state.cart.items;
    if (!cart.length) return `${pageTitle('CHECKOUT', 'Your cart is empty', 'Add a few items before checking out.')}<a href="#student/vendors" class="button button-primary">Browse vendors</a>`;
    const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0) + DELIVERY_FEE + cart.reduce((sum, line) => sum + line.price * line.quantity, 0) * SERVICE_FEE_RATE;
    const saved = state.addresses.filter((item) => item.userId === user.id);
    const isDefault = saved.find((item) => item.isDefault);
    return `${pageTitle('ALMOST THERE', 'Checkout', 'Where should we bring your order?')}<form data-form="checkout" class="checkout-layout"><section class="form-stack checkout-form"><div class="panel"><div class="panel-heading"><div><span class="eyebrow">DELIVERY DETAILS</span><h2>Your campus address</h2></div><span class="step-number">01</span></div>${saved.length ? `<label>Use a saved address<select name="savedAddress"><option value="">Enter a new address</option>${saved.map((item) => `<option value="${item.id}" ${item.id === isDefault?.id ? 'selected' : ''}>${esc(item.addressLine1)}${item.addressLine2 ? `, ${esc(item.addressLine2)}` : ''}${item.isDefault ? ' · Default' : ''}</option>`).join('')}</select></label>` : ''}<label>Delivery address<input name="deliveryAddress" required value="${esc(isDefault?.addressLine1 || '')}" placeholder="Building or campus landmark"></label><div class="form-row"><label>Block / building<input name="deliveryBlock" required placeholder="e.g. Block A"></label><label>Dorm / room<input name="deliveryDorm" required placeholder="e.g. Room 214"></label></div><div class="form-row"><label>Contact phone<input name="customerPhone" type="tel" required value="${esc(user.phone)}"></label><label>Student ID<input name="customerIdNumber" required value="${esc(user.studentId || '')}"></label></div><label>Delivery notes <span class="optional">Optional</span><textarea name="specialInstructions" rows="3" placeholder="Gate instructions, allergies, or anything else we should know"></textarea></label><details class="coordinate-details"><summary>Add delivery coordinates <span>Optional</span></summary><div class="form-row"><label>Latitude<input name="latitude" type="number" step="any" placeholder="9.03"></label><label>Longitude<input name="longitude" type="number" step="any" placeholder="38.74"></label></div><small>Coordinates are entered manually in this offline prototype; no location service is called.</small></details><label class="check-label"><input type="checkbox" name="saveAddress" checked><span>Save this as my default address</span></label></div><div class="panel"><div class="panel-heading"><div><span class="eyebrow">PAYMENT</span><h2>Choose a method</h2></div><span class="step-number">02</span></div><div class="payment-options"><label class="payment-option"><input type="radio" name="paymentMethod" value="cash" checked><span class="pay-icon">◉</span><span><b>Cash on delivery</b><small>Pay when your order arrives</small></span></label><label class="payment-option"><input type="radio" name="paymentMethod" value="card"><span class="pay-icon">▣</span><span><b>Card</b><small>Recorded as pending in this prototype</small></span></label><label class="payment-option"><input type="radio" name="paymentMethod" value="wallet"><span class="pay-icon">▱</span><span><b>Wallet</b><small>Recorded as pending in this prototype</small></span></label></div></div></section><aside class="panel order-summary"><span class="eyebrow">YOUR ORDER</span><h2>Summary</h2>${cart.map((line) => `<div class="summary-line"><span>${esc(line.name)} × ${line.quantity}</span><b>${money(line.price * line.quantity)}</b></div>`).join('')}<div class="summary-line"><span>Delivery fee</span><b>${money(DELIVERY_FEE)}</b></div><div class="summary-line"><span>Service fee</span><b>${money(cart.reduce((sum, line) => sum + line.price * line.quantity, 0) * SERVICE_FEE_RATE)}</b></div><div class="summary-total"><span>Total</span><strong>${money(total)}</strong></div><button class="button button-primary button-full" type="submit">Place my order <span>→</span></button><small class="fine-print">Payment processing is not connected in this prototype.</small></aside></form>`;
  }

  function renderStudentOrderDetail(orderId, user) {
    const order = state.orders.find((item) => item.id === orderId && item.studentId === user.id);
    if (!order) return `${pageTitle('ORDER DETAILS', 'Order not found', 'This order may no longer be available.')}<a class="button button-secondary" href="#student/orders">Back to orders</a>`;
    const vendor = vendorById(order.vendorId);
    const rider = riderById(order.riderId);
    const riderUser = rider ? userById(rider.userId) : null;
    const timeline = order.timeline || [];
    const canCancel = ['pending', 'confirmed'].includes(order.status);
    const canRate = order.status === 'delivered' && !order.review;
    return `${pageTitle('ORDER TRACKING', order.orderNumber, `Placed ${dateTime(order.createdAt)} · ${vendor?.businessName || 'Campus vendor'}`)}<div class="tracking-layout"><section class="panel tracking-panel"><div class="tracking-status">${statusPill(order.status)}<h2>${order.status === 'delivered' ? 'Enjoy your meal!' : statusLabel(order.status)}</h2><p>${order.status === 'delivered' ? 'Your order has arrived. We hope you loved it.' : 'We’ll keep this timeline up to date as your order moves along.'}</p></div><div class="timeline">${timeline.map((event, index) => `<div class="timeline-item ${index === timeline.length - 1 ? 'timeline-current' : ''}"><span class="timeline-dot">${index < timeline.length - 1 ? '✓' : ''}</span><div><strong>${esc(statusLabel(event.status))}</strong><small>${esc(event.note || '')}</small><time>${dateTime(event.at)}</time></div></div>`).join('')}${['pending', 'confirmed', 'preparing', 'ready', 'picked_up'].includes(order.status) ? `<div class="timeline-item timeline-next"><span class="timeline-dot"></span><div><strong>${esc(nextStatusLabel(order.status))}</strong><small>Coming up next</small></div></div>` : ''}</div>${riderUser ? `<div class="rider-info-card">${avatar(riderUser)}<div><small>YOUR CAMPUS RIDER</small><strong>${esc(riderUser.firstName)} ${esc(riderUser.lastName)}</strong><span>${esc(rider.vehicleType)} · ${esc(rider.vehicleNumber)} · ${esc(riderUser.phone)}</span></div></div>` : ''}</section><aside class="panel"><span class="eyebrow">ORDER SUMMARY</span><h2>What's in the bag</h2>${order.items.map((item) => `<div class="summary-line"><span>${esc(item.name)} × ${item.quantity}</span><b>${money(item.subtotal)}</b></div>`).join('')}<div class="summary-total"><span>Paid by ${esc(order.paymentMethod)}</span><strong>${money(order.totalAmount)}</strong></div><div class="address-box"><small>DELIVERING TO</small><strong>${esc(order.deliveryAddress)}</strong><span>Block ${esc(order.deliveryBlock)} · Room ${esc(order.deliveryDorm)}</span><span>${esc(order.customerPhone)}</span></div>${canCancel ? `<button class="button button-danger button-full" data-action="cancel-order" data-id="${order.id}">Cancel order</button>` : ''}${order.review ? `<div class="review-card"><span class="eyebrow">YOUR REVIEW</span><strong>${'★'.repeat(order.review.rating)}${'☆'.repeat(5 - order.review.rating)}</strong><p>${esc(order.review.comment || 'Thanks for your feedback!')}</p></div>` : canRate ? `<button class="button button-secondary button-full" data-action="rate-order" data-id="${order.id}">Rate this order</button>` : ''}</aside></div>`;
  }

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
      return `${pageTitle('VENDOR OVERVIEW', `Good day, ${user.firstName}`, 'Here’s what’s happening in your kitchen today.')}<section class="vendor-status-banner"><div class="status-illustration">✦</div><div><span class="eyebrow">YOUR KITCHEN IS</span><h2>${vendor.isOpen ? 'Open for orders' : 'Currently closed'}</h2><p>${vendor.isOpen ? 'Students can find your menu and place an order.' : 'You will not appear in student browsing while closed.'}</p></div><button class="button ${vendor.isOpen ? 'button-light-outline' : 'button-primary'}" data-action="vendor-open">${vendor.isOpen ? 'Close kitchen' : 'Open kitchen'}</button></section><div class="stats-grid three">${statCard('Orders today', String(today.length), 'Orders placed today', '▤')}${statCard('Needs attention', String(awaiting.length), 'Pending and in-kitchen orders', '◷')}${statCard('Current balance', money(vendor.currentBalance), 'Available vendor balance', '↗')}</div><div class="section-heading compact-heading"><div><span class="eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><a class="text-link" href="#vendor/orders">Manage orders →</a></div>${orderTable(orders.slice(0, 5), { audience: 'vendor', compact: true })}<div class="quick-action-grid"><a class="quick-action" href="#vendor/menu"><span>▦</span><b>Update your menu</b><small>Keep dishes and availability current</small><i>→</i></a><a class="quick-action" href="#vendor/earnings"><span>↗</span><b>View earnings</b><small>Review your recent performance</small><i>→</i></a></div>`;
    }
    if (route.page === 'menu') {
      const items = state.menuItems.filter((item) => item.vendorId === vendor.id);
      return `${pageTitle('KITCHEN MANAGEMENT', 'Your menu', 'Update dishes, pricing, and availability for students.')}<div class="toolbar"><span class="result-count">${items.length} menu items</span><button class="button button-primary" data-action="new-menu-item">＋ Add menu item</button></div>${items.length ? `<div class="table-wrap"><table><thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Availability</th><th>Prep time</th><th>Actions</th></tr></thead><tbody>${items.map((item) => `<tr><td><div class="table-item"><span class="table-food-icon">${item.isVegetarian ? '🥗' : '🍴'}</span><span><b>${esc(item.name)}</b><small>${esc(item.description)}</small></span></div></td><td>${esc(item.category)}</td><td class="table-amount">${money(item.discountPrice || item.price)}${item.discountPrice ? `<small><del>${money(item.price)}</del></small>` : ''}</td><td><button class="availability-toggle ${item.isAvailable ? 'toggle-on' : ''}" data-action="menu-availability" data-id="${item.id}"><i></i>${item.isAvailable ? 'Available' : 'Hidden'}</button></td><td>${item.preparationTime || 15} min</td><td><div class="table-actions"><button class="text-button" data-action="edit-menu-item" data-id="${item.id}">Edit</button><button class="text-button danger-text" data-action="delete-menu-item" data-id="${item.id}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyState('No menu items yet', 'Add a dish to begin building your campus menu.', '<button class="button button-primary" data-action="new-menu-item">Add your first dish</button>')}`;
    }
    if (route.page === 'orders') {
      const filtered = orders.filter((order) => !searchTerm || `${order.orderNumber} ${order.status} ${userById(order.studentId)?.firstName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));
      const statusFilter = filterValues['vendor-order-status'] || 'all';
      const visible = filtered.filter((order) => statusFilter === 'all' || order.status === statusFilter);
      return `${pageTitle('ORDER MANAGEMENT', 'Kitchen orders', 'Confirm new orders and keep students updated.')}<div class="toolbar"><label class="search-box"><span>⌕</span><input data-search placeholder="Search orders" value="${esc(searchTerm)}"></label><label class="compact-select"><span>Status</span><select id="vendor-order-status" data-rerender><option value="all">All statuses</option>${['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'rejected', 'cancelled'].map((status) => `<option value="${status}" ${filterValues['vendor-order-status'] === status ? 'selected' : ''}>${esc(statusLabel(status))}</option>`).join('')}</select></label></div><div id="vendor-orders-table">${vendorOrderTable(visible)}</div><div class="notice-card"><span>ⓘ</span><p>Orders move from <b>Pending → Confirmed → Preparing → Ready for pickup</b>. Once ready, riders can claim them or an administrator can assign a rider.</p></div>`;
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
    return `${pageTitle('YOUR BUSINESS', 'Earnings', 'A clear view of your delivered orders and vendor share.')}<div class="stats-grid four">${statCard('Delivered orders', String(delivered.length), 'All-time in this demo', '▤')}${statCard('Gross sales', money(totalSales), 'Before commission', '◉')}${statCard('Platform commission', money(commission), `${Math.round((vendor.commissionRate || 0.15) * 100)}% of item subtotal`, '↘')}${statCard('Your earnings', money(earnings), 'After platform commission', '↗')}</div><div class="panel"><div class="panel-heading"><div><span class="eyebrow">DELIVERED ORDERS</span><h2>Recent earnings activity</h2></div><span class="balance-chip">Current balance · ${money(vendor.currentBalance)}</span></div>${delivered.length ? `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Delivered</th><th>Subtotal</th><th>Commission</th><th>Your earnings</th></tr></thead><tbody>${delivered.map((order) => `<tr><td class="table-primary">${esc(order.orderNumber)}</td><td>${dateTime(order.createdAt)}</td><td>${money(order.subtotal)}</td><td>${money(order.commissionAmount)}</td><td class="table-amount">${money(order.vendorEarnings)}</td></tr>`).join('')}</tbody></table></div>` : emptyState('No delivered orders in the demo yet', 'Completed orders will be summarized here.')}</div>`;
  }

  function renderRider(route, user) {
    const rider = riderForUser(user);
    if (!rider) return `${pageTitle('RIDER WORKSPACE', 'Your rider profile is not set up', 'Ask an administrator to connect a rider profile to this account.')}`;
    const assigned = state.orders.filter((order) => order.riderId === rider.id && !['delivered', 'cancelled', 'rejected'].includes(order.status)).sort(byNewest);
    const available = state.orders.filter((order) => order.status === 'ready' && !order.riderId).sort(byNewest);
    const completed = state.orders.filter((order) => order.riderId === rider.id && order.status === 'delivered').sort(byNewest);
    if (route.page === 'home') {
      return `${pageTitle('RIDER OVERVIEW', `Hello, ${user.firstName}`, 'Ready when you are. Check the board for a delivery nearby.')}<section class="rider-availability ${rider.isAvailable ? 'availability-on' : 'availability-off'}"><div class="availability-orb">${rider.isAvailable ? '✓' : 'Ⅱ'}</div><div><span class="eyebrow">YOUR STATUS</span><h2>${rider.isAvailable ? 'You’re available for deliveries' : 'You’re currently offline'}</h2><p>${rider.isAvailable ? 'You can claim an order from the delivery board.' : 'Turn availability on when you’re ready to ride.'}</p></div><button class="button ${rider.isAvailable ? 'button-secondary' : 'button-primary'}" data-action="rider-availability">${rider.isAvailable ? 'Go offline' : 'Go online'}</button></section><div class="stats-grid three">${statCard('Active delivery', String(assigned.length), assigned.length ? 'Order assigned to you' : 'No active order', '▤')}${statCard('Completed deliveries', String(rider.totalDeliveries), 'Your campus delivery count', '✓')}${statCard('Current balance', money(rider.currentBalance), `Rating ★ ${Number(rider.rating).toFixed(1)}`, '↗')}</div><div class="delivery-board-preview"><div><span class="eyebrow">READY NEAR YOU</span><h2>Available orders</h2><p>Ready orders can be claimed while you’re online.</p></div><a class="button button-secondary" href="#rider/orders">Open delivery board →</a></div>${available.length ? renderRiderOrderCards(available.slice(0, 3), rider, false) : emptyState('No ready orders right now', 'Check back when a vendor marks an order ready.')}${assigned.length ? `<div class="section-heading compact-heading"><div><span class="eyebrow">YOUR CURRENT RUN</span><h2>Active delivery</h2></div><a class="text-link" href="#rider/orders">View board →</a></div>${renderRiderOrderCards(assigned, rider, true)}` : ''}`;
    }
    if (route.page === 'orders') {
      const visibleAvailable = rider.isAvailable ? available : [];
      return `${pageTitle('DELIVERY BOARD', 'Orders & deliveries', 'Claim ready orders and update the status of your assigned deliveries.')}<div class="notice-card"><span>ⓘ</span><p>Available orders are shown only while you are online. When delivered, your availability returns automatically.</p></div><section class="section-block"><div class="section-heading compact-heading"><div><span class="eyebrow">READY FOR PICKUP</span><h2>Available orders <span class="count-badge">${visibleAvailable.length}</span></h2></div><button class="availability-toggle ${rider.isAvailable ? 'toggle-on' : ''}" data-action="rider-availability"><i></i>${rider.isAvailable ? 'Online' : 'Offline'}</button></div>${visibleAvailable.length ? renderRiderOrderCards(visibleAvailable, rider, false) : emptyState(rider.isAvailable ? 'No ready orders right now' : 'You’re offline', rider.isAvailable ? 'New ready orders will appear here.' : 'Go online to browse available orders.', !rider.isAvailable ? '<button class="button button-primary" data-action="rider-availability">Go online</button>' : '')}</section><section class="section-block"><div class="section-heading compact-heading"><div><span class="eyebrow">ALREADY ASSIGNED</span><h2>Your active deliveries <span class="count-badge">${assigned.length}</span></h2></div></div>${assigned.length ? renderRiderOrderCards(assigned, rider, true) : emptyState('Nothing assigned to you', 'Claim a ready order to start your next delivery.')}</section><section class="section-block"><div class="section-heading compact-heading"><div><span class="eyebrow">COMPLETED</span><h2>Recent deliveries</h2></div><a class="text-link" href="#rider/earnings">View earnings →</a></div>${completed.length ? orderTable(completed.slice(0, 5), { audience: 'rider', compact: true }) : emptyState('No completed deliveries yet', 'Your completed deliveries will be listed here.')}</section>`;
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
      return `<article class="rider-order-card"><div class="rider-order-top"><span class="order-number">${esc(order.orderNumber)}</span>${statusPill(order.status)}</div><h3>${esc(vendor?.businessName || 'Campus vendor')}</h3><div class="delivery-route"><div><i class="route-dot route-pickup"></i><span><small>PICK UP FROM</small><b>${esc(vendor?.businessAddress || 'Campus vendor')}</b></span></div><div><i class="route-dot route-drop"></i><span><small>DELIVER TO</small><b>${esc(order.deliveryAddress)}</b></span></div></div><div class="rider-order-details"><span>Student · ${esc(customer ? `${customer.firstName} ${customer.lastName}` : 'Campus student')}</span><span>☎ ${esc(order.customerPhone)}</span></div><div class="rider-order-bottom"><span>◷ Placed ${dateTime(order.createdAt)}</span><strong>${money(order.totalAmount)}</strong></div>${action}</article>`;
    }).join('')}</div>`;
  }

  function renderRiderEarnings(rider, completed) {
    const total = completed.reduce((sum, order) => sum + order.riderEarnings, 0);
    const daily = new Map();
    completed.forEach((order) => {
      const day = new Date(order.createdAt).toLocaleDateString();
      daily.set(day, (daily.get(day) || 0) + order.riderEarnings);
    });
    return `${pageTitle('YOUR RIDES', 'Earnings & history', 'See delivery earnings and your completed campus runs.')}<div class="stats-grid three">${statCard('Total deliveries', String(rider.totalDeliveries), `Rating ★ ${Number(rider.rating).toFixed(1)}`, '✓')}${statCard('Earnings in demo', money(total), `${completed.length} completed orders`, '↗')}${statCard('Current balance', money(rider.currentBalance), 'Rider share of delivery fees', '◉')}</div><div class="panel"><div class="panel-heading"><div><span class="eyebrow">DELIVERY HISTORY</span><h2>Completed runs</h2></div></div>${completed.length ? `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Delivered</th><th>Vendor</th><th>Customer</th><th>Delivery earnings</th></tr></thead><tbody>${completed.map((order) => `<tr><td class="table-primary">${esc(order.orderNumber)}</td><td>${dateTime(order.deliveredAt || order.createdAt)}</td><td>${esc(vendorById(order.vendorId)?.businessName || 'Campus vendor')}</td><td>${esc(userById(order.studentId)?.firstName || 'Student')}</td><td class="table-amount">${money(order.riderEarnings)}</td></tr>`).join('')}</tbody></table></div>` : emptyState('No delivery history yet', 'Completed deliveries and daily totals will appear here.')}</div><div class="panel daily-breakdown"><span class="eyebrow">BY DELIVERY DAY</span><h2>Daily earnings</h2>${daily.size ? [...daily.entries()].map(([day, value]) => `<div class="summary-line"><span>${esc(day)}</span><b>${money(value)}</b></div>`).join('') : '<p class="muted">Your daily totals will appear after your first delivery.</p>'}</div>`;
  }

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
    return `${pageTitle('PLATFORM OVERVIEW', 'Operations dashboard', 'A quick pulse on your campus marketplace.')}<div class="stats-grid four">${statCard('Total users', String(state.users.length), `${state.users.filter((item) => item.isActive).length} active accounts`, '♙')}${statCard('Vendors', String(state.vendors.length), `${state.vendors.filter((item) => item.isOpen).length} open now`, '▦')}${statCard('Riders', String(state.riders.length), `${state.riders.filter((item) => item.isAvailable).length} available`, '♧')}${statCard('Orders in progress', String(active.length), 'Across all campus vendors', '▤')}</div><div class="admin-overview-grid"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ORDER FLOW</span><h2>Orders by status</h2></div><a class="text-link" href="#admin/orders">All orders →</a></div><div class="bar-chart">${counts.filter((entry) => entry.count || ['pending', 'ready', 'delivered'].includes(entry.status)).map((entry) => `<div class="bar-row"><span>${esc(statusLabel(entry.status))}</span><div class="bar-track"><i style="width:${Math.max(3, entry.count / maxCount * 100)}%"></i></div><b>${entry.count}</b></div>`).join('')}</div></section><section class="panel revenue-highlight"><span class="eyebrow">DELIVERED ORDER SALES</span><div class="revenue-value">${money(revenue)}</div><p>Delivered orders · platform fee total ${money(delivered.reduce((sum, order) => sum + order.commissionAmount, 0))}</p><a class="button button-light" href="#admin/reports">Open reports →</a><div class="revenue-decoration">↗</div></section></div><div class="section-heading compact-heading"><div><span class="eyebrow">LATEST ACTIVITY</span><h2>Recent orders</h2></div><a class="text-link" href="#admin/orders">Manage all orders →</a></div>${orderTable(latest, { audience: 'admin', compact: true })}<div class="quick-action-grid"><a class="quick-action" href="#admin/users"><span>♙</span><b>Manage accounts</b><small>Review active user accounts</small><i>→</i></a><a class="quick-action" href="#admin/vendors"><span>▦</span><b>Manage vendors</b><small>Create and review vendor profiles</small><i>→</i></a><a class="quick-action" href="#admin/riders"><span>♧</span><b>Manage riders</b><small>Review availability and deliveries</small><i>→</i></a></div>`;
  }

  function renderAdminUsers() {
    const users = state.users.filter((user) => {
      const match = `${user.firstName} ${user.lastName} ${user.phone} ${user.email} ${user.role}`.toLowerCase().includes(searchTerm.toLowerCase());
      const role = filterValues['user-role-filter'] || 'all';
      const active = filterValues['user-active-filter'] || 'all';
      return match && (role === 'all' || user.role === role) && (active === 'all' || String(user.isActive) === active);
    });
    return `${pageTitle('PLATFORM ACCESS', 'User accounts', 'Browse accounts across every role and manage access.')}<div class="toolbar"><label class="search-box"><span>⌕</span><input data-search placeholder="Search name, phone, email or role" value="${esc(searchTerm)}"></label><label class="compact-select"><span>Role</span><select id="user-role-filter" data-rerender><option value="all">All roles</option>${['student', 'vendor', 'rider', 'admin'].map((role) => `<option value="${role}" ${role === roleFilterValue() ? 'selected' : ''}>${esc(role)}</option>`).join('')}</select></label><label class="compact-select"><span>Access</span><select id="user-active-filter" data-rerender><option value="all">All accounts</option><option value="true" ${filterValues['user-active-filter'] === 'true' ? 'selected' : ''}>Active</option><option value="false" ${filterValues['user-active-filter'] === 'false' ? 'selected' : ''}>Deactivated</option></select></label></div><div class="table-wrap"><table><thead><tr><th>Account</th><th>Phone</th><th>Role</th><th>Created / ID</th><th>Access</th><th>Action</th></tr></thead><tbody>${users.map((item) => `<tr><td><div class="table-person">${avatar(item)}<span><b>${esc(item.firstName)} ${esc(item.lastName)}</b><small>${esc(item.email)}</small></span></div></td><td>${esc(item.phone)}</td><td><span class="role-tag role-${esc(item.role)}">${esc(item.role)}</span></td><td>${esc(item.studentId || `#${item.id}`)}</td><td>${item.isActive ? '<span class="access-label access-active">Active</span>' : '<span class="access-label access-inactive">Deactivated</span>'}</td><td>${item.id === 1 ? '<span class="muted">Protected</span>' : `<button class="text-button ${item.isActive ? 'danger-text' : ''}" data-action="toggle-user" data-id="${item.id}">${item.isActive ? 'Deactivate' : 'Reactivate'}</button>`}</td></tr>`).join('')}</tbody></table></div><p class="fine-print">Deactivated users cannot sign in to their local demo account.</p>`;
  }

  function renderAdminVendors() {
    const vendors = state.vendors.filter((vendor) => `${vendor.businessName} ${vendor.businessAddress}`.toLowerCase().includes(searchTerm.toLowerCase()));
    return `${pageTitle('MARKETPLACE', 'Campus vendors', 'Create vendor access and keep an eye on marketplace performance.')}<div class="toolbar"><label class="search-box"><span>⌕</span><input data-search placeholder="Search vendor or address" value="${esc(searchTerm)}"></label><button class="button button-primary" data-action="new-vendor">＋ Create vendor</button></div><div class="vendor-admin-grid">${vendors.map((vendor) => {
      const account = userById(vendor.userId);
      return `<article class="vendor-admin-card"><div class="vendor-admin-top"><div class="vendor-admin-logo">${vendorImage(vendor)}</div><div><h3>${esc(vendor.businessName)}</h3><span>${esc(account ? `${account.firstName} ${account.lastName}` : 'Marketplace listing')}</span></div>${vendor.isOpen ? '<span class="access-label access-active">Open</span>' : '<span class="access-label access-inactive">Closed</span>'}</div><p>${esc(vendor.description)}</p><div class="vendor-admin-metrics"><span><b>${vendor.totalOrders}</b><small>Orders</small></span><span><b>${money(vendor.totalRevenue)}</b><small>Gross sales</small></span><span><b>★ ${Number(vendor.rating).toFixed(1)}</b><small>${vendor.reviewCount} ratings</small></span></div><div class="vendor-admin-bottom"><span>⌖ ${esc(vendor.businessAddress)}</span>${account ? `<a href="#admin/users" class="text-link">Account #${account.id}</a>` : '<span class="muted">No login account</span>'}</div></article>`;
    }).join('')}</div>`;
  }

  function renderAdminRiders() {
    const riders = state.riders.filter((rider) => {
      const account = userById(rider.userId);
      const availability = filterValues['rider-availability-filter'] || 'all';
      return `${account?.firstName || ''} ${account?.lastName || ''} ${rider.vehicleNumber}`.toLowerCase().includes(searchTerm.toLowerCase()) && (availability === 'all' || String(rider.isAvailable) === availability);
    });
    return `${pageTitle('DELIVERY NETWORK', 'Campus riders', 'Create rider accounts and review delivery capacity.')}<div class="toolbar"><label class="search-box"><span>⌕</span><input data-search placeholder="Search rider or vehicle" value="${esc(searchTerm)}"></label><label class="compact-select"><span>Availability</span><select id="rider-availability-filter" data-rerender><option value="all">Everyone</option><option value="true" ${filterValues['rider-availability-filter'] === 'true' ? 'selected' : ''}>Available</option><option value="false" ${filterValues['rider-availability-filter'] === 'false' ? 'selected' : ''}>On delivery / offline</option></select></label><button class="button button-primary" data-action="new-rider">＋ Create rider</button></div><div class="table-wrap"><table><thead><tr><th>Rider</th><th>Vehicle</th><th>Status</th><th>Deliveries</th><th>Rating</th><th>Earnings</th></tr></thead><tbody>${riders.map((rider) => {
      const account = userById(rider.userId);
      return `<tr><td><div class="table-person">${avatar(account)}<span><b>${esc(account ? `${account.firstName} ${account.lastName}` : 'Unassigned rider')}</b><small>${esc(account?.phone || 'No account')}</small></span></div></td><td>${esc(rider.vehicleType)} · ${esc(rider.vehicleNumber)}</td><td>${rider.isAvailable ? '<span class="access-label access-active">Available</span>' : '<span class="access-label access-inactive">On delivery / offline</span>'}</td><td>${rider.totalDeliveries}</td><td>★ ${Number(rider.rating).toFixed(1)} <small>(${rider.reviewCount})</small></td><td class="table-amount">${money(rider.totalEarnings)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }

  function renderAdminOrders() {
    const orders = state.orders.filter((order) => {
      const statusFilter = filterValues['admin-order-status'] || 'all';
      const vendorFilter = filterValues['admin-order-vendor'] || 'all';
      const matchesSearch = `${order.orderNumber} ${userById(order.studentId)?.firstName || ''} ${vendorById(order.vendorId)?.businessName || ''}`.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch && (statusFilter === 'all' || order.status === statusFilter) && (vendorFilter === 'all' || String(order.vendorId) === vendorFilter);
    }).sort(byNewest);
    return `${pageTitle('ORDER OPERATIONS', 'All orders', 'Review campus-wide orders and assign ready deliveries.')}<div class="toolbar"><label class="search-box"><span>⌕</span><input data-search placeholder="Search order, student or vendor" value="${esc(searchTerm)}"></label><label class="compact-select"><span>Status</span><select id="admin-order-status" data-rerender><option value="all">All statuses</option>${['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled', 'rejected'].map((status) => `<option value="${status}" ${filterValues['admin-order-status'] === status ? 'selected' : ''}>${esc(statusLabel(status))}</option>`).join('')}</select></label><label class="compact-select"><span>Vendor</span><select id="admin-order-vendor" data-rerender><option value="all">All vendors</option>${state.vendors.map((vendor) => `<option value="${vendor.id}" ${String(vendor.id) === filterValues['admin-order-vendor'] ? 'selected' : ''}>${esc(vendor.businessName)}</option>`).join('')}</select></label></div>${orders.length ? `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Student</th><th>Vendor</th><th>Created</th><th>Status</th><th>Rider</th><th>Total</th><th>Actions</th></tr></thead><tbody>${orders.map((order) => {
      const student = userById(order.studentId);
      const rider = riderById(order.riderId);
      const riderUser = rider ? userById(rider.userId) : null;
      return `<tr><td><button class="table-primary text-button" data-action="order-detail" data-id="${order.id}">${esc(order.orderNumber)}</button></td><td>${esc(student ? `${student.firstName} ${student.lastName}` : 'Student')}</td><td>${esc(vendorById(order.vendorId)?.businessName || 'Vendor')}</td><td>${dateTime(order.createdAt)}</td><td>${statusPill(order.status)}</td><td>${esc(riderUser ? `${riderUser.firstName} ${riderUser.lastName}` : 'Unassigned')}</td><td class="table-amount">${money(order.totalAmount)}</td><td>${order.status === 'ready' && !order.riderId ? `<button class="text-button" data-action="assign-rider" data-id="${order.id}">Assign rider</button>` : `<button class="text-button" data-action="order-detail" data-id="${order.id}">Details</button>`}</td></tr>`;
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
    const statusCounts = statuses.map((status) => `<div class="status-count-row"><span>${statusPill(status)}</span><b>${reportOrders.filter((order) => order.status === status).length}</b></div>`).join('');
    return `${pageTitle('BUSINESS INTELLIGENCE', 'Reports', 'Operational snapshots for orders, vendors, riders, and users.')}<div class="toolbar"><label class="compact-select"><span>Summary period</span><select id="report-period" data-rerender><option value="daily" ${period === 'daily' ? 'selected' : ''}>Today</option><option value="weekly" ${period === 'weekly' ? 'selected' : ''}>This week</option><option value="monthly" ${period === 'monthly' ? 'selected' : ''}>This month</option><option value="yearly" ${period === 'yearly' ? 'selected' : ''}>This year</option></select></label><span class="fine-print">Local demo report · current browser data</span></div><div class="stats-grid three">${statCard('Delivered orders', String(delivered.length), 'Completed in this prototype', '✓')}${statCard('Gross sales', money(revenue), 'Delivered item subtotal', '◉')}${statCard('Platform commission', money(commission), 'Commission on delivered orders', '↗')}</div><div class="admin-overview-grid"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ORDER STATUS</span><h2>${esc(period[0].toUpperCase() + period.slice(1))} summary</h2></div></div><div class="status-count-list">${statusCounts}</div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">VENDOR PERFORMANCE</span><h2>Marketplace leaders</h2></div></div>${state.vendors.slice().sort((a, b) => b.totalOrders - a.totalOrders).map((vendor) => `<div class="performance-row"><div class="vendor-small-logo">${vendorImage(vendor)}</div><div><b>${esc(vendor.businessName)}</b><small>${vendor.totalOrders} lifetime orders · ★ ${Number(vendor.rating).toFixed(1)}</small></div><strong>${money(vendor.totalRevenue)}</strong></div>`).join('')}</section></div><div class="admin-overview-grid"><section class="panel"><span class="eyebrow">RIDER PERFORMANCE</span><h2>Delivery network</h2>${state.riders.map((rider) => `<div class="performance-row">${avatar(userById(rider.userId))}<div><b>${esc(userById(rider.userId)?.firstName || 'Rider')} ${esc(userById(rider.userId)?.lastName || '')}</b><small>${rider.totalDeliveries} deliveries · ★ ${Number(rider.rating).toFixed(1)}</small></div><strong>${money(rider.totalEarnings)}</strong></div>`).join('')}</section><section class="panel"><span class="eyebrow">DAILY REVENUE</span><h2>Delivered sales by day</h2>${daily.size ? [...daily.entries()].map(([day, value]) => `<div class="summary-line"><span>${esc(day)}</span><b>${money(value)}</b></div>`).join('') : '<p class="muted">Delivered order revenue will appear here.</p>'}</section></div>`;
  }

  function renderProfile(user) {
    const vendor = vendorForUser(user);
    const rider = riderForUser(user);
    const addresses = state.addresses.filter((address) => address.userId === user.id);
    const vendorForm = user.role === 'vendor' ? `<div class="panel"><span class="eyebrow">BUSINESS DETAILS</span><h2>Vendor profile</h2><form data-form="vendor-profile" class="form-stack profile-form"><label>Business name<input name="businessName" required value="${esc(vendor?.businessName || '')}"></label><label>Business address<input name="businessAddress" required value="${esc(vendor?.businessAddress || '')}"></label><div class="form-row"><label>Business phone<input name="businessPhone" value="${esc(vendor?.phone || '')}"></label><label>Delivery radius (km)<input name="deliveryRadius" type="number" min="1" step="0.5" value="${vendor?.deliveryRadius || 5}"></label></div><div class="form-row"><label>Minimum order (ETB)<input name="minimumOrder" type="number" min="0" step="1" value="${vendor?.minimumOrder || 0}"></label><label>Average prep time (min)<input name="averagePrepTime" type="number" min="1" value="${vendor?.averagePrepTime || 15}"></label></div><label>Description<textarea name="description" rows="3">${esc(vendor?.description || '')}</textarea></label><label>Logo image<input name="logoFile" type="file" accept="image/*"><small>Stored locally in this browser for the prototype.</small></label><button class="button button-primary" type="submit">Save business profile</button></form></div>` : '';
    const riderForm = user.role === 'rider' ? `<div class="panel"><span class="eyebrow">RIDER DETAILS</span><h2>Delivery profile</h2><form data-form="rider-profile" class="form-stack profile-form"><div class="form-row"><label>Vehicle number<input name="vehicleNumber" value="${esc(rider?.vehicleNumber || '')}"></label><label>Vehicle type<input name="vehicleType" value="${esc(rider?.vehicleType || '')}"></label></div><div class="form-row"><label>Current latitude<input name="latitude" type="number" step="any" value="${rider?.currentLatitude || ''}" placeholder="Enter coordinates manually"></label><label>Current longitude<input name="longitude" type="number" step="any" value="${rider?.currentLongitude || ''}" placeholder="Enter coordinates manually"></label></div><small>Location services are not used; coordinates remain in local demo data.</small><button class="button button-primary" type="submit">Save rider profile</button></form></div>` : '';
    const addressPanel = user.role === 'student' ? `<div class="panel"><div class="panel-heading"><div><span class="eyebrow">DELIVERY DESTINATIONS</span><h2>Saved addresses</h2></div><button class="button button-secondary button-small" data-action="new-address">＋ Add address</button></div>${addresses.length ? addresses.map((address) => `<div class="address-row"><div class="address-pin">⌖</div><div><strong>${esc(address.addressLine1)}</strong><small>${esc(address.addressLine2 || '')} ${address.isDefault ? ' · Default address' : ''}</small><span>${esc(address.addressType || 'campus')}</span></div><button class="icon-button" data-action="delete-address" data-id="${address.id}" aria-label="Delete address">×</button></div>`).join('') : '<p class="muted">Add an address to make checkout quicker.</p>'}</div>` : '';
    return `${pageTitle('ACCOUNT', 'Profile & settings', 'Manage your account details and campus preferences.')}<div class="profile-layout"><section class="profile-main"><div class="panel"><div class="profile-intro">${avatar(user, 'avatar-large')}<div><span class="eyebrow">${esc(user.role)} ACCOUNT</span><h2>${esc(user.firstName)} ${esc(user.lastName)}</h2><p>${esc(user.email)}</p></div><label class="button button-secondary button-small upload-label">Change photo<input type="file" accept="image/*" data-upload-avatar hidden></label></div><form data-form="profile" class="form-stack profile-form"><div class="form-row"><label>First name<input name="firstName" required value="${esc(user.firstName)}"></label><label>Last name<input name="lastName" required value="${esc(user.lastName)}"></label></div><div class="form-row"><label>Phone number<input name="phone" required value="${esc(user.phone)}"></label><label>Email address<input value="${esc(user.email)}" disabled><small>Email is fixed for this demo account.</small></label></div>${user.role === 'student' ? `<label>Student ID<input value="${esc(user.studentId || '')}" disabled></label>` : ''}<button class="button button-primary" type="submit">Save profile</button></form></div>${vendorForm}${riderForm}${addressPanel}<div class="panel"><span class="eyebrow">ACCOUNT SECURITY</span><h2>Change password</h2><form data-form="change-password" class="form-stack profile-form"><label>Current password<input name="oldPassword" type="password" required></label><label>New password<input name="newPassword" type="password" minlength="6" required><small>Use at least 6 characters.</small></label><button class="button button-secondary" type="submit">Update password</button></form></div></section><aside class="profile-aside"><div class="profile-summary-card"><span class="eyebrow eyebrow-light">YOUR CAMPUSBITE ACCOUNT</span><h2>${esc(user.role[0].toUpperCase() + user.role.slice(1))} workspace</h2><p>Your prototype data is saved in this browser on this device. There is no server account.</p><div class="account-detail"><span>Account ID</span><b>#${user.id}</b></div><div class="account-detail"><span>Access</span><b>${user.isActive ? 'Active' : 'Deactivated'}</b></div></div><div class="notice-card"><span>ⓘ</span><p>This is a local demo. Passwords and sample data are stored in your browser and are not suitable for real accounts.</p></div></aside></div>`;
  }

  function renderNotifications(user) {
    const list = state.notifications.filter((item) => item.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `${pageTitle('UPDATES', 'Notifications', 'Order and account updates for your workspace.')}<div class="toolbar"><span class="result-count">${unreadCount(user.id)} unread</span>${unreadCount(user.id) ? '<button class="button button-secondary button-small" data-action="mark-all-read">Mark all as read</button>' : ''}</div><div class="notification-list">${list.length ? list.map((item) => `<article class="notification-card ${item.isRead ? '' : 'notification-unread'}"><span class="notification-symbol">${item.type === 'order_update' || item.type === 'new_order' ? '▤' : '✦'}</span><div><div class="notification-title-row"><h3>${esc(item.title)}</h3>${item.isRead ? '' : '<span class="unread-dot"></span>'}</div><p>${esc(item.message)}</p><small>${dateTime(item.createdAt)}</small></div><div class="notification-actions">${item.referenceId ? `<button class="text-button" data-action="notification-order" data-id="${esc(item.referenceId)}">View order</button>` : ''}${item.isRead ? '' : `<button class="text-button" data-action="mark-read" data-id="${item.id}">Mark read</button>`}</div></article>`).join('') : emptyState('All caught up', 'New order and account updates will appear here.')}</div>`;
  }

  function openDialog(content) {
    dialog.innerHTML = `<button class="dialog-close" data-action="close-dialog" aria-label="Close">×</button>${content}`;
    if (!dialog.open) dialog.showModal();
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
    dialog.innerHTML = '';
  }

  function openNewMenuItem(item = null) {
    const isEdit = Boolean(item);
    openDialog(`<span class="eyebrow">${isEdit ? 'EDIT MENU' : 'KITCHEN MENU'}</span><h2>${isEdit ? 'Update dish' : 'Add a menu item'}</h2><form data-form="menu-item" class="form-stack modal-form"><input type="hidden" name="itemId" value="${item?.id || ''}"><label>Dish name<input name="name" required value="${esc(item?.name || '')}"></label><label>Category<input name="category" required value="${esc(item?.category || '')}" placeholder="e.g. Brunch, Drinks"></label><label>Description<textarea name="description" rows="2">${esc(item?.description || '')}</textarea></label><div class="form-row"><label>Price (ETB)<input name="price" type="number" min="0" step="0.01" required value="${item?.price ?? ''}"></label><label>Discount price <span class="optional">Optional</span><input name="discountPrice" type="number" min="0" step="0.01" value="${item?.discountPrice ?? ''}"></label></div><div class="form-row"><label>Preparation (min)<input name="preparationTime" type="number" min="1" value="${item?.preparationTime || 15}"></label><label>Calories<input name="calories" type="number" min="0" value="${item?.calories || 0}"></label></div><div class="form-row"><label class="check-label"><input name="isVegetarian" type="checkbox" ${item?.isVegetarian ? 'checked' : ''}><span>Vegetarian</span></label><label class="check-label"><input name="isSpicy" type="checkbox" ${item?.isSpicy ? 'checked' : ''}><span>Spicy</span></label></div><button class="button button-primary button-full" type="submit">${isEdit ? 'Save changes' : 'Add dish'}</button></form>`);
  }

  function openCreateVendor() {
    openDialog(`<span class="eyebrow">MARKETPLACE ACCESS</span><h2>Create a vendor account</h2><form data-form="admin-vendor" class="form-stack modal-form"><div class="form-row"><label>First name<input name="firstName" required></label><label>Last name<input name="lastName" required></label></div><label>Business name<input name="businessName" required></label><label>Business address<input name="businessAddress" required></label><div class="form-row"><label>Phone number<input name="phone" type="tel" required></label><label>Email <span class="optional">Optional</span><input name="email" type="email"></label></div><label>Temporary password<input name="password" type="password" minlength="6" required></label><div class="form-row"><label>Commission rate (%)<input name="commissionRate" type="number" min="0" max="100" value="15"></label><label>Minimum order (ETB)<input name="minimumOrder" type="number" min="0" value="0"></label></div><button class="button button-primary button-full" type="submit">Create vendor account</button></form>`);
  }

  function openCreateRider() {
    openDialog(`<span class="eyebrow">DELIVERY NETWORK</span><h2>Create a rider account</h2><form data-form="admin-rider" class="form-stack modal-form"><div class="form-row"><label>First name<input name="firstName" required></label><label>Last name<input name="lastName" required></label></div><div class="form-row"><label>Phone number<input name="phone" type="tel" required></label><label>Email <span class="optional">Optional</span><input name="email" type="email"></label></div><label>Temporary password<input name="password" type="password" minlength="6" required></label><div class="form-row"><label>Vehicle number<input name="vehicleNumber" required></label><label>Vehicle type<input name="vehicleType" required placeholder="Bike, scooter, car"></label></div><button class="button button-primary button-full" type="submit">Create rider account</button></form>`);
  }

  function openNewAddress() {
    openDialog(`<span class="eyebrow">DELIVERY DESTINATION</span><h2>Add an address</h2><form data-form="address" class="form-stack modal-form"><label>Address / landmark<input name="addressLine1" required placeholder="Residence Hall A"></label><label>Room or extra detail<input name="addressLine2" placeholder="Room 214"></label><div class="form-row"><label>Latitude <span class="optional">Optional</span><input name="latitude" type="number" step="any"></label><label>Longitude <span class="optional">Optional</span><input name="longitude" type="number" step="any"></label></div><label>Address type<select name="addressType"><option value="dorm">Dorm</option><option value="home">Home</option><option value="other">Other</option></select></label><label class="check-label"><input name="isDefault" type="checkbox"><span>Make this my default address</span></label><button class="button button-primary button-full" type="submit">Save address</button></form>`);
  }

  function openRateOrder(order) {
    openDialog(`<span class="eyebrow">YOUR FEEDBACK</span><h2>Rate your order</h2><p class="muted">${esc(order.orderNumber)} · ${esc(vendorById(order.vendorId)?.businessName || '')}</p><form data-form="rate-order" class="form-stack modal-form"><input type="hidden" name="orderId" value="${order.id}"><label>Rating<select name="rating" required><option value="5">★★★★★ — Loved it</option><option value="4">★★★★☆ — Really good</option><option value="3">★★★☆☆ — It was okay</option><option value="2">★★☆☆☆ — Could be better</option><option value="1">★☆☆☆☆ — Not for me</option></select></label><label>Comment <span class="optional">Optional</span><textarea name="comment" rows="3" maxlength="500" placeholder="Tell us what you thought"></textarea></label><button class="button button-primary button-full" type="submit">Submit review</button></form>`);
  }

  function openOrderDetail(order) {
    const vendor = vendorById(order.vendorId);
    const student = userById(order.studentId);
    const rider = riderById(order.riderId);
    const riderUser = rider ? userById(rider.userId) : null;
    openDialog(`<span class="eyebrow">ORDER DETAILS</span><div class="dialog-title-row"><h2>${esc(order.orderNumber)}</h2>${statusPill(order.status)}</div><div class="detail-grid"><div><small>STUDENT</small><b>${esc(student ? `${student.firstName} ${student.lastName}` : 'Student')}</b><span>${esc(order.customerPhone)}</span></div><div><small>VENDOR</small><b>${esc(vendor?.businessName || 'Vendor')}</b><span>${esc(vendor?.businessAddress || '')}</span></div><div><small>RIDER</small><b>${esc(riderUser ? `${riderUser.firstName} ${riderUser.lastName}` : 'Not assigned')}</b><span>${esc(riderUser?.phone || '')}</span></div><div><small>DELIVERY ADDRESS</small><b>${esc(order.deliveryAddress)}</b><span>Block ${esc(order.deliveryBlock)} · Room ${esc(order.deliveryDorm)}</span></div></div><div class="detail-items">${order.items.map((item) => `<div class="summary-line"><span>${esc(item.name)} × ${item.quantity}</span><b>${money(item.subtotal)}</b></div>`).join('')}</div><div class="summary-total"><span>${esc(order.paymentMethod)} · ${esc(order.paymentStatus)}</span><strong>${money(order.totalAmount)}</strong></div><div class="timeline compact-timeline">${(order.timeline || []).map((item) => `<div class="timeline-item"><span class="timeline-dot"></span><div><strong>${esc(statusLabel(item.status))}</strong><small>${esc(item.note || '')}</small><time>${dateTime(item.at)}</time></div></div>`).join('')}</div>`);
  }

  function addNotification(userId, title, message, type = 'order_update', referenceId = '') {
    if (!userId) return;
    state.notifications.unshift({
      id: Date.now() + Math.floor(Math.random() * 1000),
      userId,
      title,
      message,
      type,
      referenceId: String(referenceId || ''),
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  function notifyAdmins(title, message, referenceId = '') {
    state.users.filter((user) => user.role === 'admin').forEach((user) => addNotification(user.id, title, message, 'admin_notification', referenceId));
  }

  function actorOrder(order, role, user) {
    if (role === 'admin') return true;
    if (role === 'student') return order.studentId === user.id;
    if (role === 'vendor') return order.vendorId === vendorForUser(user)?.id;
    if (role === 'rider') return order.riderId === riderForUser(user)?.id;
    return false;
  }

  function setOrderStatus(order, status, note) {
    const now = new Date().toISOString();
    order.status = status;
    order.updatedAt = now;
    order.timeline = order.timeline || [];
    order.timeline.push({ status, at: now, note });
    const vendor = vendorById(order.vendorId);
    const student = userById(order.studentId);
    const rider = riderById(order.riderId);
    const riderUser = rider ? userById(rider.userId) : null;
    if (student) addNotification(student.id, `Order ${statusLabel(status).toLowerCase()}`, `${order.orderNumber} is now ${statusLabel(status).toLowerCase()}.`, 'order_update', order.id);
    if (vendor?.userId) addNotification(vendor.userId, 'Order update', `${order.orderNumber} status: ${statusLabel(status)}.`, 'order_update', order.id);
    if (riderUser) addNotification(riderUser.id, 'Delivery update', `${order.orderNumber} status: ${statusLabel(status)}.`, 'order_update', order.id);
    if (['delivered', 'cancelled', 'rejected'].includes(status)) notifyAdmins(`Order ${statusLabel(status).toLowerCase()}`, `${order.orderNumber} has been ${statusLabel(status).toLowerCase()}.`, order.id);
    if (status === 'delivered') {
      if (vendor) {
        vendor.totalOrders = (vendor.totalOrders || 0) + 1;
        vendor.totalRevenue = (vendor.totalRevenue || 0) + order.subtotal;
        vendor.totalEarnings = (vendor.totalEarnings || 0) + order.vendorEarnings;
        vendor.currentBalance = (vendor.currentBalance || 0) + order.vendorEarnings;
      }
      if (student) {
        student.totalOrders = (student.totalOrders || 0) + 1;
        student.totalSpent = (student.totalSpent || 0) + order.totalAmount;
      }
      if (rider) {
        order.deliveredAt = now;
        rider.isAvailable = true;
        rider.totalDeliveries = (rider.totalDeliveries || 0) + 1;
        rider.totalEarnings = (rider.totalEarnings || 0) + order.riderEarnings;
        rider.currentBalance = (rider.currentBalance || 0) + order.riderEarnings;
      }
    }
    if (status === 'picked_up') order.pickedUpAt = now;
    if (status === 'cancelled' || status === 'rejected') order.cancelledAt = now;
    persist();
  }

  function transitionOrder(order, requestedStatus) {
    const user = currentUser();
    if (!user || !actorOrder(order, user.role, user)) {
      toast('You do not have permission to update this order.', 'error');
      return false;
    }
    const transitions = {
      pending: ['confirmed', 'rejected', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready', 'cancelled'],
      ready: ['picked_up'],
      picked_up: ['delivered']
    };
    const permitted = {
      vendor: ['confirmed', 'preparing', 'ready', 'rejected'],
      rider: ['picked_up', 'delivered'],
      admin: ['confirmed', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled', 'rejected']
    };
    if (!(transitions[order.status] || []).includes(requestedStatus) || !(permitted[user.role] || []).includes(requestedStatus)) {
      toast('That status change is not allowed for this order.', 'error');
      return false;
    }
    const notes = {
      confirmed: 'Vendor confirmed the order',
      preparing: 'Kitchen started preparing',
      ready: 'Order ready for pickup',
      picked_up: 'Rider picked up the order',
      delivered: 'Order delivered',
      rejected: 'Vendor rejected the order',
      cancelled: 'Order cancelled'
    };
    setOrderStatus(order, requestedStatus, notes[requestedStatus] || statusLabel(requestedStatus));
    return true;
  }

  function handleClick(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    const user = currentUser();
    const order = state.orders.find((item) => item.id === Number(id));

    if (action === 'logout') {
      state.sessionUserId = null;
      persist();
      searchTerm = '';
      location.hash = '#landing';
      toast('You have signed out.');
    } else if (action === 'reset-demo') {
      if (window.confirm('Reset all local demo changes and restore the sample accounts?')) {
        localStorage.removeItem(STORE_KEY);
        location.reload();
      }
    } else if (action === 'go-profile') {
      location.hash = `#${user?.role || 'login'}/profile`;
    } else if (action === 'add-cart') {
      const item = state.menuItems.find((entry) => entry.id === Number(id));
      if (!item || !item.isAvailable) return toast('This menu item is currently unavailable.', 'error');
      const vendor = vendorById(item.vendorId);
      if (!vendor?.isOpen) return toast('This vendor is currently closed.', 'error');
      if (state.cart.vendorId && state.cart.vendorId !== vendor.id) {
        if (!window.confirm('Your cart has items from another vendor. Clear the cart and add this item?')) return;
        state.cart.items = [];
      }
      state.cart.vendorId = vendor.id;
      const existing = state.cart.items.find((entry) => entry.menuItemId === item.id);
      if (existing) existing.quantity += 1;
      else state.cart.items.push({ menuItemId: item.id, vendorId: vendor.id, name: item.name, quantity: 1, price: item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price, isVegetarian: item.isVegetarian, specialInstructions: '' });
      persist();
      toast(`${item.name} added to your cart.`);
      render();
    } else if (action === 'cart-quantity') {
      const line = state.cart.items.find((entry) => entry.menuItemId === Number(id));
      if (line) line.quantity += Number(target.dataset.step);
      state.cart.items = state.cart.items.filter((entry) => entry.quantity > 0);
      if (!state.cart.items.length) state.cart.vendorId = null;
      persist();
      render();
    } else if (action === 'remove-cart') {
      state.cart.items = state.cart.items.filter((entry) => entry.menuItemId !== Number(id));
      if (!state.cart.items.length) state.cart.vendorId = null;
      persist();
      render();
    } else if (action === 'clear-cart') {
      state.cart = { vendorId: null, items: [] };
      persist();
      render();
      toast('Your cart has been cleared.');
    } else if (action === 'vendor-open') {
      const vendor = vendorForUser(user);
      if (vendor) {
        vendor.isOpen = !vendor.isOpen;
        persist();
        render();
        toast(vendor.isOpen ? 'Your kitchen is open for orders.' : 'Your kitchen is now closed.');
      }
    } else if (action === 'menu-availability') {
      const item = state.menuItems.find((entry) => entry.id === Number(id));
      if (item && item.vendorId === vendorForUser(user)?.id) {
        item.isAvailable = !item.isAvailable;
        persist();
        render();
        toast(`${item.name} is ${item.isAvailable ? 'available' : 'hidden'}.`);
      }
    } else if (action === 'vendor-status' && order && user?.role === 'vendor') {
      const next = target.dataset.next;
      if (next === 'rejected' && !window.confirm(`Decline order ${order.orderNumber}?`)) return;
      if (transitionOrder(order, next)) {
        render();
        toast(next === 'rejected' ? 'Order declined.' : `Order ${statusLabel(next).toLowerCase()}.`);
      }
    } else if (action === 'new-menu-item') {
      if (user?.role === 'vendor') openNewMenuItem();
    } else if (action === 'edit-menu-item') {
      const item = state.menuItems.find((entry) => entry.id === Number(id));
      if (item && item.vendorId === vendorForUser(user)?.id) openNewMenuItem(item);
    } else if (action === 'delete-menu-item') {
      const item = state.menuItems.find((entry) => entry.id === Number(id));
      if (item && item.vendorId === vendorForUser(user)?.id && window.confirm(`Delete "${item.name}" from your menu?`)) {
        state.menuItems = state.menuItems.filter((entry) => entry.id !== item.id);
        state.cart.items = state.cart.items.filter((entry) => entry.menuItemId !== item.id);
        persist();
        render();
        toast('Menu item deleted.');
      }
    } else if (action === 'rider-availability') {
      const rider = riderForUser(user);
      if (rider) {
        rider.isAvailable = !rider.isAvailable;
        persist();
        render();
        toast(rider.isAvailable ? 'You are now online.' : 'You are now offline.');
      }
    } else if (action === 'claim-order') {
      const rider = riderForUser(user);
      if (!rider?.isAvailable) return toast('Go online before claiming an order.', 'error');
      if (order?.status !== 'ready' || order.riderId) return toast('This order is no longer available.', 'error');
      order.riderId = rider.id;
      rider.isAvailable = false;
      const vendor = vendorById(order.vendorId);
      if (vendor?.userId) addNotification(vendor.userId, 'Rider assigned', `A rider claimed ${order.orderNumber}.`, 'rider_assigned', order.id);
      addNotification(order.studentId, 'Rider assigned', `A rider is on the way for ${order.orderNumber}.`, 'rider_assigned', order.id);
      notifyAdmins('Rider assigned', `${order.orderNumber} was claimed by a campus rider.`, order.id);
      persist();
      render();
      toast('Delivery claimed. Ride safely!');
    } else if (action === 'pickup-order' && order) {
      if (order.status === 'ready' && transitionOrder(order, 'picked_up')) {
        render();
        toast('Pickup confirmed. Have a safe delivery!');
      }
    } else if (action === 'deliver-order' && order) {
      if (order.status === 'picked_up' && transitionOrder(order, 'delivered')) {
        render();
        toast('Delivery completed. Your earnings have been updated.');
      }
    } else if (action === 'cancel-order' && order) {
      if (user?.role !== 'student' || order.studentId !== user.id || !['pending', 'confirmed'].includes(order.status)) return toast('This order can no longer be cancelled.', 'error');
      if (window.confirm(`Cancel ${order.orderNumber}?`)) {
        transitionOrder(order, 'cancelled');
        render();
        toast('Order cancelled.');
      }
    } else if (action === 'rate-order' && order) {
      if (user?.role === 'student' && order.studentId === user.id && order.status === 'delivered' && !order.review) openRateOrder(order);
    } else if (action === 'order-detail' && order) {
      if (actorOrder(order, user?.role, user)) openOrderDetail(order);
    } else if (action === 'toggle-user') {
      if (user?.role !== 'admin') return;
      const account = userById(id);
      if (account && account.id !== user.id) {
        account.isActive = !account.isActive;
        persist();
        render();
        toast(`${account.firstName}'s account is ${account.isActive ? 'active' : 'deactivated'}.`);
      }
    } else if (action === 'new-vendor') {
      if (user?.role === 'admin') openCreateVendor();
    } else if (action === 'new-rider') {
      if (user?.role === 'admin') openCreateRider();
    } else if (action === 'assign-rider' && order && user?.role === 'admin') {
      openAssignRider(order);
    } else if (action === 'new-address') {
      if (user?.role === 'student') openNewAddress();
    } else if (action === 'delete-address') {
      const address = state.addresses.find((entry) => entry.id === Number(id) && entry.userId === user?.id);
      if (address && window.confirm('Remove this saved address?')) {
        state.addresses = state.addresses.filter((entry) => entry.id !== address.id);
        if (address.isDefault) {
          const next = state.addresses.find((entry) => entry.userId === user.id);
          if (next) next.isDefault = true;
        }
        persist();
        render();
        toast('Address removed.');
      }
    } else if (action === 'mark-read') {
      const notification = state.notifications.find((entry) => entry.id === Number(id) && entry.userId === user?.id);
      if (notification) {
        notification.isRead = true;
        persist();
        render();
      }
    } else if (action === 'mark-all-read') {
      state.notifications.filter((entry) => entry.userId === user?.id).forEach((entry) => { entry.isRead = true; });
      persist();
      render();
      toast('All notifications marked as read.');
    } else if (action === 'notification-order') {
      const refOrder = state.orders.find((entry) => entry.id === Number(id));
      if (refOrder && actorOrder(refOrder, user?.role, user)) {
        if (user.role === 'student') location.hash = `#student/orders/${refOrder.id}`;
        else openOrderDetail(refOrder);
      }
    } else if (action === 'close-dialog') {
      closeDialog();
    } else if (action === 'student-order-filter') {
      const mode = target.dataset.filter;
      const list = studentOrders(user.id).filter((item) => mode === 'all' || (mode === 'active' ? !['delivered', 'cancelled', 'rejected'].includes(item.status) : item.status === mode));
      const container = document.getElementById('student-order-list');
      if (container) container.innerHTML = orderTable(list, { audience: 'student' });
      target.parentElement.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('is-selected', chip === target));
    }
  }

  function openAssignRider(order) {
    const riders = state.riders.filter((rider) => rider.isAvailable);
    openDialog(`<span class="eyebrow">DELIVERY ASSIGNMENT</span><h2>Assign a campus rider</h2><p class="muted">${esc(order.orderNumber)} · ${esc(vendorById(order.vendorId)?.businessName || '')}</p>${riders.length ? `<form data-form="assign-rider" class="form-stack modal-form"><input type="hidden" name="orderId" value="${order.id}"><label>Available rider<select name="riderId" required>${riders.map((rider) => `<option value="${rider.id}">${esc(`${userById(rider.userId)?.firstName || 'Rider'} ${userById(rider.userId)?.lastName || ''}`)} · ${esc(rider.vehicleType)} · ${esc(rider.vehicleNumber)}</option>`).join('')}</select></label><button type="submit" class="button button-primary button-full">Assign rider</button></form>` : emptyState('No riders available', 'A rider must be online before they can be assigned.')}`);
  }

  document.addEventListener('click', handleClick);

  function formObject(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  function uniquePhone(phone, exceptId = null) {
    return !state.users.some((user) => user.phone === phone && user.id !== exceptId);
  }

  function createUser(fields, role) {
    const id = state.nextUserId++;
    const email = fields.email?.trim() || `${fields.phone.replace(/\D/g, '')}@${role}.campusbite.test`;
    const user = {
      id,
      firstName: fields.firstName.trim(),
      lastName: fields.lastName.trim(),
      email,
      phone: fields.phone.trim(),
      password: fields.password,
      role,
      isActive: true
    };
    state.users.push(user);
    return user;
  }

  function createAddress(ownerId, fields) {
    const address = {
      id: Date.now(),
      userId: ownerId,
      addressLine1: fields.addressLine1.trim(),
      addressLine2: fields.addressLine2.trim(),
      city: '',
      state: '',
      postalCode: '',
      country: '',
      latitude: fields.latitude ? Number(fields.latitude) : 0,
      longitude: fields.longitude ? Number(fields.longitude) : 0,
      isDefault: Boolean(fields.isDefault),
      addressType: fields.addressType || 'other'
    };
    if (address.isDefault) state.addresses.filter((entry) => entry.userId === ownerId).forEach((entry) => { entry.isDefault = false; });
    if (!state.addresses.some((entry) => entry.userId === ownerId)) address.isDefault = true;
    state.addresses.push(address);
    return address;
  }

  function handleSubmit(event) {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const type = form.dataset.form;
    const fields = formObject(form);
    const user = currentUser();

    if (type === 'login') {
      const account = state.users.find((entry) => entry.phone === fields.phone.trim() && entry.password === fields.password);
      if (!account) return toast('Phone number or password is incorrect.', 'error');
      if (!account.isActive) return toast('This account is deactivated. Contact an administrator.', 'error');
      state.sessionUserId = account.id;
      persist();
      searchTerm = '';
      location.hash = `#${account.role}/home`;
      toast(`Welcome back, ${account.firstName}.`);
      return;
    }

    if (type === 'register') {
      if (!uniquePhone(fields.phone.trim())) return toast('An account with that phone number already exists.', 'error');
      if (state.users.some((entry) => entry.studentId?.toLowerCase() === fields.studentId.trim().toLowerCase())) return toast('That student ID is already registered.', 'error');
      const account = createUser(fields, 'student');
      account.studentId = fields.studentId.trim();
      account.totalOrders = 0;
      account.totalSpent = 0;
      state.sessionUserId = account.id;
      persist();
      location.hash = '#student/home';
      toast('Your student account is ready.');
      return;
    }

    if (!user) {
      location.hash = '#login';
      return;
    }

    if (type === 'checkout') {
      if (user.role !== 'student') return toast('Only student accounts can place orders.', 'error');
      const cart = state.cart.items;
      const vendor = vendorById(state.cart.vendorId);
      if (!cart.length || !vendor || !vendor.isOpen) return toast('Your vendor or cart is no longer available.', 'error');
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      if (subtotal < (vendor.minimumOrder || 0)) return toast(`This vendor has a ${money(vendor.minimumOrder)} minimum order.`, 'error');
      const serviceFee = subtotal * SERVICE_FEE_RATE;
      const commissionAmount = subtotal * (vendor.commissionRate ?? 0.15);
      const orderId = state.nextOrderId++;
      const orderNumber = `CB-${new Date().getFullYear()}-${String(orderId).padStart(4, '0')}`;
      const order = {
        id: orderId,
        orderNumber,
        studentId: user.id,
        vendorId: vendor.id,
        riderId: null,
        status: 'pending',
        subtotal,
        deliveryFee: DELIVERY_FEE,
        serviceFee,
        totalAmount: subtotal + DELIVERY_FEE + serviceFee,
        commissionAmount,
        vendorEarnings: subtotal - commissionAmount,
        riderEarnings: DELIVERY_FEE * RIDER_EARNINGS_RATE,
        deliveryAddress: fields.deliveryAddress.trim(),
        deliveryBlock: fields.deliveryBlock.trim(),
        deliveryDorm: fields.deliveryDorm.trim(),
        customerPhone: fields.customerPhone.trim(),
        customerIdNumber: fields.customerIdNumber.trim(),
        specialInstructions: fields.specialInstructions.trim(),
        deliveryLat: fields.latitude ? Number(fields.latitude) : 0,
        deliveryLng: fields.longitude ? Number(fields.longitude) : 0,
        paymentMethod: fields.paymentMethod,
        paymentStatus: 'pending',
        createdAt: new Date().toISOString(),
        items: cart.map((line) => ({ menuItemId: line.menuItemId, name: line.name, quantity: line.quantity, unitPrice: line.price, subtotal: line.price * line.quantity })),
        timeline: [{ status: 'pending', at: new Date().toISOString(), note: 'Order placed' }],
        review: null
      };
      state.orders.push(order);
      state.cart = { vendorId: null, items: [] };
      addNotification(vendor.userId, 'New order received', `Order ${order.orderNumber} is waiting for your confirmation.`, 'new_order', order.id);
      addNotification(user.id, 'Order placed', `Your order ${order.orderNumber} has been placed successfully.`, 'order_placed', order.id);
      notifyAdmins('New order placed', `${order.orderNumber} has been placed.`, order.id);
      if (fields.saveAddress) {
        const duplicate = state.addresses.find((address) => address.userId === user.id && address.addressLine1 === fields.deliveryAddress.trim() && address.addressLine2 === `Block ${fields.deliveryBlock}, Room ${fields.deliveryDorm}`);
        if (!duplicate) createAddress(user.id, {
          addressLine1: fields.deliveryAddress.trim(),
          addressLine2: `Block ${fields.deliveryBlock.trim()}, Room ${fields.deliveryDorm.trim()}`,
          latitude: fields.latitude,
          longitude: fields.longitude,
          addressType: 'dorm',
          isDefault: true
        });
      }
      persist();
      location.hash = `#student/orders/${order.id}`;
      toast('Order placed! Follow its progress from your order page.');
      return;
    }

    if (type === 'profile') {
      if (!uniquePhone(fields.phone.trim(), user.id)) return toast('That phone number is already used by another account.', 'error');
      user.firstName = fields.firstName.trim();
      user.lastName = fields.lastName.trim();
      user.phone = fields.phone.trim();
      persist();
      render();
      toast('Profile updated.');
      return;
    }

    if (type === 'vendor-profile') {
      const vendor = vendorForUser(user);
      if (!vendor) return toast('This account has no vendor profile.', 'error');
      vendor.businessName = fields.businessName.trim();
      vendor.businessAddress = fields.businessAddress.trim();
      vendor.phone = fields.businessPhone.trim();
      vendor.description = fields.description.trim();
      vendor.deliveryRadius = Number(fields.deliveryRadius) || vendor.deliveryRadius;
      vendor.minimumOrder = Number(fields.minimumOrder) || 0;
      vendor.averagePrepTime = Number(fields.averagePrepTime) || vendor.averagePrepTime;
      const file = form.elements.logoFile.files[0];
      const save = () => {
        persist();
        render();
        toast('Business profile updated.');
      };
      if (file) {
        if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return toast('Choose an image no larger than 5 MB.', 'error');
        const reader = new FileReader();
        reader.onload = () => { vendor.logoUrl = String(reader.result); save(); };
        reader.onerror = () => toast('Could not read that image file.', 'error');
        reader.readAsDataURL(file);
      } else save();
      return;
    }

    if (type === 'rider-profile') {
      const rider = riderForUser(user);
      if (!rider) return toast('This account has no rider profile.', 'error');
      rider.vehicleNumber = fields.vehicleNumber.trim();
      rider.vehicleType = fields.vehicleType.trim();
      if (fields.latitude !== '') rider.currentLatitude = Number(fields.latitude);
      if (fields.longitude !== '') rider.currentLongitude = Number(fields.longitude);
      persist();
      render();
      toast('Rider profile updated.');
      return;
    }

    if (type === 'change-password') {
      if (fields.oldPassword !== user.password) return toast('Current password is incorrect.', 'error');
      if (fields.newPassword.length < 6) return toast('New password must be at least 6 characters.', 'error');
      user.password = fields.newPassword;
      persist();
      form.reset();
      toast('Password changed.');
      return;
    }

    if (type === 'menu-item') {
      const vendor = vendorForUser(user);
      if (!vendor) return toast('This account has no vendor profile.', 'error');
      const itemId = Number(fields.itemId);
      const item = state.menuItems.find((entry) => entry.id === itemId && entry.vendorId === vendor.id);
      if (itemId && !item) return toast('That menu item could not be found.', 'error');
      const values = {
        name: fields.name.trim(),
        category: fields.category.trim(),
        description: fields.description.trim(),
        price: Number(fields.price),
        discountPrice: fields.discountPrice === '' ? null : Number(fields.discountPrice),
        preparationTime: Number(fields.preparationTime) || 15,
        calories: Number(fields.calories) || 0,
        isVegetarian: form.elements.isVegetarian.checked,
        isSpicy: form.elements.isSpicy.checked,
        isAvailable: item ? item.isAvailable : true,
        vendorId: vendor.id
      };
      if (!Number.isFinite(values.price) || values.price < 0 || (values.discountPrice !== null && values.discountPrice < 0)) return toast('Enter a valid non-negative price.', 'error');
      if (item) Object.assign(item, values);
      else state.menuItems.push({ ...values, id: Math.max(0, ...state.menuItems.map((entry) => entry.id)) + 1, imageUrl: '' });
      persist();
      closeDialog();
      render();
      toast(item ? 'Menu item updated.' : 'Menu item added.');
      return;
    }

    if (type === 'admin-vendor') {
      if (user.role !== 'admin') return;
      if (!uniquePhone(fields.phone.trim())) return toast('That phone number is already in use.', 'error');
      const email = fields.email.trim() || `${fields.phone.replace(/\D/g, '')}@vendor.campusbite.test`;
      if (state.users.some((entry) => entry.email.toLowerCase() === email.toLowerCase())) return toast('That email address is already in use.', 'error');
      const account = createUser({ ...fields, email }, 'vendor');
      const id = Math.max(0, ...state.vendors.map((entry) => entry.id)) + 1;
      state.vendors.push({
        id, userId: account.id, businessName: fields.businessName.trim(), businessAddress: fields.businessAddress.trim(),
        phone: fields.phone.trim(), description: 'A new campus kitchen.', logoUrl: '', isOpen: false,
        commissionRate: (Number(fields.commissionRate) || 15) / 100, deliveryRadius: 5, averagePrepTime: 15,
        minimumOrder: Number(fields.minimumOrder) || 0, rating: 0, reviewCount: 0, totalOrders: 0,
        totalRevenue: 0, totalEarnings: 0, currentBalance: 0
      });
      persist();
      closeDialog();
      render();
      toast('Vendor account created. Share the temporary login details securely.');
      return;
    }

    if (type === 'admin-rider') {
      if (user.role !== 'admin') return;
      if (!uniquePhone(fields.phone.trim())) return toast('That phone number is already in use.', 'error');
      const email = fields.email.trim() || `${fields.phone.replace(/\D/g, '')}@rider.campusbite.test`;
      if (state.users.some((entry) => entry.email.toLowerCase() === email.toLowerCase())) return toast('That email address is already in use.', 'error');
      const account = createUser({ ...fields, email }, 'rider');
      const id = Math.max(0, ...state.riders.map((entry) => entry.id)) + 1;
      state.riders.push({
        id, userId: account.id, vehicleNumber: fields.vehicleNumber.trim(), vehicleType: fields.vehicleType.trim(),
        isAvailable: true, currentLatitude: 0, currentLongitude: 0, totalDeliveries: 0,
        totalEarnings: 0, currentBalance: 0, rating: 0, reviewCount: 0
      });
      persist();
      closeDialog();
      render();
      toast('Rider account created. Share the temporary login details securely.');
      return;
    }

    if (type === 'address') {
      createAddress(user.id, fields);
      persist();
      closeDialog();
      render();
      toast('Address saved.');
      return;
    }

    if (type === 'rate-order') {
      const order = state.orders.find((entry) => entry.id === Number(fields.orderId) && entry.studentId === user.id);
      if (!order || order.status !== 'delivered' || order.review) return toast('This order cannot be rated.', 'error');
      const rating = Number(fields.rating);
      order.review = { rating, comment: fields.comment.trim(), createdAt: new Date().toISOString() };
      state.reviews.push({ orderId: order.id, studentId: user.id, vendorId: order.vendorId, riderId: order.riderId, rating, comment: fields.comment.trim() });
      const vendor = vendorById(order.vendorId);
      if (vendor) {
        const count = vendor.reviewCount || 0;
        vendor.rating = ((vendor.rating || 0) * count + rating) / (count + 1);
        vendor.reviewCount = count + 1;
      }
      const rider = riderById(order.riderId);
      if (rider) {
        const count = rider.reviewCount || 0;
        rider.rating = ((rider.rating || 0) * count + rating) / (count + 1);
        rider.reviewCount = count + 1;
      }
      persist();
      closeDialog();
      render();
      toast('Thanks for sharing your feedback.');
      return;
    }

    if (type === 'assign-rider') {
      if (user.role !== 'admin') return;
      const order = state.orders.find((entry) => entry.id === Number(fields.orderId));
      const rider = riderById(fields.riderId);
      if (!order || order.status !== 'ready' || order.riderId || !rider?.isAvailable) return toast('That order or rider is no longer available.', 'error');
      order.riderId = rider.id;
      rider.isAvailable = false;
      setOrderStatus(order, 'ready', 'Administrator assigned a rider');
      addNotification(rider.userId, 'New delivery assigned', `You have been assigned ${order.orderNumber}.`, 'rider_assigned', order.id);
      addNotification(order.studentId, 'Rider assigned', `A rider has been assigned to ${order.orderNumber}.`, 'rider_assigned', order.id);
      closeDialog();
      render();
      toast('Rider assigned to order.');
    }
  }

  document.addEventListener('submit', handleSubmit);

  document.addEventListener('input', (event) => {
    if (!event.target.matches('[data-search]')) return;
    searchTerm = event.target.value;
    render();
  });

  document.addEventListener('change', (event) => {
    const field = event.target;
    if (field.matches('[data-rerender]')) {
      filterValues[field.id] = field.value;
      render();
      return;
    }
    if (field.matches('[name="savedAddress"]')) {
      const form = field.closest('form');
      if (!field.value) {
        form.elements.deliveryAddress.value = '';
        form.elements.deliveryBlock.value = '';
        form.elements.deliveryDorm.value = '';
        form.elements.latitude.value = '';
        form.elements.longitude.value = '';
        return;
      }
      const address = state.addresses.find((entry) => entry.id === Number(field.value));
      if (!address) return;
      form.elements.deliveryAddress.value = address.addressLine1;
      const blockMatch = (address.addressLine2 || '').match(/Block\s+([^,]+)/i) || address.addressLine1.match(/(?:Block|Hall)\s+([A-Z0-9]+)/i);
      const dormMatch = (address.addressLine2 || '').match(/(?:Dorm|Room)\s+(.+)/i);
      form.elements.deliveryBlock.value = blockMatch?.[1]?.trim() || '';
      form.elements.deliveryDorm.value = dormMatch?.[1]?.trim() || '';
      form.elements.latitude.value = address.latitude || '';
      form.elements.longitude.value = address.longitude || '';
      return;
    }
    if (field.matches('[data-upload-avatar]')) {
      const file = field.files[0];
      const user = currentUser();
      if (!file || !user) return;
      if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
        field.value = '';
        toast('Choose an image no larger than 5 MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        user.profileImageUrl = String(reader.result);
        persist();
        render();
        toast('Profile photo updated.');
      };
      reader.onerror = () => toast('Could not read that image file.', 'error');
      reader.readAsDataURL(file);
    }
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });

  window.addEventListener('hashchange', () => {
    const route = routeInfo();
    const routeKey = `${route.role}/${route.page}`;
    if (routeKey !== lastRoute) searchTerm = '';
    lastRoute = routeKey;
    closeDialog();
    render();
    window.scrollTo(0, 0);
  });

  if (!location.hash) location.hash = '#landing';
  lastRoute = `${routeInfo().role}/${routeInfo().page}`;
  render();
})();
