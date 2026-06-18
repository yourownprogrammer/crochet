import { NextResponse } from 'next/server';
import { logoutUser, getSession } from '@/lib/auth';
import prisma from '@/lib/db';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    
    // Log logout activity if session was active
    if (session) {
      const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
      await prisma.activityLog.create({
        data: {
          userId: session.userId,
          action: 'Account Logout',
          ipAddress: ip,
          details: `User logged out successfully`,
        },
      });
    }

    // Clear session cookie
    await logoutUser();

    return NextResponse.json(
      {
        success: true,
        message: 'Logged out successfully.',
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'An unexpected system error occurred during logout.' },
      { status: 500 }
    );
  }
}
