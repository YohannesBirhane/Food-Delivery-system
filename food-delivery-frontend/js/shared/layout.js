function navLink(path, label, icon, active) {
  return `
    <a class="nav-link ${active ? 'is-active' : ''}" href="#${esc(path)}">
      <span class="nav-icon">${icon}</span>
      <span>${esc(label)}</span>
    </a>`;
}

function unreadCount(userId) {
  return state.notifications.filter((item) => item.userId === userId && !item.isRead).length;
}

function notificationLink(user) {
  const count = unreadCount(user.id);
  const badge = count ? `<b>${count > 9 ? '9+' : count}</b>` : '';
  return `
    <a class="notification-link" href="#${user.role}/notifications" aria-label="Notifications">
      <span>♧</span>
      <span class="notification-label">Alerts</span>
      ${badge}
    </a>`;
}

function roleShell(user, active, content) {
  const base = user.role;
  const cartQty = state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const navs = {
    student: [
      ['student/home', 'Overview', '⌂'],
      ['student/vendors', 'Find food', '⌕'],
      ['student/orders', 'My orders', '▤'],
      ['student/cart', `My cart${cartQty ? ` (${cartQty})` : ''}`, '◫']
    ],
    vendor: [
      ['vendor/home', 'Overview', '⌂'],
      ['vendor/menu', 'Menu manager', '▦'],
      ['vendor/orders', 'Orders', '▤'],
      ['vendor/earnings', 'Earnings', '↗']
    ],
    rider: [
      ['rider/home', 'Overview', '⌂'],
      ['rider/orders', 'Delivery board', '▤'],
      ['rider/earnings', 'Earnings & history', '↗']
    ],
    admin: [
      ['admin/home', 'Overview', '⌂'],
      ['admin/users', 'Users', '♙'],
      ['admin/vendors', 'Vendors', '▦'],
      ['admin/riders', 'Riders', '♧'],
      ['admin/orders', 'Orders', '▤'],
      ['admin/reports', 'Reports', '▥']
    ]
  };
  const displayName = `${user.firstName} ${user.lastName}`.trim() || user.email;
  const firstName = displayName.split(' ')[0];
  const today = new Intl.DateTimeFormat([], {
    weekday: 'long', month: 'long', day: 'numeric'
  }).format(new Date());
  return `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand brand-sidebar" href="#${base}/home">
          <span class="brand-mark"><img src="./public/logo.png" alt="CampusBite logo"></span>
          <span>campus<span class="brand-accent">bite</span></span>
        </a>
        <div class="side-label">${esc(base)} workspace</div>
        <nav class="side-nav">
          ${navs[base].map(([path, label, icon]) => navLink(path, label, icon, active === path)).join('')}
        </nav>
        <div class="sidebar-bottom">
          <button class="nav-link nav-button" data-action="logout">
            <span class="nav-icon">↗</span>
            <span>Sign out</span>
          </button>
          <div class="sidebar-user">
            ${avatar(user)}
            <div>
              <strong>${esc(displayName)}</strong>
              <small>${esc(base)}</small>
            </div>
          </div>
        </div>
      </aside>
      <main class="main-panel">
        <header class="topbar">
          <div class="mobile-brand">
            <a class="brand" href="#${base}/home">
              <span class="brand-mark"><img src="./public/logo.png" alt="CampusBite logo"></span>
              <span>campus<span class="brand-accent">bite</span></span>
            </a>
          </div>
          <div class="topbar-note">${esc(today)}</div>
          <div class="topbar-actions">
            ${notificationLink(user)}
            <details class="user-menu">
              <summary class="user-chip">
                ${avatar(user)}
                <span>${esc(firstName)}</span>
                <span class="chevron">⌄</span>
              </summary>
              <div class="user-dropdown">
                <div class="user-dropdown-head">
                  <strong>${esc(displayName)}</strong>
                  <small>${esc(base)}</small>
                </div>
                <a href="#${base}/profile">My profile</a>
                <a href="#${base}/profile">Account settings</a>
                <button type="button" class="danger-text" data-action="logout">Sign out</button>
              </div>
            </details>
          </div>
        </header>
        <div class="page-content">
          ${content}
          <footer class="site-footer">
            <span>CampusBite prototype</span>
            <span>Local demo data · changes stay in this browser</span>
          </footer>
        </div>
      </main>
    </div>`;
}

function publicHeader() {
  return `
    <header class="public-header">
      <a class="brand" href="#landing">
        <span class="brand-mark"><img src="./public/logo.png" alt="CampusBite logo"></span>
        <span>campus<span class="brand-accent">bite</span></span>
      </a>
      <nav>
        <a href="#how-it-works" data-action="scroll-how-it-works">How it works</a>
        <a href="#about">About us</a>
        <a href="#contact">Contact</a>
        <a href="#login">Sign in</a>
        <a class="button button-small button-primary" href="#register">Create student account</a>
      </nav>
    </header>`;
}

function vendorCard(vendor) {
  const href = signedIn() && currentUser().role === 'student'
    ? `#student/vendors/${vendor.id}`
    : '#login';
  return `
    <article class="vendor-card">
      <a href="${href}" class="vendor-image">
        ${vendorImage(vendor)}
        <span class="open-tag"><i></i> Open now</span>
      </a>
      <div class="vendor-card-body">
        <div class="vendor-title-row">
          <h3>${esc(vendor.businessName)}</h3>
          <span class="rating">★ ${Number(vendor.rating).toFixed(1)}</span>
        </div>
        <p>${esc(vendor.description)}</p>
        <div class="vendor-meta">
          <span>⌖ ${esc(vendor.businessAddress.split(',')[0])}</span>
          <span>◷ ${vendor.averagePrepTime || 15} min</span>
        </div>
      </div>
    </article>`;
}
