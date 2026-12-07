import { readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const BASE = process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const prisma = new PrismaClient();

const results = [];
let failures = 0;

function check(name, condition, detail = '') {
  const ok = Boolean(condition);
  if (!ok) failures += 1;
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
}

class Jar {
  constructor() {
    this.cookies = new Map();
  }
  absorb(response) {
    const list = typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : (response.headers.get('set-cookie') || '').split(/,(?=[^;]+=)/);
    for (const raw of list) {
      const [pair] = raw.split(';');
      const index = pair.indexOf('=');
      if (index === -1) continue;
      const name = pair.slice(0, index).trim();
      const value = pair.slice(index + 1).trim();
      if (value === '' || /Expires=Thu, 01 Jan 1970/i.test(raw)) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }
  header() {
    return [...this.cookies.entries()].map(([key, value]) => `${key}=${value}`).join('; ');
  }
}

async function request(path, { method = 'GET', body, jar, headers = {}, redirect = 'manual' } = {}) {
  const finalHeaders = { ...headers };
  if (jar && jar.header()) finalHeaders.cookie = jar.header();
  let payload = body;
  if (body && !(body instanceof FormData) && typeof body !== 'string') {
    finalHeaders['content-type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const response = await fetch(`${BASE}${path}`, { method, headers: finalHeaders, body: payload, redirect });
  if (jar) jar.absorb(response);
  return response;
}

async function jsonBody(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function main() {
  const health = await request('/');
  check('Storefront home responds', health.status === 200, `status ${health.status}`);

  for (const path of ['/shop', '/cart', '/checkout', '/about', '/contact', '/account/login', '/admin/login']) {
    const response = await request(path);
    check(`Page ${path}`, response.status === 200, `status ${response.status}`);
  }

  const product = await prisma.product.findFirst({
    where: { isActive: true, stock: { gte: 2 } },
    include: { options: true },
    orderBy: { createdAt: 'asc' },
  });
  check('Seeded product available for testing', Boolean(product), product?.name);
  const checkoutOptions = (product?.options || [])
    .filter((option) => option.required)
    .map((option) => ({
      name: option.name,
      value: option.type === 'select' && option.values ? option.values.split(',')[0].trim() : 'Smoke',
    }));
  if (product) {
    const detail = await request(`/product/${product.slug}`);
    check('Product detail page', detail.status === 200, `status ${detail.status}`);
  }

  const order = await prisma.order.findFirst({ orderBy: { createdAt: 'desc' } });
  if (order) {
    const tracking = await request(`/order/${order.publicToken}`);
    check('Public order tracking page', tracking.status === 200, `status ${tracking.status}`);
  }

  // ---------- Admin auth ----------
  const adminJar = new Jar();
  const adminLogin = await request('/api/admin/login', {
    method: 'POST',
    jar: adminJar,
    body: { email: 'admin@bubbleandbloom.lk', password: 'Admin@12345' },
  });
  const adminLoginData = await jsonBody(adminLogin);
  check('Admin login', adminLogin.status === 200 && adminJar.cookies.has('bb_admin'), adminLoginData?.error || `status ${adminLogin.status}`);

  for (const path of ['/admin', '/admin/orders', '/admin/products', '/admin/inventory', '/admin/categories', '/admin/customers', '/admin/invoices', '/admin/settings']) {
    const response = await request(path, { jar: adminJar });
    check(`Admin page ${path}`, response.status === 200, `status ${response.status}`);
  }

  const unauth = await request('/api/admin/products', {
    method: 'POST',
    body: { name: 'Unauthorised' },
  });
  check('Admin API blocks unauthenticated requests', unauth.status === 401, `status ${unauth.status}`);

  const categories = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
  const categoryId = categories[0]?.id;
  check('Categories seeded', categories.length >= 10, `${categories.length} categories`);

  // ---------- Category CRUD ----------
  const categoryName = `Smoke Collection ${Date.now()}`;
  const categoryCreate = await request('/api/admin/categories', {
    method: 'POST',
    jar: adminJar,
    body: { name: categoryName, description: 'Created by smoke test.', sortOrder: 99, isActive: false },
  });
  const categoryCreateData = await jsonBody(categoryCreate);
  check('Create category', categoryCreate.status === 201 && categoryCreateData?.category?.id, categoryCreateData?.error || `status ${categoryCreate.status}`);
  const createdCategoryId = categoryCreateData?.category?.id;

  if (createdCategoryId) {
    const categoryUpdate = await request('/api/admin/categories', {
      method: 'PATCH',
      jar: adminJar,
      body: { id: createdCategoryId, name: `${categoryName} edited`, sortOrder: 98, isActive: false },
    });
    check('Update category', categoryUpdate.status === 200, `status ${categoryUpdate.status}`);
  }

  // ---------- Upload ----------
  const imageBuffer = await readFile('public/images/hero-gazebo.jpg');
  const form = new FormData();
  form.append('file', new Blob([imageBuffer], { type: 'image/jpeg' }), 'smoke.jpg');
  const upload = await request('/api/admin/upload', { method: 'POST', jar: adminJar, body: form });
  const uploadData = await jsonBody(upload);
  check('Upload image', upload.status === 201 && uploadData?.url, uploadData?.error || `status ${upload.status}`);
  if (uploadData?.url) {
    const image = await request(uploadData.url);
    check('Uploaded image served', image.status === 200, `status ${image.status}`);
  }

  // ---------- Product CRUD ----------
  const productName = `Smoke Gift ${Date.now()}`;
  const productCreate = await request('/api/admin/products', {
    method: 'POST',
    jar: adminJar,
    body: {
      name: productName,
      sku: `SMOKE-${Date.now()}`,
      shortDescription: 'A smoke-test gift.',
      description: 'A gift created by the automated smoke test to verify product management.',
      categoryId,
      price: 1250000,
      costPrice: 700000,
      stock: 6,
      lowStockAt: 2,
      isActive: true,
      isFeatured: false,
      isNewArrival: false,
      images: [{ url: uploadData?.url || '/images/pink-gift.jpg', alt: productName }],
      options: [{ name: 'Gift wrap', type: 'select', values: 'Classic, Luxe', required: false }],
    },
  });
  const productCreateData = await jsonBody(productCreate);
  check('Create product', productCreate.status === 201 && productCreateData?.product?.id, productCreateData?.error || `status ${productCreate.status}`);
  const createdProductId = productCreateData?.product?.id;

  if (createdProductId) {
    const productUpdate = await request('/api/admin/products', {
      method: 'PATCH',
      jar: adminJar,
      body: {
        id: createdProductId,
        name: `${productName} edited`,
        description: 'Updated description from the automated smoke test for product editing.',
        categoryId,
        price: 1300000,
        stock: 8,
        isActive: true,
        images: [{ url: '/images/pink-gift.jpg', alt: productName }],
        options: [],
      },
    });
    check('Update product', productUpdate.status === 200, `status ${productUpdate.status}`);

    const stockAdjust = await request('/api/admin/stock', {
      method: 'POST',
      jar: adminJar,
      body: { productId: createdProductId, delta: 2, note: 'Smoke test restock' },
    });
    const stockData = await jsonBody(stockAdjust);
    check('Adjust stock', stockAdjust.status === 200 && stockData?.product?.stock === 10, `stock ${stockData?.product?.stock}`);
  }

  // ---------- Customer CRUD ----------
  const customerEmail = `smoke-${Date.now()}@example.com`;
  const customerPhone = `075${String(Date.now()).slice(-7)}`;
  const customerCreate = await request('/api/admin/customers', {
    method: 'POST',
    jar: adminJar,
    body: { name: 'Smoke Customer', email: customerEmail, phone: customerPhone, password: 'Smoke@12345', notes: 'Created by smoke test' },
  });
  const customerData = await jsonBody(customerCreate);
  check('Create customer', customerCreate.status === 201 && customerData?.customer?.id, customerData?.error || `status ${customerCreate.status}`);
  const createdCustomerId = customerData?.customer?.id;

  if (createdCustomerId) {
    const customerUpdate = await request(`/api/admin/customers/${createdCustomerId}`, {
      method: 'PATCH',
      jar: adminJar,
      body: { name: 'Smoke Customer Edited', email: customerEmail, phone: customerPhone, notes: 'Updated by smoke test' },
    });
    check('Update customer', customerUpdate.status === 200, `status ${customerUpdate.status}`);
    const customerPage = await request(`/admin/customers/${createdCustomerId}`, { jar: adminJar });
    check('Admin customer detail page', customerPage.status === 200, `status ${customerPage.status}`);
  }

  // ---------- Invoice CRUD ----------
  const invoiceCreate = await request('/api/admin/invoices', {
    method: 'POST',
    jar: adminJar,
    body: {
      customerId: createdCustomerId || '',
      customerName: 'Smoke Invoice Customer',
      customerPhone: '0771234567',
      customerEmail: customerEmail,
      customerAddress: '12 Galle Road, Colombo 03',
      items: [
        { name: 'Signature gift box', description: 'Smoke test item', quantity: 2, unitPrice: 850000 },
        { name: 'Delivery & wrapping', quantity: 1, unitPrice: 120000 },
      ],
      discount: 50000,
      deliveryFee: 45000,
      amountPaid: 500000,
      paymentMethod: 'Bank Transfer',
      notes: 'Smoke test invoice',
      footerNote: 'Thank you for testing.',
      issuedAt: new Date().toISOString().slice(0, 10),
    },
  });
  const invoiceData = await jsonBody(invoiceCreate);
  check('Create invoice', invoiceCreate.status === 201 && invoiceData?.invoice?.id, invoiceData?.error || `status ${invoiceCreate.status}`);
  const createdInvoiceId = invoiceData?.invoice?.id;
  const createdInvoiceToken = invoiceData?.invoice?.publicToken;

  if (createdInvoiceId) {
    const publicInvoice = await request(`/invoice/${createdInvoiceToken}`);
    const html = await publicInvoice.text();
    check('Public invoice page', publicInvoice.status === 200 && html.includes(invoiceData.invoice.invoiceNumber), `status ${publicInvoice.status}`);
    const receiptInvoice = await request(`/invoice/${createdInvoiceToken}?format=receipt`);
    check('Receipt invoice format', receiptInvoice.status === 200, `status ${receiptInvoice.status}`);
    const adminInvoice = await request(`/admin/invoices/${createdInvoiceId}`, { jar: adminJar });
    check('Admin invoice detail page', adminInvoice.status === 200, `status ${adminInvoice.status}`);
    const printInvoice = await request(`/admin/print/invoice/${createdInvoiceId}`, { jar: adminJar });
    check('Admin print invoice page', printInvoice.status === 200, `status ${printInvoice.status}`);

    const invoiceUpdate = await request('/api/admin/invoices', {
      method: 'PATCH',
      jar: adminJar,
      body: {
        id: createdInvoiceId,
        customerName: 'Smoke Invoice Customer',
        customerPhone: '0771234567',
        customerEmail: customerEmail,
        items: [{ name: 'Signature gift box', quantity: 3, unitPrice: 850000 }],
        discount: 0,
        deliveryFee: 0,
        amountPaid: 2550000,
        paymentMethod: 'Cash on Delivery',
        issuedAt: new Date().toISOString().slice(0, 10),
      },
    });
    const invoiceUpdateData = await jsonBody(invoiceUpdate);
    check('Update invoice with audit snapshot', invoiceUpdate.status === 200, invoiceUpdateData?.error || `status ${invoiceUpdate.status}`);
    const revisionCount = await prisma.invoiceRevision.count({ where: { invoiceId: createdInvoiceId } });
    check('Invoice audit history recorded', revisionCount >= 1, `${revisionCount} revision(s)`);
  }

  // ---------- Guest checkout + stock policy ----------
  if (product) {
    const settings = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    const stockBefore = (await prisma.product.findUnique({ where: { id: product.id } })).stock;
    const checkout = await request('/api/checkout', {
      method: 'POST',
      body: {
        customerName: 'Guest Smoke',
        customerEmail: '',
        customerPhone: '0771234567',
        recipientName: 'Recipient Smoke',
        addressLine1: '45 Flower Road',
        city: 'Colombo',
        paymentMethod: 'Cash on Delivery',
        items: [{ productId: product.id, quantity: 1, options: checkoutOptions }],
      },
    });
    const checkoutData = await jsonBody(checkout);
    check('Guest checkout', checkout.status === 201 && checkoutData?.publicToken, checkoutData?.error || `status ${checkout.status}`);

    if (checkoutData?.publicToken) {
      const tracking = await request(`/order/${checkoutData.publicToken}`);
      check('Guest tracking page after checkout', tracking.status === 200, `status ${tracking.status}`);
      const createdOrder = await prisma.order.findFirst({ where: { publicToken: checkoutData.publicToken } });
      check('Order persisted in database', Boolean(createdOrder), createdOrder?.orderNumber);

      const policy = settings?.data?.stockPolicy === 'on_order' ? 'on_order' : 'on_confirm';
      const stockAfterOrder = (await prisma.product.findUnique({ where: { id: product.id } })).stock;
      check(
        `Stock policy respected on order (${policy})`,
        policy === 'on_order' ? stockAfterOrder === stockBefore - 1 : stockAfterOrder === stockBefore,
        `${stockBefore} → ${stockAfterOrder}`,
      );

      if (createdOrder) {
        const confirm = await request(`/api/admin/orders/${createdOrder.id}`, {
          method: 'PATCH',
          jar: adminJar,
          body: { status: 'CONFIRMED', note: 'Smoke test confirmation' },
        });
        check('Confirm order', confirm.status === 200, `status ${confirm.status}`);
        const stockAfterConfirm = (await prisma.product.findUnique({ where: { id: product.id } })).stock;
        check('Stock deducted on confirmation', stockAfterConfirm === stockBefore - 1, `${stockBefore} → ${stockAfterConfirm}`);

        const cancel = await request(`/api/admin/orders/${createdOrder.id}`, {
          method: 'PATCH',
          jar: adminJar,
          body: { status: 'CANCELLED', note: 'Smoke test cancellation' },
        });
        check('Cancel order', cancel.status === 200, `status ${cancel.status}`);
        const stockAfterCancel = (await prisma.product.findUnique({ where: { id: product.id } })).stock;
        check('Stock returned on cancellation', stockAfterCancel === stockBefore, `${stockAfterConfirm} → ${stockAfterCancel}`);

        await prisma.order.delete({ where: { id: createdOrder.id } }).catch(() => {});
      }
    }

    const badCheckout = await request('/api/checkout', {
      method: 'POST',
      body: {
        customerName: 'Bad Guest',
        customerPhone: '0771234567',
        customerWhatsapp: '12345',
        recipientName: 'Recipient',
        addressLine1: '45 Flower Road',
        city: 'Colombo',
        paymentMethod: 'Cash on Delivery',
        items: [{ productId: product.id, quantity: 1, options: checkoutOptions }],
      },
    });
    check('Checkout rejects invalid WhatsApp number', badCheckout.status === 422, `status ${badCheckout.status}`);
  }

  // ---------- Customer account flow ----------
  const accountJar = new Jar();
  const registerEmail = `account-${Date.now()}@example.com`;
  const register = await request('/api/auth/register', {
    method: 'POST',
    jar: accountJar,
    body: { name: 'Account Smoke', email: registerEmail, phone: '0761234567', password: 'Smoke@12345' },
  });
  const registerData = await jsonBody(register);
  check('Customer registration', register.status === 201, registerData?.error || `status ${register.status}`);

  const accountPage = await request('/account', { jar: accountJar });
  check('Protected account page', accountPage.status === 200, `status ${accountPage.status}`);

  const profileUpdate = await request('/api/account/profile', {
    method: 'PATCH',
    jar: accountJar,
    body: { name: 'Account Smoke Updated', phone: '0761234567', whatsapp: '0761234567' },
  });
  check('Update customer profile', profileUpdate.status === 200, `status ${profileUpdate.status}`);

  const addressCreate = await request('/api/account/addresses', {
    method: 'POST',
    jar: accountJar,
    body: { label: 'Home', line1: '10 Smoke Lane', city: 'Kandy', phone: '0761234567', isDefault: true },
  });
  const addressData = await jsonBody(addressCreate);
  check('Create address', addressCreate.status === 201 && addressData?.address?.id, addressData?.error || `status ${addressCreate.status}`);

  if (addressData?.address?.id) {
    const addressUpdate = await request(`/api/account/addresses/${addressData.address.id}`, {
      method: 'PATCH',
      jar: accountJar,
      body: { label: 'Work', line1: '11 Smoke Lane', city: 'Kandy', phone: '0761234567', isDefault: true },
    });
    check('Update address', addressUpdate.status === 200, `status ${addressUpdate.status}`);
    const addressDelete = await request(`/api/account/addresses/${addressData.address.id}`, { method: 'DELETE', jar: accountJar });
    check('Delete address', addressDelete.status === 200, `status ${addressDelete.status}`);
  }

  const notifications = await request('/api/account/notifications', { method: 'PATCH', jar: accountJar, body: {} });
  check('Mark notifications read', notifications.status === 200, `status ${notifications.status}`);

  const logout = await request('/api/auth/logout', { method: 'POST', jar: accountJar });
  check('Customer logout', logout.status === 200, `status ${logout.status}`);
  const accountAfterLogout = await request('/account', { jar: accountJar });
  check('Account requires auth after logout', accountAfterLogout.status === 307 || accountAfterLogout.status === 302, `status ${accountAfterLogout.status}`);

  // ---------- Contact + notifications ----------
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const beforeNotifications = adminUser
    ? await prisma.notification.count({ where: { userId: adminUser.id, type: 'CONTACT_MESSAGE' } })
    : 0;
  const contact = await request('/api/contact', {
    method: 'POST',
    body: {
      name: 'Smoke Enquiry',
      email: 'enquiry@example.com',
      phone: '0771234567',
      occasion: 'Wedding',
      message: 'This is an automated smoke-test enquiry to verify the contact workflow.',
    },
  });
  check('Contact form submission', contact.status === 201, `status ${contact.status}`);
  const afterNotifications = adminUser
    ? await prisma.notification.count({ where: { userId: adminUser.id, type: 'CONTACT_MESSAGE' } })
    : 0;
  check('Contact creates admin notification', afterNotifications === beforeNotifications + 1, `${beforeNotifications} → ${afterNotifications}`);

  const markEnquiries = await request('/api/admin/notifications', { method: 'PATCH', jar: adminJar });
  check('Mark admin enquiries read', markEnquiries.status === 200, `status ${markEnquiries.status}`);
  const unreadEnquiries = adminUser
    ? await prisma.notification.count({ where: { userId: adminUser.id, type: 'CONTACT_MESSAGE', isRead: false } })
    : 0;
  check('Admin enquiries marked read', unreadEnquiries === 0, `${unreadEnquiries} unread`);

  // ---------- Promo codes ----------
  const coupon = await request('/api/coupon', { method: 'POST', body: { code: 'BLOOM10', subtotal: 1000000 } });
  const couponData = await jsonBody(coupon);
  check('Validate promo code', coupon.status === 200 && couponData?.discount === 100000, couponData?.error || `discount ${couponData?.discount}`);
  const badCoupon = await request('/api/coupon', { method: 'POST', body: { code: 'NOT-A-CODE', subtotal: 1000000 } });
  check('Reject invalid promo code', badCoupon.status === 422, `status ${badCoupon.status}`);

  const promoCode = `SMOKE${String(Date.now()).slice(-6)}`;
  const promoCreate = await request('/api/admin/promotions', {
    method: 'POST',
    jar: adminJar,
    body: { code: promoCode, type: 'FIXED', value: 25000, minSubtotal: 500000, isActive: true, expiresAt: '' },
  });
  const promoData = await jsonBody(promoCreate);
  check('Create promotion', promoCreate.status === 201 && promoData?.promotion?.id, promoData?.error || `status ${promoCreate.status}`);
  if (promoData?.promotion?.id) {
    const promoUpdate = await request('/api/admin/promotions', {
      method: 'PATCH',
      jar: adminJar,
      body: { id: promoData.promotion.id, code: promoCode, type: 'PERCENT', value: 15, minSubtotal: 0, isActive: true, expiresAt: '' },
    });
    check('Update promotion', promoUpdate.status === 200, `status ${promoUpdate.status}`);
    const promoDelete = await request(`/api/admin/promotions?id=${promoData.promotion.id}`, { method: 'DELETE', jar: adminJar });
    check('Delete promotion', promoDelete.status === 200, `status ${promoDelete.status}`);
  }

  // ---------- Seeded customer login ----------
  const seededJar = new Jar();
  const seededLogin = await request('/api/auth/login', {
    method: 'POST',
    jar: seededJar,
    body: { email: 'amara@example.com', password: 'Customer@123' },
  });
  check('Seeded customer login', seededLogin.status === 200, `status ${seededLogin.status}`);
  const seededOrders = await request('/account/orders', { jar: seededJar });
  check('Customer order history page', seededOrders.status === 200, `status ${seededOrders.status}`);

  // ---------- Settings ----------
  const settingsRow = await prisma.siteSetting.findUnique({ where: { id: 1 } });
  if (settingsRow?.data) {
    const original = settingsRow.data;
    const patch = { ...original, lowStockThreshold: 9 };
    const settingsUpdate = await request('/api/admin/settings', { method: 'PATCH', jar: adminJar, body: patch });
    check('Update settings', settingsUpdate.status === 200, `status ${settingsUpdate.status}`);
    const saved = await prisma.siteSetting.findUnique({ where: { id: 1 } });
    check('Settings persisted', saved?.data?.lowStockThreshold === 9, `lowStockThreshold ${saved?.data?.lowStockThreshold}`);
    await request('/api/admin/settings', { method: 'PATCH', jar: adminJar, body: original });
  }

  // ---------- Cleanup ----------
  if (uploadData?.url?.startsWith('/uploads/')) {
    await unlink(path.join(process.cwd(), 'public', uploadData.url)).catch(() => {});
  }
  if (createdInvoiceId) await prisma.invoice.delete({ where: { id: createdInvoiceId } }).catch(() => {});
  if (createdProductId) await prisma.product.delete({ where: { id: createdProductId } }).catch(() => {});
  if (createdCategoryId) await prisma.category.delete({ where: { id: createdCategoryId } }).catch(() => {});

  // Remove notifications and the guest customer created by this run.
  await prisma.notification
    .deleteMany({
      where: {
        OR: [{ title: { contains: 'Smoke' } }, { message: { contains: 'smoke-test' } }],
      },
    })
    .catch(() => {});
  await prisma.user.deleteMany({ where: { email: null, name: 'Guest Smoke' } }).catch(() => {});
  if (createdCustomerId) await prisma.user.delete({ where: { id: createdCustomerId } }).catch(() => {});
  const registeredUser = await prisma.user.findUnique({ where: { email: registerEmail } });
  if (registeredUser) await prisma.user.delete({ where: { id: registeredUser.id } }).catch(() => {});

  const adminLogout = await request('/api/admin/logout', { method: 'POST', jar: adminJar });
  check('Admin logout', adminLogout.status === 200, `status ${adminLogout.status}`);
  const adminAfterLogout = await request('/admin', { jar: adminJar });
  check('Admin requires auth after logout', adminAfterLogout.status === 307 || adminAfterLogout.status === 302, `status ${adminAfterLogout.status}`);

  console.log(`\n${results.length - failures}/${results.length} checks passed.`);
  if (failures > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
