document.addEventListener('click', handleClick);

document.addEventListener('submit', handleSubmit);

document.addEventListener('input', (event) => {
  if (!event.target.matches('[data-search]')) return;
  searchTerm = event.target.value;
  render();
});

document.addEventListener('change', (event) => {
  const field = event.target;
  if (field.matches('[data-rerender]')) {
    filterValues[field.id] = field.value;
    render();
    return;
  }
  if (field.matches('[name="savedAddress"]')) {
    const form = field.closest('form');
    if (!field.value) {
      form.elements.deliveryAddress.value = '';
      form.elements.deliveryBlock.value = '';
      form.elements.deliveryDorm.value = '';
      form.elements.latitude.value = '';
      form.elements.longitude.value = '';
      return;
    }
    const address = state.addresses.find((entry) => entry.id === Number(field.value));
    if (!address) return;
    form.elements.deliveryAddress.value = address.addressLine1;
    const blockMatch = (address.addressLine2 || '').match(/Block\s+([^,]+)/i) || address.addressLine1.match(/(?:Block|Hall)\s+([A-Z0-9]+)/i);
    const dormMatch = (address.addressLine2 || '').match(/(?:Dorm|Room)\s+(.+)/i);
    form.elements.deliveryBlock.value = blockMatch?.[1]?.trim() || '';
    form.elements.deliveryDorm.value = dormMatch?.[1]?.trim() || '';
    form.elements.latitude.value = address.latitude || '';
    form.elements.longitude.value = address.longitude || '';
    return;
  }
  if (field.matches('[data-upload-avatar]')) {
    const file = field.files[0];
    const user = currentUser();
    if (!file || !user) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      field.value = '';
      toast('Choose an image no larger than 5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      user.profileImageUrl = String(reader.result);
      persist();
      render();
      toast('Profile photo updated.');
    };
    reader.onerror = () => toast('Could not read that image file.', 'error');
    reader.readAsDataURL(file);
  }
});

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});

window.addEventListener('hashchange', () => {
  const route = routeInfo();
  const routeKey = `${route.role}/${route.page}`;
  if (routeKey !== lastRoute) searchTerm = '';
  lastRoute = routeKey;
  closeDialog();
  render();
  window.scrollTo(0, 0);
});

if (!location.hash) location.hash = '#landing';
lastRoute = `${routeInfo().role}/${routeInfo().page}`;
render();
