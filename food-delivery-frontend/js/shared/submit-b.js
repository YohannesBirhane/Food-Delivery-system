function handleSubmitMore(type, form, fields, user) {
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
