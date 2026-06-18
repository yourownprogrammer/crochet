import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { saveUploadedFile } from '@/lib/upload';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    // 1. IP-Based Rate Limiting for Public Submissions
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    
    // Enforce limit of 3 custom order requests per 3 minutes
    const limitCheck = await rateLimit(ip, 3, 3 * 60 * 1000);
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes before submitting another custom inquiry.' },
        { status: 429 }
      );
    }

    // 2. Parse Multipart Form Data
    const formData = await request.formData();
    
    const fullName = formData.get('fullName')?.toString().trim();
    const email = formData.get('email')?.toString().trim();
    const phone = formData.get('phone')?.toString().trim();
    const productType = formData.get('productType')?.toString().trim();
    const preferredColor = formData.get('preferredColor')?.toString().trim() || 'No preference';
    const size = formData.get('size')?.toString().trim() || 'Standard / Flexible';
    const budgetRange = formData.get('budgetRange')?.toString().trim();
    const deliveryLocation = formData.get('deliveryLocation')?.toString().trim();
    const requiredDateStr = formData.get('requiredDate')?.toString().trim();
    const message = formData.get('message')?.toString().trim();
    const referenceImage = formData.get('referenceImage');

    // 3. Robust Server-Side Input Validation
    if (!fullName || !email || !phone || !productType || !budgetRange || !deliveryLocation || !requiredDateStr || !message) {
      return NextResponse.json({ error: 'Missing required information.' }, { status: 400 });
    }

    // Simple email regex verification
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address format.' }, { status: 400 });
    }

    // Validate Required Date
    const requiredDate = new Date(requiredDateStr);
    if (isNaN(requiredDate.getTime())) {
      return NextResponse.json({ error: 'Invalid required date format.' }, { status: 400 });
    }

    if (requiredDate < new Date()) {
      return NextResponse.json({ error: 'Required date must be in the future.' }, { status: 400 });
    }

    // 4. Secure File Handling
    let referenceImageUrl: string | undefined = undefined;
    
    if (referenceImage && referenceImage instanceof File && referenceImage.size > 0) {
      const uploadResult = await saveUploadedFile(referenceImage);
      
      if (!uploadResult.success) {
        return NextResponse.json({ error: uploadResult.error || 'Failed to upload reference file.' }, { status: 400 });
      }
      
      referenceImageUrl = uploadResult.filePath;
    }

    // 5. Database Save (SQL Injection Protected by Prisma Parameterization)
    const customRequest = await prisma.customOrderRequest.create({
      data: {
        fullName,
        email,
        phone,
        productType,
        preferredColor,
        size,
        budgetRange,
        deliveryLocation,
        requiredDate,
        message,
        referenceImageUrl,
        status: 'PENDING',
      },
    });

    // 6. Log activity for audit
    await prisma.activityLog.create({
      data: {
        action: `Submit Custom Inquiry: ${customRequest.id}`,
        ipAddress: ip,
        details: `Submitted by ${fullName} (${email}) for ${productType}`,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Custom order request submitted successfully.',
        requestId: customRequest.id,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: 'An unexpected system error occurred while processing your request.' },
      { status: 500 }
    );
  }
}
