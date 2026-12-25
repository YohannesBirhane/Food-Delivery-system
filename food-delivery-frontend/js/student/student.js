function renderStudentMenu(vendorId) {
  const vendor = vendorById(vendorId);
  if (!vendor || !vendor.isOpen) return `${pageTitle('CAMPUS MENU', 'Kitchen currently closed', 'This menu is unavailable while the vendor is closed.')}<a class="button button-secondary" href="#student/vendors">Back to vendors</a>`;
  const menu = state.menuItems.filter((item) => item.vendorId === vendor.id && item.isAvailable);
  const categories = [...new Set(menu.map((item) => item.category))];
  return `${pageTitle('CAMPUS MENU', vendor.businessName, `${vendor.description} · ${vendor.averagePrepTime} min average prep`)}<div class="vendor-menu-banner">
    <div class="vendor-menu-logo">${vendorImage(vendor)}</div>
    <div>
    <strong>${esc(vendor.businessName)}</strong>
    <span>★ ${Number(vendor.rating).toFixed(1)} · ${esc(vendor.businessAddress)}</span>
    </div>
    <a class="text-link" href="#student/vendors">← All vendors</a>
    </div>${categories.map((category) => `<section class="menu-category">
    <div class="section-heading compact-heading">
    <div>
    <span class="eyebrow">FROM THE KITCHEN</span>
    
    <h2>${esc(category)}</h2>
    </div>
    </div>
    <div class="menu-grid">${menu.filter((item) => item.category === category).map(menuCard).join('')}</div>
    </section>`).join('')}`;
}

function menuCard(item) {
  const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price;
  return `<article class="menu-card">
    <div class="menu-card-art">
    <span>${item.isVegetarian ? '🥗' : item.isSpicy ? '🍲' : '🍴'}</span>${item.isSpicy ? '<i class="food-tag">Spicy</i>' : ''}</div>
    <div class="menu-card-content">
    <span class="eyebrow">${esc(item.category)}</span>
    <h3>${esc(item.name)}</h3>
    <p>${esc(item.description)}</p>
    <div class="menu-card-bottom">
    <div>
    <strong>${money(price)}</strong>${price < item.price ? `<del>${money(item.price)}</del>` : ''}<small>◷ ${item.preparationTime || 15} min</small>
    </div>
    <button class="button button-primary button-add" data-action="add-cart" data-id="${item.id}">Add <span>＋</span>
    </button>
    </div>
    </div>
    </article>`;
}

function renderCart() {
  const cart = state.cart.items;
  if (!cart.length) return `${pageTitle('YOUR BAG', 'Your cart', 'A good meal is only a few taps away.')}<div class="centered-empty">${emptyState('Your cart is taking a break', 'Browse campus kitchens and add something delicious.', '<a class="button button-primary" href="#student/vendors">Explore vendors →</a>')}</div>`;
  const vendor = vendorById(state.cart.vendorId);
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const total = subtotal + DELIVERY_FEE + subtotal * SERVICE_FEE_RATE;
  return `${pageTitle('READY WHEN YOU ARE', 'Your cart', `Items from ${vendor?.businessName || 'one campus kitchen'}.`)}<div class="checkout-layout">
    <section class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">YOUR SELECTION</span>
    <h2>${cart.reduce((n, item) => n + item.quantity, 0)} items</h2>
    </div>
    <button class="text-button danger-text" data-action="clear-cart">Clear cart</button>
    </div>${cart.map((line) => `<div class="cart-line">
    <div class="cart-item-mark">${line.isVegetarian ? '🥗' : '🍴'}</div>
    <div class="cart-line-info">
    <strong>${esc(line.name)}</strong>
    <small>${money(line.price)} each</small>
    </div>
    <div class="quantity-control">
    <button data-action="cart-quantity" data-id="${line.menuItemId}" data-step="-1" aria-label="Decrease quantity">−</button>
    <span>${line.quantity}</span>
    <button data-action="cart-quantity" data-id="${line.menuItemId}" data-step="1" aria-label="Increase quantity">+</button>
    </div>
    <strong class="cart-line-total">${money(line.price * line.quantity)}</strong>
    <button class="icon-button remove-button" data-action="remove-cart" data-id="${line.menuItemId}" aria-label="Remove item">×</button>
    </div>`).join('')}</section>
    <aside class="panel order-summary">
    <span class="eyebrow">PRICE DETAILS</span>
    <h2>Order summary</h2>
    <div class="summary-line">
    <span>Subtotal</span>
    <b>${money(subtotal)}</b>
    </div>
    <div class="summary-line">
    <span>Delivery fee</span>
    <b>${money(DELIVERY_FEE)}</b>
    </div>
    <div class="summary-line">
    <span>Service fee</span>
    <b>${money(subtotal * SERVICE_FEE_RATE)}</b>
    </div>
    <div class="summary-total">
    <span>Total</span>
    <strong>${money(total)}</strong>
    </div>
    <a href="#student/checkout" class="button button-primary button-full">Continue to checkout <span>→</span>
    </a>
    <small class="fine-print">The final total is calculated from the latest menu prices at checkout.</small>
    </aside>
    </div>`;
}

