const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const path = require('path');

const dbFile = path.join(__dirname, 'dev.db');
const adapter = new PrismaBetterSqlite3({ url: `file:${dbFile}` });
const prisma = new PrismaClient({ adapter });

async function verify() {
  console.log('🧪 Starting Automated Endpoint Verification...');
  let exitCode = 0;

  try {
    // 1. Fetch a product from DB to get a valid ID and price
    console.log('🔍 Querying SQLite database for a test product...');
    const product = await prisma.product.findFirst({
      where: { isActive: true }
    });

    if (!product) {
      throw new Error('No active products found in the database. Has the seed script been run?');
    }
    console.log(`✅ Found product: "${product.name}" (ID: ${product.id}, Price: $${product.price / 100})`);

    // 2. Test homepage HTTP status and contents
    console.log('🌐 Fetching homepage (http://localhost:3000)...');
    const homeResponse = await fetch('http://localhost:3000/');
    if (homeResponse.status !== 200) {
      throw new Error(`Homepage returned status code ${homeResponse.status}`);
    }
    const homeHtml = await homeResponse.text();
    if (!homeHtml.includes('Loom') || !homeHtml.includes('Petal')) {
      throw new Error('Homepage HTML does not contain brand name "Loom" and "Petal"');
    }
    console.log('✅ Homepage loads successfully and contains brand name.');

    // 3. Test Coupon Validation Endpoint
    console.log('🎟️ Testing coupon validation for "LOOM10"...');
    const couponResponse = await fetch('http://localhost:3000/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'LOOM10' })
    });
    if (couponResponse.status !== 200) {
      throw new Error(`Coupon validation failed with status ${couponResponse.status}`);
    }
    const couponData = await couponResponse.json();
    if (!couponData.coupon || couponData.coupon.code !== 'LOOM10') {
      throw new Error(`Coupon validate response did not return expected coupon details: ${JSON.stringify(couponData)}`);
    }
    console.log(`✅ Coupon validation succeeded: Type=${couponData.coupon.discountType}, Value=${couponData.coupon.value}`);

    // 4. Test Checkout Order Creation Endpoint
    console.log('🛒 Testing secure checkout/order creation...');
    const checkoutPayload = {
      fullName: 'Verification Tester',
      email: 'test@loomandpetal.com',
      phone: '1234567890',
      addressLine1: '123 Yarn Street',
      addressLine2: 'Suite B',
      city: 'Knit Town',
      state: 'NY',
      postalCode: '10001',
      country: 'United States',
      paymentMethod: 'Cash on Delivery',
      couponCode: 'LOOM10',
      items: [
        {
          productId: product.id,
          color: 'Natural Cream',
          size: 'One Size',
          quantity: 2
        }
      ]
    };

    const orderResponse = await fetch('http://localhost:3000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(checkoutPayload)
    });

    const orderData = await orderResponse.json();
    if (orderResponse.status !== 201) {
      throw new Error(`Order placement failed with status ${orderResponse.status}: ${JSON.stringify(orderData)}`);
    }
    if (!orderData.success || !orderData.orderNumber) {
      throw new Error(`Order response missing details: ${JSON.stringify(orderData)}`);
    }
    console.log(`✅ Order placed successfully! Order Number: ${orderData.orderNumber}`);

    // 5. Query DB to verify order was correctly saved in SQLite
    console.log(`📋 Verifying order "${orderData.orderNumber}" in SQLite...`);
    const savedOrder = await prisma.order.findUnique({
      where: { orderNumber: orderData.orderNumber },
      include: { items: true }
    });

    if (!savedOrder) {
      throw new Error('Order not found in database!');
    }
    console.log(`✅ Order verified in DB. Total: $${savedOrder.total / 100}, Items count: ${savedOrder.items.length}`);

    console.log('\n🎉 ALL VERIFICATION TESTS PASSED SUCCESSFULLY! 🎉');
  } catch (error) {
    console.error('❌ Verification check failed:', error.message);
    exitCode = 1;
  } finally {
    await prisma.$disconnect();
    process.exit(exitCode);
  }
}

verify();
