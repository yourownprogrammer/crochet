import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/db';
import { loginUser } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    // 1. IP-Based Rate Limiting for Public Registration
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    const limitCheck = await rateLimit(ip, 5, 2 * 60 * 1000);
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: 'Too many account creation attempts. Please wait a moment.' },
        { status: 429 }
      );
    }

    // 2. Parse Body Data
    const { name, email, password } = await request.json();

    // 3. Server-Side Validations
    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address format.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }

    const cleanedEmail = email.trim().toLowerCase();

    // 4. Check if Email Already Exists in Database
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanedEmail },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'An account with this email address already exists.' }, { status: 400 });
    }

    // 5. Hash Password Securely with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);

    // 6. Create User in SQLite Database (default role is CUSTOMER)
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanedEmail,
        passwordHash,
        role: 'CUSTOMER',
      },
    });

    // 7. Establish Active Session Cookie Instantly
    await loginUser(user.id, user.email, user.role);

    // 8. Log Registration Activity Audit log
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'Account Registration',
        ipAddress: ip,
        details: `Customer registered: ${user.name} (${user.email})`,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Account created and authenticated successfully.',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'An unexpected database error occurred during registration.' },
      { status: 500 }
    );
  }
}
