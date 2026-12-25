function handleSubmit(event) {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const type = form.dataset.form;
  const fields = formObject(form);
  const user = currentUser();

  if (type === 'contact') {
    form.reset();
    toast('Thanks for reaching out! We received your message.');
    return;
  }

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

  return handleSubmitMore(type, form, fields, user);
}
