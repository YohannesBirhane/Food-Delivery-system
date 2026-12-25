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
  openDialog(`<span class="eyebrow">${isEdit ? 'EDIT MENU' : 'KITCHEN MENU'}</span>
    <h2>${isEdit ? 'Update dish' : 'Add a menu item'}</h2>
    <form data-form="menu-item" class="form-stack modal-form">
    <input type="hidden" name="itemId" value="${item?.id || ''}">
    <label>Dish name<input name="name" required value="${esc(item?.name || '')}">
    </label>
    <label>Category<input name="category" required value="${esc(item?.category || '')}" placeholder="e.g. Brunch, Drinks">
    </label>
    <label>Description<textarea name="description" rows="2">${esc(item?.description || '')}</textarea>
    </label>
    <div class="form-row">
    <label>Price (ETB)<input name="price" type="number" min="0" step="0.01" required value="${item?.price ?? ''}">
    </label>
    <label>Discount price <span class="optional">Optional</span>
    <input name="discountPrice" type="number" min="0" step="0.01" value="${item?.discountPrice ?? ''}">
    </label>
    </div>
    <div class="form-row">
    <label>Preparation (min)<input name="preparationTime" type="number" min="1" value="${item?.preparationTime || 15}">
    </label>
    <label>Calories<input name="calories" type="number" min="0" value="${item?.calories || 0}">
    </label>
    </div>
    <div class="form-row">
    <label class="check-label">
    <input name="isVegetarian" type="checkbox" ${item?.isVegetarian ? 'checked' : ''}>
    <span>Vegetarian</span>
    </label>
    <label class="check-label">
    <input name="isSpicy" type="checkbox" ${item?.isSpicy ? 'checked' : ''}>
    <span>Spicy</span>
    </label>
    </div>
    <button class="button button-primary button-full" type="submit">${isEdit ? 'Save changes' : 'Add dish'}</button>
    </form>`);
}

function openCreateVendor() {
  openDialog(`<span class="eyebrow">MARKETPLACE ACCESS</span>
    <h2>Create a vendor account</h2>
    <form data-form="admin-vendor" class="form-stack modal-form">
    <div class="form-row">
    <label>First name<input name="firstName" required>
    </label>
    <label>Last name<input name="lastName" required>
    </label>
    </div>
    <label>Business name<input name="businessName" required>
    </label>
    <label>Business address<input name="businessAddress" required>
    </label>
    <div class="form-row">
    <label>Phone number<input name="phone" type="tel" required>
    </label>
    <label>Email <span class="optional">Optional</span>
    <input name="email" type="email">
    </label>
    </div>
    <label>Temporary password<input name="password" type="password" minlength="6" required>
    </label>
    <div class="form-row">
    <label>Commission rate (%)<input name="commissionRate" type="number" min="0" max="100" value="15">
    </label>
    <label>Minimum order (ETB)<input name="minimumOrder" type="number" min="0" value="0">
    </label>
    </div>
    <button class="button button-primary button-full" type="submit">Create vendor account</button>
    </form>`);
}

function openCreateRider() {
  openDialog(`<span class="eyebrow">DELIVERY NETWORK</span>
    <h2>Create a rider account</h2>
    <form data-form="admin-rider" class="form-stack modal-form">
    <div class="form-row">
    <label>First name<input name="firstName" required>
    </label>
    <label>Last name<input name="lastName" required>
    </label>
    </div>
    <div class="form-row">
    <label>Phone number<input name="phone" type="tel" required>
    </label>
    <label>Email <span class="optional">Optional</span>
    <input name="email" type="email">
    </label>
    </div>
    <label>Temporary password<input name="password" type="password" minlength="6" required>
    </label>
    <div class="form-row">
    <label>Vehicle number<input name="vehicleNumber" required>
    </label>
    <label>Vehicle type<input name="vehicleType" required placeholder="Bike, scooter, car">
    </label>
    </div>
    <button class="button button-primary button-full" type="submit">Create rider account</button>
    </form>`);
}

function openNewAddress() {
  openDialog(`<span class="eyebrow">DELIVERY DESTINATION</span>
    <h2>Add an address</h2>
    <form data-form="address" class="form-stack modal-form">
    <label>Address / landmark<input name="addressLine1" required placeholder="Residence Hall A">
    </label>
    <label>Room or extra detail<input name="addressLine2" placeholder="Room 214">
    </label>
    <div class="form-row">
    <label>Latitude <span class="optional">Optional</span>
    <input name="latitude" type="number" step="any">
    </label>
    <label>Longitude <span class="optional">Optional</span>
    <input name="longitude" type="number" step="any">
    </label>
    </div>
    <label>Address type<select name="addressType">
    <option value="dorm">Dorm</option>
    <option value="home">Home</option>
    <option value="other">Other</option>
    </select>
    </label>
    <label class="check-label">
    <input name="isDefault" type="checkbox">
    <span>Make this my default address</span>
    </label>
    <button class="button button-primary button-full" type="submit">Save address</button>
    </form>`);
}

