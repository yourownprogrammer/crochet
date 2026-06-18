import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';
import { getSession } from '@/lib/auth';

interface OrderItemInput {
  productId: string;
  color: string;
  size: string;
  quantity: number;
}

export async function POST(request: Request) {
  try {
    // 1. IP-Based Rate Limiting for Public Checkout
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    const limitCheck = await rateLimit(ip, 5, 2 * 60 * 1000);
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Please wait a moment before trying again.' },
        { status: 429 }
      );
    }

    // 2. Parse Order Body
    const body = await request.json();
    const {
      fullName,
      email,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      paymentMethod,
      couponCode,
      items,
    } = body;

    // 3. Robust Server-Side Validations
    if (
      !fullName ||
      !email ||
      !phone ||
      !addressLine1 ||
      !city ||
      !state ||
      !postalCode ||
      !country ||
      !paymentMethod ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json({ error: 'Missing required shipping or cart details.' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address format.' }, { status: 400 });
    }

    // 4. Fetch Optional Active User Session
    const session = await getSession();
    const userId = session?.userId || null;

    // 5. Server-Side Price & Total Recalculation (NO FRONTEND TRUST)
    let subtotal = 0;
    const orderItemsToCreate: Array<{
      productId: string;
      name: string;
      price: number;
      color: string;
      size: string;
      quantity: number;
    }> = [];

    for (const item of items as OrderItemInput[]) {
      if (!item.productId || item.quantity <= 0) {
        return NextResponse.json({ error: 'Invalid cart item parameters.' }, { status: 400 });
      }

      // Fetch authentic product price from SQLite
      const dbProduct = await prisma.product.findUnique({
        where: { id: item.productId, isActive: true },
      });

      if (!dbProduct) {
        return NextResponse.json({ error: `Product not found or currently unavailable.` }, { status: 404 });
      }

      const activePrice = dbProduct.discountPrice && dbProduct.discountPrice > 0 ? dbProduct.discountPrice : dbProduct.price;
      const lineCost = activePrice * item.quantity;
      subtotal += lineCost;

      // Prepare snapshot for OrderItem database entry
      orderItemsToCreate.push({
        productId: dbProduct.id,
        name: dbProduct.name,
        price: activePrice, // Snapshot price
        color: item.color,
        size: item.size,
        quantity: item.quantity,
      });
    }

    // 6. Secure Coupon Validation & Discount Calculations
    let discount = 0;
    let couponIdToUpdate: string | null = null;

    if (couponCode) {
      const dbCoupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase(), isActive: true },
      });

      // Verify coupon integrity
      if (dbCoupon && dbCoupon.expiresAt > new Date() && dbCoupon.uses < dbCoupon.maxUses) {
        couponIdToUpdate = dbCoupon.id;
        if (dbCoupon.discountType === 'PERCENTAGE') {
          discount = Math.round((subtotal * dbCoupon.value) / 100);
        } else {
          discount = dbCoupon.value;
        }
      }
    }

    // Flat rate shipping cost ($5.00 in cents)
    const shipping = 500;
    const total = Math.max(0, subtotal - discount + shipping);

    // 7. Generate Cryptographically Unique Order Number
    let orderNumber = '';
    let isUnique = false;
    
    while (!isUnique) {
      const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars
      orderNumber = `LP-2026-${randomSuffix}`;
      
      const existingOrder = await prisma.order.findUnique({
        where: { orderNumber },
      });
      if (!existingOrder) {
        isUnique = true;
      }
    }

    // 8. Commit Order under a Safe Relational Transaction block
    const createdOrder = await prisma.$transaction(async (tx) => {
      // Create Order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          email,
          fullName,
          phone,
          addressLine1,
          addressLine2,
          city,
          state,
          postalCode,
          country,
          subtotal,
          discount,
          total,
          status: 'PENDING',
          paymentMethod,
          couponCode: couponCode ? couponCode.trim().toUpperCase() : null,
          items: {
            create: orderItemsToCreate,
          },
        },
      });

      // Increment coupon usage if valid
      if (couponIdToUpdate) {
        await tx.coupon.update({
          where: { id: couponIdToUpdate },
          data: {
            uses: {
              increment: 1,
            },
          },
        });
      }

      // Record activity logs
      await tx.activityLog.create({
        data: {
          userId,
          action: `Place Order: ${orderNumber}`,
          ipAddress: ip,
          details: `Order created by ${fullName} totaling ${total / 100}`,
        },
      });

      return newOrder;
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Order created successfully.',
        orderNumber: createdOrder.orderNumber,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: 'An unexpected database error occurred during order placement.' },
      { status: 500 }
    );
  }
}
