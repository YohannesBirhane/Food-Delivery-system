'use strict';

const STORE_KEY = 'campusbite-prototype-v1';
const DELIVERY_FEE = 25;
const SERVICE_FEE_RATE = 0.05;
const RIDER_EARNINGS_RATE = 0.8;
const app = document.getElementById('app');
const dialog = document.getElementById('app-dialog');
let state = loadState();
let searchTerm = '';
const filterValues = {};
let lastRoute = '';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.vendors)) {
        const seedById = new Map(window.CAMPUSBITE_SEED.vendors.map((v) => [v.id, v.logoUrl]));
        parsed.vendors.forEach((v) => {
          if (v.logoUrl && /^public\/(addinas|ahadu|crispy|jbrand|shaffe)\.png$/i.test(v.logoUrl) && seedById.has(v.id)) {
            v.logoUrl = seedById.get(v.id);
          }
        });
      }
      return parsed;
    }
  } catch (error) {
    console.warn('Could not restore prototype data from local storage.', error);
  }
  const initial = clone(window.CAMPUSBITE_SEED);
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(initial));
  } catch (error) {
    console.warn('Could not persist prototype data in this browser.', error);
  }
  return initial;
}

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (error) {
    toast('Browser storage is full; some changes may not persist.', 'error');
    console.error('Could not save prototype data.', error);
  }
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function money(value) {
  return new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function dateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function dateOnly(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString([], { dateStyle: 'medium' });
}

function toast(message, kind = 'success') {
  const region = document.getElementById('toast-region');
  const node = document.createElement('div');
  node.className = `toast toast-${kind}`;
  node.textContent = message;
  region.append(node);
  window.setTimeout(() => node.remove(), 3400);
}

function currentUser() {
  return state.users.find((user) => user.id === state.sessionUserId) || null;
}

function signedIn() {
  return Boolean(currentUser());
}

function vendorForUser(user) {
  return state.vendors.find((vendor) => vendor.userId === user?.id) || null;
}

function riderForUser(user) {
  return state.riders.find((rider) => rider.userId === user?.id) || null;
}

function userById(id) {
  return state.users.find((user) => user.id === Number(id)) || null;
}

function vendorById(id) {
  return state.vendors.find((vendor) => vendor.id === Number(id)) || null;
}

function riderById(id) {
  return state.riders.find((rider) => rider.id === Number(id)) || null;
}

function studentOrders(userId) {
  return state.orders.filter((order) => order.studentId === Number(userId)).sort(byNewest);
}

function byNewest(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt);
}

function statusLabel(status) {
  return ({
    pending: 'Pending',
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready for pickup',
    picked_up: 'On the way',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    rejected: 'Rejected'
  })[status] || status;
}

function statusPill(status) {
  return `<span class="status status-${esc(status)}">${esc(statusLabel(status))}</span>`;
}

function pageTitle(eyebrow, title, subtitle = '') {
  return `<div class="page-heading"><div><span class="eyebrow">${esc(eyebrow)}</span><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div></div>`;
}

function emptyState(title, copy, action = '') {
  return `<div class="empty-state"><span class="empty-icon">✦</span><h3>${esc(title)}</h3><p>${esc(copy)}</p>${action}</div>`;
}

function avatar(user, extraClass = '') {
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'U';
  return user?.profileImageUrl
    ? `<img class="avatar ${extraClass}" src="${esc(user.profileImageUrl)}" alt="">`
    : `<span class="avatar avatar-fallback ${extraClass}">${esc(initials)}</span>`;
}

function safeImage(path) {
  if (!path) return '';
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(path)) return path;
  if (/^public\/[a-z0-9_.-]+$/i.test(path)) return path;
  return '';
}

function vendorImage(vendor) {
  const image = safeImage(vendor.logoUrl);
  const src = image.startsWith('public/') ? `./${image}` : image;
  return src
    ? `<img src="${esc(src)}" alt="${esc(vendor.businessName)}" loading="lazy">`
    : `<span class="vendor-monogram">${esc(vendor.businessName.split(/\s+/).map((part) => part[0]).slice(0, 2).join(''))}</span>`;
}
