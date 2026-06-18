import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductDetailsPanel from '@/components/shop/ProductDetailsPanel';
import ProductCard, { ProductType } from '@/components/shop/ProductCard';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  // 1. Fetch targeted product details from database
  const productRaw = await prisma.product.findUnique({
    where: { slug },
  });

  if (!productRaw) {
    notFound();
  }

  // Cast product safely to fit ProductType interface
  const product = productRaw as unknown as ProductType;

  // 2. Fetch related products in the same category (excluding current item)
  const relatedProductsRaw = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    take: 4,
  });

  const relatedProducts = relatedProductsRaw as unknown as ProductType[];

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex-1">
        {/* Breadcrumbs */}
        <nav className="flex text-xs font-sans font-medium text-brand-text/50 gap-2 mb-8">
          <Link href="/" className="hover:text-brand-brown">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-brand-brown">Shop</Link>
          <span>/</span>
          <span className="text-brand-text/80">{product.name}</span>
        </nav>

        {/* Product Details Section Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column - Product Illustration */}
          <div className="lg:col-span-6 relative aspect-square w-full bg-brand-bg rounded-3xl overflow-hidden shadow-sm border border-brand-beige/25">
            <Image
              src={product.mainImage}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
              priority
            />
          </div>

          {/* Right Column - Product Options Details Sheet */}
          <div className="lg:col-span-6">
            <ProductDetailsPanel product={product} />
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-28 pt-16 border-t border-brand-beige/35">
            <div className="text-center space-y-3 mb-12">
              <span className="text-[10px] font-bold tracking-widest font-sans text-brand-brown uppercase">
                Handcrafted Pairings
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-light text-brand-text">
                Related <span className="font-medium italic text-brand-brown">Products</span>
              </h2>
              <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
