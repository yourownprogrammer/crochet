import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { isAdmin, getSession } from '@/lib/auth';

// Helper to enforce admin auth on API routes
async function verifyAdmin() {
  if (!(await isAdmin())) {
    return false;
  }
  return true;
}

export async function GET() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, products }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const session = await getSession();
    const body = await request.json();
    const {
      name,
      slug,
      categoryId,
      description,
      price,
      discountPrice,
      mainImage,
      stockStatus,
      makingStatus,
      colors,
      sizes,
      material,
      makingTime,
      deliveryTime,
      careInstructions,
      isFeatured,
      isActive,
    } = body;

    // Validate inputs
    if (!name || !slug || !categoryId || !description || price === undefined || !mainImage || !material || !makingTime || !deliveryTime || !careInstructions) {
      return NextResponse.json({ error: 'Missing required product parameters.' }, { status: 400 });
    }

    const priceCents = Math.round(parseFloat(price) * 100);
    const discountPriceCents = discountPrice ? Math.round(parseFloat(discountPrice) * 100) : null;

    // Check slug uniqueness
    const slugExists = await prisma.product.findUnique({ where: { slug } });
    if (slugExists) {
      return NextResponse.json({ error: 'Product slug must be unique.' }, { status: 400 });
    }

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug,
        categoryId,
        description,
        price: priceCents,
        discountPrice: discountPriceCents,
        mainImage,
        stockStatus: stockStatus || 'IN_STOCK',
        makingStatus: makingStatus || 'READY_STOCK',
        colors: typeof colors === 'string' ? colors : JSON.stringify(colors || []),
        sizes: typeof sizes === 'string' ? sizes : JSON.stringify(sizes || []),
        material,
        makingTime,
        deliveryTime,
        careInstructions,
        isFeatured: !!isFeatured,
        isActive: isActive !== undefined ? !!isActive : true,
      },
    });

    // Log admin action
    await prisma.activityLog.create({
      data: {
        userId: session?.userId,
        action: 'Create Product',
        details: `Created product: ${name} (ID: ${newProduct.id})`,
      },
    });

    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const session = await getSession();
    const body = await request.json();
    const {
      id,
      name,
      slug,
      categoryId,
      description,
      price,
      discountPrice,
      mainImage,
      stockStatus,
      makingStatus,
      colors,
      sizes,
      material,
      makingTime,
      deliveryTime,
      careInstructions,
      isFeatured,
      isActive,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required for updates.' }, { status: 400 });
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (slug) updateData.slug = slug;
    if (categoryId) updateData.categoryId = categoryId;
    if (description) updateData.description = description;
    if (price !== undefined) updateData.price = Math.round(parseFloat(price) * 100);
    if (discountPrice !== undefined) updateData.discountPrice = discountPrice ? Math.round(parseFloat(discountPrice) * 100) : null;
    if (mainImage) updateData.mainImage = mainImage;
    if (stockStatus) updateData.stockStatus = stockStatus;
    if (makingStatus) updateData.makingStatus = makingStatus;
    if (colors !== undefined) updateData.colors = typeof colors === 'string' ? colors : JSON.stringify(colors);
    if (sizes !== undefined) updateData.sizes = typeof sizes === 'string' ? sizes : JSON.stringify(sizes);
    if (material) updateData.material = material;
    if (makingTime) updateData.makingTime = makingTime;
    if (deliveryTime) updateData.deliveryTime = deliveryTime;
    if (careInstructions) updateData.careInstructions = careInstructions;
    if (isFeatured !== undefined) updateData.isFeatured = !!isFeatured;
    if (isActive !== undefined) updateData.isActive = !!isActive;

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    // Log admin action
    await prisma.activityLog.create({
      data: {
        userId: session?.userId,
        action: 'Update Product',
        details: `Updated product: ${updatedProduct.name} (ID: ${id})`,
      },
    });

    return NextResponse.json({ success: true, product: updatedProduct }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required for deletion.' }, { status: 400 });
    }

    const deletedProduct = await prisma.product.delete({
      where: { id },
    });

    // Log admin action
    await prisma.activityLog.create({
      data: {
        userId: session?.userId,
        action: 'Delete Product',
        details: `Deleted product: ${deletedProduct.name} (ID: ${id})`,
      },
    });

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete product' }, { status: 500 });
  }
}
