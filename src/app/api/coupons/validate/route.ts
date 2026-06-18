import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Coupon code is required.' }, { status: 400 });
    }

    const cleanedCode = code.trim().toUpperCase();

    // Query database coupon
    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanedCode },
    });

    if (!coupon) {
      return NextResponse.json({ error: 'This coupon code does not exist.' }, { status: 404 });
    }

    if (!coupon.isActive) {
      return NextResponse.json({ error: 'This coupon code is currently inactive.' }, { status: 400 });
    }

    if (coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: 'This coupon code has expired.' }, { status: 400 });
    }

    if (coupon.uses >= coupon.maxUses) {
      return NextResponse.json({ error: 'This coupon code has reached its maximum usage limit.' }, { status: 400 });
    }

    return NextResponse.json(
      {
        success: true,
        coupon: {
          code: coupon.code,
          type: coupon.discountType,
          value: coupon.value,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'An unexpected system error occurred during coupon verification.' },
      { status: 500 }
    );
  }
}
