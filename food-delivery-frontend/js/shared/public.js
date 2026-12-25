function renderLanding() {
  const open = state.vendors.filter((vendor) => vendor.isOpen);
  return `
    <div class="public-page">
      ${publicHeader()}
      <section class="hero">
        <div class="hero-art">
          <img
            class="hero-homepage-image"
            src="./public/home_page.png"
            alt="Food delivery rider on a bicycle"
          >
        </div>
      </section>
      <section class="public-section">
        <div class="section-heading">
          <div>
            <span class="eyebrow">AROUND YOUR CAMPUS</span>
            <h2>What sounds good?</h2>
            <p>Local spots students come back to.</p>
          </div>
          <a href="#register" class="text-link">Explore all vendors <span>→</span></a>
        </div>
        <div class="vendor-grid">
          ${open.slice(0, 4).map(vendorCard).join('')}
        </div>
      </section>
      <section class="feature-strip">
        <div>
          <span>01</span>
          <b>Find your favorite</b>
          <small>Browse campus vendors and fresh menus.</small>
        </div>
        <div>
          <span>02</span>
          <b>Make it yours</b>
          <small>Add notes, choose a payment method, and check out.</small>
        </div>
        <div>
          <span>03</span>
          <b>Meet it at your door</b>
          <small>Follow your order from kitchen to residence hall.</small>
        </div>
      </section>
      <footer class="public-footer">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" href="#landing">
              <span class="brand-mark">cb</span>
              <span>campus<span class="brand-accent">bite</span></span>
            </a>
            <p>Good food belongs on campus. Order from local kitchens and get it delivered to your door.</p>
          </div>
          <div>
            <h4>Platform</h4>
            <a href="#landing">How it works</a>
            <a href="#register">Explore vendors</a>
            <a href="#login">Sign in</a>
            <a href="#register">Create student account</a>
          </div>
          <div>
            <h4>Roles</h4>
            <a href="#login">Student</a>
            <a href="#login">Vendor</a>
            <a href="#login">Rider</a>
            <a href="#login">Administrator</a>
          </div>
          <div>
            <h4>Campus Info</h4>
            <span>Open daily for campus dining</span>
            <span>Local kitchens &amp; campus riders</span>
            <a class="footer-cta" href="#login">Open workspace →</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 CampusBite · Frontend prototype</span>
          <span>Dark Navy &amp; Orange campus edition</span>
        </div>
      </footer>
    </div>`;
}

function renderLogin() {
  return `
    <div class="auth-page">
      <div class="auth-aside">
        <a class="brand brand-light" href="#landing">
          <span class="brand-mark">cb</span>
          <span>campus<span class="brand-accent">bite</span></span>
        </a>
        <div>
          <span class="eyebrow eyebrow-light">WELCOME BACK</span>
          <h1>Good to see<br>you again.</h1>
          <p>Your campus favorites are just around the corner.</p>
          <img
            class="auth-aside-image"
            src="./public/login.png"
            alt="CampusBite sign in illustration"
          >
        </div>
        <div class="auth-aside-foot">One campus. Many good meals.</div>
      </div>
      <main class="auth-main">
        <a href="#landing" class="back-link">← Back to CampusBite</a>
        <div class="auth-card">
          <span class="eyebrow">YOUR WORKSPACE</span>
          <h2>Sign in</h2>
          <p class="muted">Use your phone number and password.</p>
          <form data-form="login" class="form-stack">
            <label>
              Phone number
              <input name="phone" autocomplete="tel" inputmode="tel" required placeholder="555 000 0002">
            </label>
            <label>
              Password
              <input name="password" type="password" autocomplete="current-password" required placeholder="Your password">
            </label>
            <button class="button button-primary button-full" type="submit">
              Continue to your dashboard <span>→</span>
            </button>
          </form>
          <p class="auth-switch">
            New to CampusBite? <a href="#register">Create a student account</a>
          </p>
          <details class="demo-credentials">
            <summary>Demo accounts for each role</summary>
            <div class="credentials-grid">
              <span><b>Student</b><code>5550000002 / student123</code></span>
              <span><b>Vendor</b><code>5550000003 / vendor123</code></span>
              <span><b>Rider</b><code>5550000004 / rider123</code></span>
              <span><b>Admin</b><code>5550000001 / admin123</code></span>
            </div>
            <small>Prototype only. These demo credentials are stored locally in your browser.</small>
          </details>
          <button class="text-button reset-demo" data-action="reset-demo">Reset demo data</button>
          <div class="prototype-note">Frontend prototype · no server connection</div>
        </div>
      </main>
    </div>`;
}

function renderRegister() {
  return `
    <div class="auth-page">
      <div class="auth-aside">
        <a class="brand brand-light" href="#landing">
          <span class="brand-mark">cb</span>
          <span>campus<span class="brand-accent">bite</span></span>
        </a>
        <div>
          <span class="eyebrow eyebrow-light">YOUR CAMPUS, ON THE MENU</span>
          <h1>Good food<br>is closer than<br>you think.</h1>
          <p>Create your student account to discover nearby kitchens and follow every order.</p>
          <img
            class="auth-aside-image"
            src="./public/login.png"
            alt="CampusBite registration illustration"
          >
        </div>
        <div class="auth-aside-foot">Student accounts are open for registration.</div>
      </div>
      <main class="auth-main">
        <a href="#landing" class="back-link">← Back to CampusBite</a>
        <div class="auth-card">
          <span class="eyebrow">GET STARTED</span>
          <h2>Create account</h2>
          <p class="muted">A few details, then you're ready to order.</p>
          <form data-form="register" class="form-stack">
            <div class="form-row">
              <label>
                First name
                <input name="firstName" required autocomplete="given-name">
              </label>
              <label>
                Last name
                <input name="lastName" required autocomplete="family-name">
              </label>
            </div>
            <label>
              Student ID
              <input name="studentId" required placeholder="e.g. STU-20542">
            </label>
            <label>
              Phone number
              <input name="phone" required autocomplete="tel" inputmode="tel" placeholder="555 000 0000">
            </label>
            <label>
              Password
              <input name="password" type="password" minlength="6" required autocomplete="new-password">
              <small>At least 6 characters.</small>
            </label>
            <button class="button button-primary button-full" type="submit">
              Create student account <span>→</span>
            </button>
          </form>
          <p class="auth-switch">
            Already have an account? <a href="#login">Sign in</a>
          </p>
          <div class="prototype-note">Vendor and rider accounts are managed by an administrator.</div>
        </div>
      </main>
    </div>`;
}
