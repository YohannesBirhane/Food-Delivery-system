function publicFooter() {
  return `
    <footer class="public-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="#landing">
            <span class="brand-mark"><img src="./public/logo.png" alt="CampusBite logo"></span>
            <span>campus<span class="brand-accent">bite</span></span>
          </a>
          <p>Good food belongs on campus. Order from local kitchens and get it delivered to your door.</p>
        </div>
        <div>
          <h4>Platform</h4>
          <a href="#how-it-works" data-action="scroll-how-it-works">How it works</a>
          <a href="#about">About us</a>
          <a href="#contact">Contact</a>
          <a href="#login">Sign in</a>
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
          <a class="footer-cta" href="#register">Create account →</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 CampusBite · Frontend prototype</span>
        <span>Dark Navy &amp; Orange campus edition</span>
      </div>
    </footer>`;
}

function aboutSectionHtml() {
  const openCount = state.vendors.filter((v) => v.isOpen).length;
  return `
    <section id="about" class="info-section">
      <div class="section-heading info-centered-heading">
        <div>
          <span class="eyebrow">ABOUT CAMPUSBITE</span>
          <h2>Fast, simple food delivery for campus life.</h2>
          <p>We connect students, local kitchens, and campus riders in one platform.</p>
        </div>
      </div>
      <div class="info-metrics">
        <div class="info-metric"><strong>${openCount}+</strong><span>Active kitchens</span></div>
        <div class="info-metric"><strong>4</strong><span>Connected roles</span></div>
        <div class="info-metric"><strong>ETB 25</strong><span>Flat delivery fee</span></div>
        <div class="info-metric"><strong>15 min</strong><span>Avg. prep time</span></div>
      </div>
      <div class="info-cards">
        <article class="info-card">
          <span class="info-card-num">01</span>
          <h3>For Students</h3>
          <p>Browse open kitchens, customize meals, and track every order live to your dorm.</p>
        </article>
        <article class="info-card">
          <span class="info-card-num">02</span>
          <h3>For Vendors</h3>
          <p>Manage menus, toggle availability, confirm orders, and monitor daily earnings.</p>
        </article>
        <article class="info-card">
          <span class="info-card-num">03</span>
          <h3>For Riders</h3>
          <p>Go online anytime, claim ready campus orders, and view completed delivery payouts.</p>
        </article>
      </div>
    </section>`;
}

function contactSectionHtml() {
  return `
    <section id="contact" class="info-section">
      <div class="section-heading info-centered-heading">
        <div>
          <span class="eyebrow">CONTACT US</span>
          <h2>We’re here to help.</h2>
          <p>Questions about orders, kitchens, or rider access? Send us a message.</p>
        </div>
      </div>
      <div class="contact-grid">
        <div class="contact-details">
          <div class="contact-item">
            <span class="info-card-num">⌖</span>
            <div><b>Campus Office</b><span>Main Campus, Student Center</span></div>
          </div>
          <div class="contact-item">
            <span class="info-card-num">☎</span>
            <div><b>Phone</b><span>+251 900 000 000</span></div>
          </div>
          <div class="contact-item">
            <span class="info-card-num">✉</span>
            <div><b>Email</b><span>support@campusbite.test</span></div>
          </div>
          <div class="contact-item">
            <span class="info-card-num">◷</span>
            <div><b>Hours</b><span>Daily · 7:00 AM – 10:00 PM</span></div>
          </div>
        </div>
        <form data-form="contact" class="contact-card form-stack">
          <h2>Send a message</h2>
          <div class="form-row">
            <label>Full name<input name="name" required placeholder="Your name"></label>
            <label>Email or phone<input name="contact" required placeholder="you@campus.edu"></label>
          </div>
          <label>Topic
            <select name="topic">
              <option value="order">Order support</option>
              <option value="vendor">Become a vendor</option>
              <option value="rider">Become a rider</option>
              <option value="other">General inquiry</option>
            </select>
          </label>
          <label>Message<textarea name="message" required placeholder="How can we help?"></textarea></label>
          <button class="button button-primary button-full button-large" type="submit">Send message →</button>
        </form>
      </div>
    </section>`;
}

function renderAbout() {
  return `
    <div class="public-page">
      ${publicHeader()}
      <section class="info-hero">
        <span class="eyebrow">ABOUT CAMPUSBITE</span>
        <h1>Fast, simple food delivery built for campus life.</h1>
        <p>We connect students, local kitchens, and campus riders in one easy platform.</p>
      </section>
      ${aboutSectionHtml()}
      ${publicFooter()}
    </div>`;
}

function renderContact() {
  return `
    <div class="public-page">
      ${publicHeader()}
      <section class="info-hero">
        <span class="eyebrow">CONTACT US</span>
        <h1>We’re here to help.</h1>
        <p>Questions about orders, partnerships, or rider access? Send us a message.</p>
      </section>
      ${contactSectionHtml()}
      ${publicFooter()}
    </div>`;
}
