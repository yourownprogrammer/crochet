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
    const settings = await prisma.setting.findMany();
    return NextResponse.json({ success: true, settings }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const session = await getSession();
    const body = await request.json();
    const { settings } = body; // Array of { key: string, value: string }

    if (!settings || !Array.isArray(settings)) {
      return NextResponse.json({ error: 'Invalid settings format. Expected array.' }, { status: 400 });
    }

    const updatedSettings = [];
    for (const item of settings) {
      if (!item.key) continue;
      
      const setting = await prisma.setting.upsert({
        where: { key: item.key },
        update: { value: item.value || '' },
        create: { key: item.key, value: item.value || '' },
      });
      updatedSettings.push(setting);
    }

    // Log admin action
    await prisma.activityLog.create({
      data: {
        userId: session?.userId,
        action: 'Update Settings',
        details: `Updated settings keys: ${settings.map((s) => s.key).join(', ')}`,
      },
    });

    return NextResponse.json({ success: true, settings: updatedSettings }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update settings' }, { status: 500 });
  }
}
