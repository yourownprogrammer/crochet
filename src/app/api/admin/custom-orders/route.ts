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
    const customRequests = await prisma.customOrderRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, customRequests }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch custom orders' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const session = await getSession();
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'Request ID and new status are required.' }, { status: 400 });
    }

    const allowedStatuses = ['PENDING', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED'];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid custom request status value.' }, { status: 400 });
    }

    const updatedRequest = await prisma.customOrderRequest.update({
      where: { id },
      data: { status },
    });

    // Log admin action
    await prisma.activityLog.create({
      data: {
        userId: session?.userId,
        action: 'Update Custom Request Status',
        details: `Updated custom request for ${updatedRequest.productType} (ID: ${id}) to: ${status}`,
      },
    });

    return NextResponse.json({ success: true, customRequest: updatedRequest }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update request status' }, { status: 500 });
  }
}
