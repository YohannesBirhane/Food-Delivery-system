function renderLanding() {
  const categories = [
    ['Burgers & Grill', 'Fresh off the grill'],
    ['Traditional Meals', 'Warm local favorites'],
    ['Drinks & Coffee', 'Hot & iced beverages'],
    ['Quick Snacks', 'Light bites between classes'],
    ['Combo Deals', 'Built for student budgets']
  ];
  return `
    <div class="public-page">
      ${publicHeader()}
      <section class="hero">
        <div class="hero-art">
          <img
            class="hero-homepage-image"
            src="./public/home_page.jpg"
            alt="CampusBite campus food delivery"
          >
        </div>
      </section>

      <section class="home-stats">
        <div class="home-stat">
          <strong>${state.vendors.length}+</strong>
          <span>Campus Kitchens</span>
        </div>
        <div class="home-stat">
          <strong>15 min</strong>
          <span>Average Prep &amp; Delivery</span>
        </div>
        <div class="home-stat">
          <strong>ETB 25</strong>
          <span>Flat Campus Delivery</span>
        </div>
        <div class="home-stat">
          <strong>24/7</strong>
          <span>Live Order Tracking</span>
        </div>
      </section>

      <section class="home-categories">
        <div class="section-heading">
          <div>
            <span class="eyebrow">EXPLORE BY CRAVING</span>
            <h2>Popular categories</h2>
            <p>Pick a category and discover kitchens open around campus.</p>
          </div>
          <a href="#register" class="text-link">Browse all →</a>
        </div>
        <div class="category-strip">
          ${categories.map(([title, sub], i) => `
            <a class="category-pill" href="#register">
              <span class="category-num">0${i + 1}</span>
              <b>${esc(title)}</b>
              <small>${esc(sub)}</small>
            </a>`).join('')}
        </div>
      </section>

      <section class="public-section">
        <div class="section-heading">
          <div>
            <span class="eyebrow">OPEN RIGHT NOW</span>
            <h2>Campus favorites</h2>
            <p>Trusted kitchens students order from every day.</p>
          </div>
          <a href="#register" class="text-link">Explore all vendors →</a>
        </div>
        <div class="vendor-grid">
          ${state.vendors.slice(0, 5).map(vendorCard).join('')}
        </div>
      </section>

      <section id="how-it-works" class="home-steps">
        <div class="home-steps-inner">
          <div class="section-heading">
            <div>
              <span class="eyebrow">HOW IT WORKS</span>
              <h2>Dinner in three simple steps</h2>
            </div>
          </div>
          <div class="steps-grid">
            <article class="step-card">
              <span class="step-badge">1</span>
              <h3>Browse nearby menus</h3>
              <p>See what campus kitchens are open, compare prices, and pick your meal.</p>
            </article>
            <article class="step-card">
              <span class="step-badge">2</span>
              <h3>Customize &amp; order</h3>
              <p>Add special instructions, select your dorm or block, and confirm checkout.</p>
            </article>
            <article class="step-card">
              <span class="step-badge">3</span>
              <h3>Track to your door</h3>
              <p>Follow every status update from kitchen prep to rider arrival.</p>
            </article>
          </div>
        </div>
      </section>

      ${aboutSectionHtml()}
      ${contactSectionHtml()}
      ${publicFooter()}
    </div>`;
}

function renderLogin() {
  return `
    <div class="auth-page">
      <div class="auth-aside">
        <a class="brand brand-light" href="#landing">
          <span class="brand-mark"><img src="./public/logo.png" alt="CampusBite logo"></span>
          <span>campus<span class="brand-accent">bite</span></span>
        </a>
        <div class="auth-visual">
          <img class="auth-aside-image" src="./public/login.png" alt="CampusBite">
          <p class="auth-tagline">Order. Track. Enjoy.</p>
        </div>
        <div class="auth-aside-foot">CampusBite</div>
      </div>
      <main class="auth-main">
        <a href="#landing" class="back-link">← Home</a>
        <div class="auth-card">
          <h2>Sign in</h2>
          <p class="muted">Enter your phone and password.</p>
          <form data-form="login" class="form-stack">
            <label>Phone number<input name="phone" autocomplete="tel" inputmode="tel" required placeholder="555 000 0002"></label>
            <label>Password<input name="password" type="password" autocomplete="current-password" required placeholder="Password"></label>
            <button class="button button-primary button-full button-large" type="submit">Sign in <span>→</span></button>
          </form>
          <p class="auth-switch">No account? <a href="#register">Create one</a></p>
          <details class="demo-credentials">
            <summary>Demo accounts</summary>
            <div class="credentials-grid">
              <span><b>Student</b><code>5550000002 / student123</code></span>
              <span><b>Vendor</b><code>5550000003 / vendor123</code></span>
              <span><b>Rider</b><code>5550000004 / rider123</code></span>
              <span><b>Admin</b><code>5550000001 / admin123</code></span>
            </div>
          </details>
          <button class="text-button reset-demo" data-action="reset-demo">Reset demo data</button>
        </div>
      </main>
    </div>`;
}

function renderRegister() {
  return `
    <div class="auth-page">
      <div class="auth-aside">
        <a class="brand brand-light" href="#landing">
          <span class="brand-mark"><img src="./public/logo.png" alt="CampusBite logo"></span>
          <span>campus<span class="brand-accent">bite</span></span>
        </a>
        <div class="auth-visual">
          <img class="auth-aside-image" src="./public/login.png" alt="CampusBite">
          <p class="auth-tagline">Order. Track. Enjoy.</p>
        </div>
        <div class="auth-aside-foot">CampusBite</div>
      </div>
      <main class="auth-main">
        <a href="#landing" class="back-link">← Home</a>
        <div class="auth-card">
          <h2>Create account</h2>
          <p class="muted">Student registration.</p>
          <form data-form="register" class="form-stack">
            <div class="form-row">
              <label>First name<input name="firstName" required autocomplete="given-name" placeholder="Maya"></label>
              <label>Last name<input name="lastName" required autocomplete="family-name" placeholder="Tesfaye"></label>
            </div>
            <label>Student ID<input name="studentId" required placeholder="STU-20542"></label>
            <label>Phone number<input name="phone" required autocomplete="tel" inputmode="tel" placeholder="555 000 0000"></label>
            <label>Password<input name="password" type="password" minlength="6" required autocomplete="new-password" placeholder="Min. 6 characters"></label>
            <button class="button button-primary button-full button-large" type="submit">Create account <span>→</span></button>
          </form>
          <p class="auth-switch">Have an account? <a href="#login">Sign in</a></p>
        </div>
      </main>
    </div>`;
}
