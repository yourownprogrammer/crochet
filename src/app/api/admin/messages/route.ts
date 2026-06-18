import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { isAdmin, getSession } from '@/lib/auth';

async function verifyAdmin() {
  return await isAdmin();
}

export async function GET() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, messages }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch contact messages' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const session = await getSession();
    const body = await request.json();
    const { id, isRead } = body;

    if (!id) {
      return NextResponse.json({ error: 'Message ID is required.' }, { status: 400 });
    }

    const updatedMessage = await prisma.contactMessage.update({
      where: { id },
      data: { isRead: isRead !== undefined ? !!isRead : true },
    });

    // Log admin action
    await prisma.activityLog.create({
      data: {
        userId: session?.userId,
        action: 'Mark Contact Message Read',
        details: `Marked contact message from ${updatedMessage.name} as read`,
      },
    });

    return NextResponse.json({ success: true, message: updatedMessage }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update contact message' }, { status: 500 });
  }
}