function renderCheckout(user) {
  const cart = state.cart.items;
  if (!cart.length) return `${pageTitle('CHECKOUT', 'Your cart is empty', 'Add a few items before checking out.')}<a href="#student/vendors" class="button button-primary">Browse vendors</a>`;
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0) + DELIVERY_FEE + cart.reduce((sum, line) => sum + line.price * line.quantity, 0) * SERVICE_FEE_RATE;
  const saved = state.addresses.filter((item) => item.userId === user.id);
  const isDefault = saved.find((item) => item.isDefault);
  return `${pageTitle('ALMOST THERE', 'Checkout', 'Where should we bring your order?')}<form data-form="checkout" class="checkout-layout">
    <section class="form-stack checkout-form">
    <div class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">DELIVERY DETAILS</span>
    <h2>Your campus address</h2>
    </div>
    <span class="step-number">01</span>
    </div>${saved.length ? `<label>Use a saved address<select name="savedAddress">
    <option value="">Enter a new address</option>${saved.map((item) => `<option value="${item.id}" ${item.id === isDefault?.id ? 'selected' : ''}>${esc(item.addressLine1)}${item.addressLine2 ? `, ${esc(item.addressLine2)}` : ''}${item.isDefault ? ' · Default' : ''}</option>`).join('')}</select>
    </label>` : ''}<label>Delivery address<input name="deliveryAddress" required value="${esc(isDefault?.addressLine1 || '')}" placeholder="Building or campus landmark">
    </label>
    <div class="form-row">
    <label>Block / building<input name="deliveryBlock" required placeholder="e.g. Block A">
    </label>
    <label>Dorm / room<input name="deliveryDorm" required placeholder="e.g. Room 214">
    </label>
    </div>
    <div class="form-row">
    <label>Contact phone<input name="customerPhone" type="tel" required value="${esc(user.phone)}">
    </label>
    <label>Student ID<input name="customerIdNumber" required value="${esc(user.studentId || '')}">
    </label>
    </div>
    <label>Delivery notes <span class="optional">Optional</span>
    <textarea name="specialInstructions" rows="3" placeholder="Gate instructions, allergies, or anything else we should know">
    </textarea>
    </label>
    <details class="coordinate-details">
    <summary>Add delivery coordinates <span>Optional</span>
    </summary>
    <div class="form-row">
    <label>Latitude<input name="latitude" type="number" step="any" placeholder="9.03">
    </label>
    <label>Longitude<input name="longitude" type="number" step="any" placeholder="38.74">
    </label>
    </div>
    <small>Coordinates are entered manually in this offline prototype; no location service is called.</small>
    </details>
    <label class="check-label">
    <input type="checkbox" name="saveAddress" checked>
    <span>Save this as my default address</span>
    </label>
    </div>
    <div class="panel">
    <div class="panel-heading">
    <div>
    <span class="eyebrow">PAYMENT</span>
    <h2>Choose a method</h2>
    </div>
    <span class="step-number">02</span>
    </div>
    <div class="payment-options">
    <label class="payment-option">
    <input type="radio" name="paymentMethod" value="cash" checked>
    <span class="pay-icon">◉</span>
    <span>
    <b>Cash on delivery</b>
    <small>Pay when your order arrives</small>
    </span>
    </label>
    <label class="payment-option">
    <input type="radio" name="paymentMethod" value="card">
    <span class="pay-icon">▣</span>
    <span>
    <b>Card</b>
    <small>Recorded as pending in this prototype</small>
    </span>
    </label>
    <label class="payment-option">
    <input type="radio" name="paymentMethod" value="wallet">
    <span class="pay-icon">▱</span>
    <span>
    <b>Wallet</b>
    <small>Recorded as pending in this prototype</small>
    </span>
    </label>
    </div>
    </div>
    </section>
    <aside class="panel order-summary">
    <span class="eyebrow">YOUR ORDER</span>
    <h2>Summary</h2>${cart.map((line) => `<div class="summary-line">
    <span>${esc(line.name)} × ${line.quantity}</span>
    <b>${money(line.price * line.quantity)}</b>
    </div>`).join('')}<div class="summary-line">
    <span>Delivery fee</span>
    <b>${money(DELIVERY_FEE)}</b>
    </div>
    <div class="summary-line">
    <span>Service fee</span>
    <b>${money(cart.reduce((sum, line) => sum + line.price * line.quantity, 0) * SERVICE_FEE_RATE)}</b>
    </div>
    <div class="summary-total">
    <span>Total</span>
    <strong>${money(total)}</strong>
    </div>
    <button class="button button-primary button-full" type="submit">Place my order <span>→</span>
    </button>
    <small class="fine-print">Payment processing is not connected in this prototype.</small>
    </aside>
    </form>`;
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
  return `${pageTitle('ORDER TRACKING', order.orderNumber, `Placed ${dateTime(order.createdAt)} · ${vendor?.businessName || 'Campus vendor'}`)}<div class="tracking-layout">
    <section class="panel tracking-panel">
    <div class="tracking-status">${statusPill(order.status)}<h2>${order.status === 'delivered' ? 'Enjoy your meal!' : statusLabel(order.status)}</h2>
    <p>${order.status === 'delivered' ? 'Your order has arrived. We hope you loved it.' : 'We’ll keep this timeline up to date as your order moves along.'}</p>
    </div>
    <div class="timeline">${timeline.map((event, index) => `<div class="timeline-item ${index === timeline.length - 1 ? 'timeline-current' : ''}">
    <span class="timeline-dot">${index < timeline.length - 1 ? '✓' : ''}</span>
    <div>
    <strong>${esc(statusLabel(event.status))}</strong>
    <small>${esc(event.note || '')}</small>
    <time>${dateTime(event.at)}</time>
    </div>
    </div>`).join('')}${['pending', 'confirmed', 'preparing', 'ready', 'picked_up'].includes(order.status) ? `<div class="timeline-item timeline-next">
    <span class="timeline-dot">
    </span>
    <div>
    <strong>${esc(nextStatusLabel(order.status))}</strong>
    <small>Coming up next</small>
    </div>
    </div>` : ''}</div>${riderUser ? `<div class="rider-info-card">${avatar(riderUser)}<div>
    <small>YOUR CAMPUS RIDER</small>
    <strong>${esc(riderUser.firstName)} ${esc(riderUser.lastName)}</strong>
    <span>${esc(rider.vehicleType)} · ${esc(rider.vehicleNumber)} · ${esc(riderUser.phone)}</span>
    </div>
    </div>` : ''}</section>
    <aside class="panel">
    <span class="eyebrow">ORDER SUMMARY</span>
    <h2>What's in the bag</h2>${order.items.map((item) => `<div class="summary-line">
    <span>${esc(item.name)} × ${item.quantity}</span>
    <b>${money(item.subtotal)}</b>
    </div>`).join('')}<div class="summary-total">
    <span>Paid by ${esc(order.paymentMethod)}</span>
    <strong>${money(order.totalAmount)}</strong>
    </div>
    <div class="address-box">
    <small>DELIVERING TO</small>
    <strong>${esc(order.deliveryAddress)}</strong>
    <span>Block ${esc(order.deliveryBlock)} · Room ${esc(order.deliveryDorm)}</span>
    <span>${esc(order.customerPhone)}</span>
    </div>${canCancel ? `<button class="button button-danger button-full" data-action="cancel-order" data-id="${order.id}">Cancel order</button>` : ''}${order.review ? `<div class="review-card">
    <span class="eyebrow">YOUR REVIEW</span>
    <strong>${'★'.repeat(order.review.rating)}${'☆'.repeat(5 - order.review.rating)}</strong>
    <p>${esc(order.review.comment || 'Thanks for your feedback!')}</p>
    </div>` : canRate ? `<button class="button button-secondary button-full" data-action="rate-order" data-id="${order.id}">Rate this order</button>` : ''}</aside>
    </div>`;
}