function openRateOrder(order) {
  openDialog(`<span class="eyebrow">YOUR FEEDBACK</span>
    <h2>Rate your order</h2>
    <p class="muted">${esc(order.orderNumber)} · ${esc(vendorById(order.vendorId)?.businessName || '')}</p>
    <form data-form="rate-order" class="form-stack modal-form">
    <input type="hidden" name="orderId" value="${order.id}">
    <label>Rating<select name="rating" required>
    <option value="5">★★★★★ — Loved it</option>
    <option value="4">★★★★☆ — Really good</option>
    <option value="3">★★★☆☆ — It was okay</option>
    <option value="2">★★☆☆☆ — Could be better</option>
    <option value="1">★☆☆☆☆ — Not for me</option>
    </select>
    </label>
    <label>Comment <span class="optional">Optional</span>
    <textarea name="comment" rows="3" maxlength="500" placeholder="Tell us what you thought">
    </textarea>
    </label>
    <button class="button button-primary button-full" type="submit">Submit review</button>
    </form>`);
}

function openOrderDetail(order) {
  const vendor = vendorById(order.vendorId);
  const student = userById(order.studentId);
  const rider = riderById(order.riderId);
  const riderUser = rider ? userById(rider.userId) : null;
  openDialog(`<span class="eyebrow">ORDER DETAILS</span>
    <div class="dialog-title-row">
    <h2>${esc(order.orderNumber)}</h2>${statusPill(order.status)}</div>
    <div class="detail-grid">
    <div>
    <small>STUDENT</small>
    <b>${esc(student ? `${student.firstName} ${student.lastName}` : 'Student')}</b>
    <span>${esc(order.customerPhone)}</span>
    </div>
    <div>
    <small>VENDOR</small>
    <b>${esc(vendor?.businessName || 'Vendor')}</b>
    <span>${esc(vendor?.businessAddress || '')}</span>
    </div>
    <div>
    <small>RIDER</small>
    <b>${esc(riderUser ? `${riderUser.firstName} ${riderUser.lastName}` : 'Not assigned')}</b>
    <span>${esc(riderUser?.phone || '')}</span>
    </div>
    <div>
    <small>DELIVERY ADDRESS</small>
    <b>${esc(order.deliveryAddress)}</b>
    <span>Block ${esc(order.deliveryBlock)} · Room ${esc(order.deliveryDorm)}</span>
    </div>
    </div>
    <div class="detail-items">${order.items.map((item) => `<div class="summary-line">
    <span>${esc(item.name)} × ${item.quantity}</span>
    <b>${money(item.subtotal)}</b>
    </div>`).join('')}</div>
    <div class="summary-total">
    <span>${esc(order.paymentMethod)} · ${esc(order.paymentStatus)}</span>
    <strong>${money(order.totalAmount)}</strong>
    </div>
    <div class="timeline compact-timeline">${(order.timeline || []).map((item) => `<div class="timeline-item">
    <span class="timeline-dot">
    </span>
    <div>
    <strong>${esc(statusLabel(item.status))}</strong>
    <small>${esc(item.note || '')}</small>
    <time>${dateTime(item.at)}</time>
    </div>
    </div>`).join('')}</div>`);
}


function openAssignRider(order) {
  const riders = state.riders.filter((rider) => rider.isAvailable);
  openDialog(`<span class="eyebrow">DELIVERY ASSIGNMENT</span>
    <h2>Assign a campus rider</h2>
    <p class="muted">${esc(order.orderNumber)} · ${esc(vendorById(order.vendorId)?.businessName || '')}</p>${riders.length ? `<form data-form="assign-rider" class="form-stack modal-form">
    <input type="hidden" name="orderId" value="${order.id}">
    <label>Available rider<select name="riderId" required>${riders.map((rider) => `<option value="${rider.id}">${esc(`${userById(rider.userId)?.firstName || 'Rider'} ${userById(rider.userId)?.lastName || ''}`)} · ${esc(rider.vehicleType)} · ${esc(rider.vehicleNumber)}</option>`).join('')}</select>
    </label>
    <button type="submit" class="button button-primary button-full">Assign rider</button>
    </form>` : emptyState('No riders available', 'A rider must be online before they can be assigned.')}`);
}
