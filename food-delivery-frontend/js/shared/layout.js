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
    <div class="hero-art"><img class="hero-homepage-image" src="./public/homepage.png" alt="Food delivery rider on a bicycle"></div></section>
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
