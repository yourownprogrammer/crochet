import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    // 1. IP-Based Rate Limiting for Public Contact Submissions
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    const limitCheck = await rateLimit(ip, 3, 2 * 60 * 1000);
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment before sending another message.' },
        { status: 429 }
      );
    }

    // 2. Parse Body Data
    const { name, email, subject, message } = await request.json();

    // 3. Server-Side Validation
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address format.' }, { status: 400 });
    }

    // 4. Database Insert
    await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
        isRead: false,
      },
    });

    // 5. Activity Log Audit
    await prisma.activityLog.create({
      data: {
        action: `Submit Contact Inquiry`,
        ipAddress: ip,
        details: `Message from ${name} (${email}): ${subject}`,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Message sent successfully.',
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'An unexpected system error occurred while processing your message.' },
      { status: 500 }
    );
  }
}
