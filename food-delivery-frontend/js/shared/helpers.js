function formObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function uniquePhone(phone, exceptId = null) {
  return !state.users.some((user) => user.phone === phone && user.id !== exceptId);
}

function createUser(fields, role) {
  const id = state.nextUserId++;
  const email = fields.email?.trim() || `${fields.phone.replace(/\D/g, '')}@${role}.campusbite.test`;
  const user = {
    id,
    firstName: fields.firstName.trim(),
    lastName: fields.lastName.trim(),
    email,
    phone: fields.phone.trim(),
    password: fields.password,
    role,
    isActive: true
  };
  state.users.push(user);
  return user;
}

function createAddress(ownerId, fields) {
  const address = {
    id: Date.now(),
    userId: ownerId,
    addressLine1: fields.addressLine1.trim(),
    addressLine2: fields.addressLine2.trim(),
    city: '',
    state: '',
    postalCode: '',
    country: '',
    latitude: fields.latitude ? Number(fields.latitude) : 0,
    longitude: fields.longitude ? Number(fields.longitude) : 0,
    isDefault: Boolean(fields.isDefault),
    addressType: fields.addressType || 'other'
  };
  if (address.isDefault) state.addresses.filter((entry) => entry.userId === ownerId).forEach((entry) => { entry.isDefault = false; });
  if (!state.addresses.some((entry) => entry.userId === ownerId)) address.isDefault = true;
  state.addresses.push(address);
  return address;
}
