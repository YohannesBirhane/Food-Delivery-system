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
