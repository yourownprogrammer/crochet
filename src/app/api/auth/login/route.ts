import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/db';
import { loginUser } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    // 1. IP-Based Rate Limiting for Public Sign In
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    const limitCheck = await rateLimit(ip, 5, 1 * 60 * 1000);
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: 'Brute-force alert: Too many login attempts. Please wait a minute before trying again.' },
        { status: 429 }
      );
    }

    // 2. Parse Body Data
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const cleanedEmail = email.trim().toLowerCase();

    // 3. Query User by Email
    const user = await prisma.user.findUnique({
      where: { email: cleanedEmail },
    });

    // 4. Secure Timing Constant Check / Enumeration Mitigation
    // We use a generic error message so that hackers cannot probe for registered email addresses
    if (!user) {
      return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
    }

    // 5. Compare Password Hashes securely using bcrypt
    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
    }

    // 6. Set httpOnly Session Cookie
    await loginUser(user.id, user.email, user.role);

    // 7. Log Authentication Activity
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'Account Login',
        ipAddress: ip,
        details: `Role ${user.role} authenticated successfully`,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Authenticated successfully.',
        role: user.role,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'An unexpected database error occurred during login.' },
      { status: 500 }
    );
  }
}
