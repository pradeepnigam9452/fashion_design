const assert = require('assert');
const http = require('http');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const seedDatabase = require('../utils/seedData');
const app = require('../server');

dotenv.config();

const request = (baseUrl, method, path, { token, body } = {}) =>
  new Promise((resolve, reject) => {
    const url = new URL(baseUrl + path);
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...(data && { 'Content-Length': Buffer.byteLength(data) }),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let parsed = null;
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = raw;
          }
          resolve({ status: res.statusCode, data: parsed });
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });

const runTests = async () => {
  await connectDB();
  await seedDatabase({ clearExisting: true });

  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    console.log('1. Testing health endpoint...');
    const health = await request(baseUrl, 'GET', '/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.brand, 'MAISON');

    console.log('2. Testing categories & product catalog...');
    const cats = await request(baseUrl, 'GET', '/categories');
    assert.strictEqual(cats.status, 200);
    assert.strictEqual(cats.data.categories.length, 7);

    const prods = await request(baseUrl, 'GET', '/products?limit=20');
    assert.strictEqual(prods.status, 200);
    assert.ok(prods.data.products.length >= 13);

    const searchRes = await request(baseUrl, 'GET', '/products?search=Trench');
    assert.strictEqual(searchRes.status, 200);
    assert.ok(searchRes.data.products.some((p) => p.name.includes('Trench')));

    const firstProduct = prods.data.products[0];
    const detailRes = await request(baseUrl, 'GET', `/products/${firstProduct.slug}`);
    assert.strictEqual(detailRes.status, 200);
    assert.strictEqual(detailRes.data.product._id, firstProduct._id);

    console.log('3. Testing auth (register, login, role protection)...');
    const regRes = await request(baseUrl, 'POST', '/auth/register', {
      body: { name: 'Kavya Nair', email: 'kavya@maison-test.com', password: 'Password123!' },
    });
    assert.strictEqual(regRes.status, 201);
    const customerToken = regRes.data.token;
    assert.ok(customerToken);

    const forbiddenAdmin = await request(baseUrl, 'GET', '/admin/dashboard', {
      token: customerToken,
    });
    assert.strictEqual(forbiddenAdmin.status, 403);

    const adminLogin = await request(baseUrl, 'POST', '/auth/login', {
      body: { email: 'admin@maison.com', password: 'Password123!' },
    });
    assert.strictEqual(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;
    assert.strictEqual(adminLogin.data.user.role, 'admin');

    console.log('4. Testing cart, coupon, and wishlist...');
    const addCart = await request(baseUrl, 'POST', '/cart/items', {
      token: customerToken,
      body: { productId: firstProduct._id, size: 'M', color: 'Warm Ivory', quantity: 1 },
    });
    assert.strictEqual(addCart.status, 200);
    assert.strictEqual(addCart.data.cart.items.length, 1);

    const couponRes = await request(baseUrl, 'POST', '/cart/coupon', {
      token: customerToken,
      body: { code: 'MAISON10' },
    });
    assert.strictEqual(couponRes.status, 200);
    assert.ok(couponRes.data.cart.discountAmount > 0);

    const wishRes = await request(baseUrl, 'POST', '/wishlist/toggle', {
      token: customerToken,
      body: { productId: firstProduct._id },
    });
    assert.strictEqual(wishRes.status, 200);
    assert.strictEqual(wishRes.data.added, true);

    console.log('5. Testing Razorpay test order & checkout...');
    const rzpRes = await request(baseUrl, 'POST', '/orders/razorpay', {
      token: customerToken,
      body: { amount: couponRes.data.cart.total },
    });
    assert.strictEqual(rzpRes.status, 200);
    assert.ok(rzpRes.data.razorpayOrder.id);

    const orderRes = await request(baseUrl, 'POST', '/orders', {
      token: customerToken,
      body: {
        items: [
          {
            product: firstProduct._id,
            name: firstProduct.name,
            price: firstProduct.price,
            size: 'M',
            color: 'Warm Ivory',
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Kavya Nair',
          email: 'kavya@maison-test.com',
          phone: '+91 98200 99887',
          street: '9 Pali Hill',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400050',
          country: 'India',
        },
        paymentMethod: 'razorpay',
        couponCode: 'MAISON10',
        razorpayOrderId: rzpRes.data.razorpayOrder.id,
        razorpayPaymentId: 'pay_test_12345',
        razorpaySignature: 'sig_test',
      },
    });
    assert.strictEqual(orderRes.status, 201);
    assert.strictEqual(orderRes.data.order.paymentStatus, 'paid');

    console.log('6. Testing appointment booking & admin approval...');
    const slotsRes = await request(baseUrl, 'GET', '/appointments/slots?date=2027-02-15');
    assert.strictEqual(slotsRes.status, 200);
    assert.ok(slotsRes.data.slots.length > 0);

    const aptRes = await request(baseUrl, 'POST', '/appointments', {
      token: customerToken,
      body: {
        customerName: 'Kavya Nair',
        customerEmail: 'kavya@maison-test.com',
        customerPhone: '+91 98200 99887',
        date: '2027-02-15',
        timeSlot: '11:00 AM',
        serviceType: 'Bridal Couture Consultation',
        requirements: 'Ivory organza reception gown with floral veil.',
      },
    });
    assert.strictEqual(aptRes.status, 201);

    const approveApt = await request(baseUrl, 'PUT', `/appointments/${aptRes.data.appointment._id}`, {
      token: adminToken,
      body: { status: 'approved', adminNotes: 'Confirmed with senior draper' },
    });
    assert.strictEqual(approveApt.status, 200);
    assert.strictEqual(approveApt.data.appointment.status, 'approved');

    console.log('7. Testing admin dashboard, product CRUD, newsletter, and CMS...');
    const dashRes = await request(baseUrl, 'GET', '/admin/dashboard', { token: adminToken });
    assert.strictEqual(dashRes.status, 200);
    assert.ok(dashRes.data.stats.totalRevenue > 0);

    const createProd = await request(baseUrl, 'POST', '/products', {
      token: adminToken,
      body: {
        name: 'Test Atelier Cape',
        description: 'Limited runway cape in raw tussar silk.',
        price: 49000,
        category: cats.data.categories[0]._id,
        images: ['/images/hero-editorial.jpg'],
        stock: 5,
      },
    });
    assert.strictEqual(createProd.status, 201);

    const delProd = await request(baseUrl, 'DELETE', `/products/${createProd.data.product._id}`, {
      token: adminToken,
    });
    assert.strictEqual(delProd.status, 200);

    const newsRes = await request(baseUrl, 'POST', '/newsletter/subscribe', {
      body: { email: 'press@maison-test.com' },
    });
    assert.strictEqual(newsRes.status, 201);

    const cmsRes = await request(baseUrl, 'GET', '/content');
    assert.strictEqual(cmsRes.status, 200);
    assert.ok(cmsRes.data.content.heroTitle);

    console.log('ALL MAISON API INTEGRATION TESTS PASSED!');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
};

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
