function handleClick(event) {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action, id } = target.dataset;
  const user = currentUser();
  const order = state.orders.find((item) => item.id === Number(id));

  if (action === 'scroll-how-it-works') {
    event.preventDefault();
    const go = () => {
      const target = document.getElementById('how-it-works');
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.remove('is-highlighted');
      void target.offsetWidth;
      target.classList.add('is-highlighted');
      window.setTimeout(() => target.classList.remove('is-highlighted'), 1400);
    };
    if (routeInfo().role !== 'landing') {
      location.hash = '#landing';
      window.setTimeout(go, 60);
    } else {
      go();
    }
    return;
  }
  if (action === 'logout') {
    state.sessionUserId = null;
    persist();
    searchTerm = '';
    location.hash = '#landing';
    toast('You have signed out.');
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset all local demo changes and restore the sample accounts?')) {
      localStorage.removeItem(STORE_KEY);
      location.reload();
    }
  } else if (action === 'go-profile') {
    location.hash = `#${user?.role || 'login'}/profile`;
  } else if (action === 'add-cart') {
    const item = state.menuItems.find((entry) => entry.id === Number(id));
    if (!item || !item.isAvailable) return toast('This menu item is currently unavailable.', 'error');
    const vendor = vendorById(item.vendorId);
    if (!vendor?.isOpen) return toast('This vendor is currently closed.', 'error');
    if (state.cart.vendorId && state.cart.vendorId !== vendor.id) {
      if (!window.confirm('Your cart has items from another vendor. Clear the cart and add this item?')) return;
      state.cart.items = [];
    }
    state.cart.vendorId = vendor.id;
    const existing = state.cart.items.find((entry) => entry.menuItemId === item.id);
    if (existing) existing.quantity += 1;
    else state.cart.items.push({ menuItemId: item.id, vendorId: vendor.id, name: item.name, quantity: 1, price: item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price, isVegetarian: item.isVegetarian, specialInstructions: '' });
    persist();
    toast(`${item.name} added to your cart.`);
    render();
  } else if (action === 'cart-quantity') {
    const line = state.cart.items.find((entry) => entry.menuItemId === Number(id));
    if (line) line.quantity += Number(target.dataset.step);
    state.cart.items = state.cart.items.filter((entry) => entry.quantity > 0);
    if (!state.cart.items.length) state.cart.vendorId = null;
    persist();
    render();
  } else if (action === 'remove-cart') {
    state.cart.items = state.cart.items.filter((entry) => entry.menuItemId !== Number(id));
    if (!state.cart.items.length) state.cart.vendorId = null;
    persist();
    render();
  } else if (action === 'clear-cart') {
    state.cart = { vendorId: null, items: [] };
    persist();
    render();
    toast('Your cart has been cleared.');
  } else if (action === 'vendor-open') {
    const vendor = vendorForUser(user);
    if (vendor) {
      vendor.isOpen = !vendor.isOpen;
      persist();
      render();
      toast(vendor.isOpen ? 'Your kitchen is open for orders.' : 'Your kitchen is now closed.');
    }
  } else if (action === 'menu-availability') {
    const item = state.menuItems.find((entry) => entry.id === Number(id));
    if (item && item.vendorId === vendorForUser(user)?.id) {
      item.isAvailable = !item.isAvailable;
      persist();
      render();
      toast(`${item.name} is ${item.isAvailable ? 'available' : 'hidden'}.`);
    }
  } else if (action === 'vendor-status' && order && user?.role === 'vendor') {
    const next = target.dataset.next;
    if (next === 'rejected' && !window.confirm(`Decline order ${order.orderNumber}?`)) return;
    if (transitionOrder(order, next)) {
      render();
      toast(next === 'rejected' ? 'Order declined.' : `Order ${statusLabel(next).toLowerCase()}.`);
    }
  } else if (action === 'new-menu-item') {
    if (user?.role === 'vendor') openNewMenuItem();
  } else if (action === 'edit-menu-item') {
    const item = state.menuItems.find((entry) => entry.id === Number(id));
    if (item && item.vendorId === vendorForUser(user)?.id) openNewMenuItem(item);
  } else if (action === 'delete-menu-item') {
    const item = state.menuItems.find((entry) => entry.id === Number(id));
    if (item && item.vendorId === vendorForUser(user)?.id && window.confirm(`Delete "${item.name}" from your menu?`)) {
      state.menuItems = state.menuItems.filter((entry) => entry.id !== item.id);
      state.cart.items = state.cart.items.filter((entry) => entry.menuItemId !== item.id);
      persist();
      render();
      toast('Menu item deleted.');
    }
  } else if (action === 'rider-availability') {
    const rider = riderForUser(user);
    if (rider) {
      rider.isAvailable = !rider.isAvailable;
      persist();
      render();
      toast(rider.isAvailable ? 'You are now online.' : 'You are now offline.');
    }
  } else if (action === 'claim-order') {
    const rider = riderForUser(user);
    if (!rider?.isAvailable) return toast('Go online before claiming an order.', 'error');
    if (order?.status !== 'ready' || order.riderId) return toast('This order is no longer available.', 'error');
    order.riderId = rider.id;
    rider.isAvailable = false;
    const vendor = vendorById(order.vendorId);
    if (vendor?.userId) addNotification(vendor.userId, 'Rider assigned', `A rider claimed ${order.orderNumber}.`, 'rider_assigned', order.id);
    addNotification(order.studentId, 'Rider assigned', `A rider is on the way for ${order.orderNumber}.`, 'rider_assigned', order.id);
    notifyAdmins('Rider assigned', `${order.orderNumber} was claimed by a campus rider.`, order.id);
    persist();
    render();
    toast('Delivery claimed. Ride safely!');
  } else if (action === 'pickup-order' && order) {
    if (order.status === 'ready' && transitionOrder(order, 'picked_up')) {
      render();
      toast('Pickup confirmed. Have a safe delivery!');
    }
  } else if (action === 'deliver-order' && order) {
    if (order.status === 'picked_up' && transitionOrder(order, 'delivered')) {
      render();
      toast('Delivery completed. Your earnings have been updated.');
    }
  } else if (action === 'cancel-order' && order) {
    if (user?.role !== 'student' || order.studentId !== user.id || !['pending', 'confirmed'].includes(order.status)) return toast('This order can no longer be cancelled.', 'error');
    if (window.confirm(`Cancel ${order.orderNumber}?`)) {
      transitionOrder(order, 'cancelled');
      render();
      toast('Order cancelled.');
    }
  } else if (action === 'rate-order' && order) {
    if (user?.role === 'student' && order.studentId === user.id && order.status === 'delivered' && !order.review) openRateOrder(order);
  } else if (action === 'order-detail' && order) {
    if (actorOrder(order, user?.role, user)) openOrderDetail(order);
  } else if (action === 'toggle-user') {
    if (user?.role !== 'admin') return;
    const account = userById(id);
    if (account && account.id !== user.id) {
      account.isActive = !account.isActive;
      persist();
      render();
      toast(`${account.firstName}'s account is ${account.isActive ? 'active' : 'deactivated'}.`);
    }
  } else if (action === 'new-vendor') {
    if (user?.role === 'admin') openCreateVendor();
  } else if (action === 'new-rider') {
    if (user?.role === 'admin') openCreateRider();
  } else if (action === 'assign-rider' && order && user?.role === 'admin') {
    openAssignRider(order);
  } else if (action === 'new-address') {
    if (user?.role === 'student') openNewAddress();
  } else if (action === 'delete-address') {
    const address = state.addresses.find((entry) => entry.id === Number(id) && entry.userId === user?.id);
    if (address && window.confirm('Remove this saved address?')) {
      state.addresses = state.addresses.filter((entry) => entry.id !== address.id);
      if (address.isDefault) {
        const next = state.addresses.find((entry) => entry.userId === user.id);
        if (next) next.isDefault = true;
      }
      persist();
      render();
      toast('Address removed.');
    }
  } else if (action === 'mark-read') {
    const notification = state.notifications.find((entry) => entry.id === Number(id) && entry.userId === user?.id);
    if (notification) {
      notification.isRead = true;
      persist();
      render();
    }
  } else if (action === 'mark-all-read') {
    state.notifications.filter((entry) => entry.userId === user?.id).forEach((entry) => { entry.isRead = true; });
    persist();
    render();
    toast('All notifications marked as read.');
  } else if (action === 'notification-order') {
    const refOrder = state.orders.find((entry) => entry.id === Number(id));
    if (refOrder && actorOrder(refOrder, user?.role, user)) {
      if (user.role === 'student') location.hash = `#student/orders/${refOrder.id}`;
      else openOrderDetail(refOrder);
    }
  } else if (action === 'close-dialog') {
    closeDialog();
  } else if (action === 'student-order-filter') {
    const mode = target.dataset.filter;
    const list = studentOrders(user.id).filter((item) => mode === 'all' || (mode === 'active' ? !['delivered', 'cancelled', 'rejected'].includes(item.status) : item.status === mode));
    const container = document.getElementById('student-order-list');
    if (container) container.innerHTML = orderTable(list, { audience: 'student' });
    target.parentElement.querySelectorAll('.filter-chip').forEach((chip) => chip.classList.toggle('is-selected', chip === target));
  }
}
