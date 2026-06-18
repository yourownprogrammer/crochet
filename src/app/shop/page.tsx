import React from 'react';
import Link from 'next/link';
import prisma from '@/lib/db';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import FilterSidebar from '@/components/shop/FilterSidebar';
import SortDropdown from '@/components/shop/SortDropdown';
import ProductGrid from '@/components/shop/ProductGrid';
import { ProductType } from '@/components/shop/ProductCard';

interface PageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    color?: string;
    sort?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 6;

export default async function ShopPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  
  // Extract filters from search parameters
  const search = resolvedParams.search || '';
  const category = resolvedParams.category || '';
  const minPrice = resolvedParams.minPrice || '';
  const maxPrice = resolvedParams.maxPrice || '';
  const color = resolvedParams.color || '';
  const sort = resolvedParams.sort || 'newest';
  const pageNum = parseInt(resolvedParams.page || '1', 10);

  // 1. Fetch all active categories for the sidebar checklist
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    select: { id: true, name: true, slug: true },
  });

  // 2. Formulate database where clause
  const where: any = {
    isActive: true,
  };

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  if (category) {
    where.category = { slug: category };
  }

  // Convert dollars to cents securely for query parameters
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) {
      where.price.gte = Math.round(parseFloat(minPrice) * 100);
    }
    if (maxPrice) {
      where.price.lte = Math.round(parseFloat(maxPrice) * 100);
    }
  }

  if (color) {
    where.colors = { contains: color };
  }

  // 3. Formulate database sorting ordering
  let orderBy: any = { createdAt: 'desc' };
  if (sort === 'price_low') {
    orderBy = { price: 'asc' };
  } else if (sort === 'price_high') {
    orderBy = { price: 'desc' };
  }

  // Calculate pagination skip/take parameters
  const skip = (pageNum - 1) * PAGE_SIZE;

  // 4. Fetch products and total counts concurrently
  const [productsRaw, totalCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  const products = productsRaw as unknown as ProductType[];
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Helper to compile pagination links preserving active query filters
  const getPaginationUrl = (page: number) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (color) params.set('color', color);
    if (sort) params.set('sort', sort);
    params.set('page', page.toString());
    return `/shop?${params.toString()}`;
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        {/* Title Hero Banner */}
        <div className="text-center space-y-3 mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Shop Our <span className="font-medium italic text-brand-brown">Collections</span>
          </h1>
          <p className="text-xs sm:text-sm font-sans text-brand-text/70 leading-relaxed max-w-md mx-auto">
            Explore our carefully hand-knitted and crocheted boutique pieces, crafted with organic cotton and soft wool.
          </p>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        {/* Content Layout Grid */}
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Left Column Sidebar */}
          <div className="shrink-0">
            <FilterSidebar
              categories={categories}
              initialFilters={{ search, category, minPrice, maxPrice, color, sort }}
            />
          </div>

          {/* Right Column Grid Area */}
          <div className="flex-1 space-y-8">
            {/* Catalog Info and Sorter Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-brand-card p-4 rounded-2xl border border-brand-beige/25">
              <span className="text-xs font-medium font-sans text-brand-text/75">
                Showing <span className="font-bold text-brand-brown">{products.length}</span> of{' '}
                <span className="font-bold text-brand-brown">{totalCount}</span> artisanal items
              </span>
              <SortDropdown currentSort={sort} />
            </div>

            {/* Dynamic Interactive Products Grid */}
            <ProductGrid products={products} />

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-2 pt-6 border-t border-brand-beige/20">
                {pageNum > 1 && (
                  <Link
                    href={getPaginationUrl(pageNum - 1)}
                    className="px-4 py-2 rounded-xl border border-brand-beige/40 bg-brand-card text-xs font-semibold font-sans tracking-wide text-brand-text hover:border-brand-brown hover:text-brand-brown transition-all duration-300"
                  >
                    Previous
                  </Link>
                )}
                
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pIndex = idx + 1;
                  const isCurrent = pIndex === pageNum;
                  return (
                    <Link
                      key={pIndex}
                      href={getPaginationUrl(pIndex)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold font-sans transition-all duration-300 border ${
                        isCurrent
                          ? 'bg-brand-brown border-brand-brown text-white shadow-sm'
                          : 'bg-brand-card border-brand-beige/40 text-brand-text hover:border-brand-brown hover:text-brand-brown'
                      }`}
                    >
                      {pIndex}
                    </Link>
                  );
                })}

                {pageNum < totalPages && (
                  <Link
                    href={getPaginationUrl(pageNum + 1)}
                    className="px-4 py-2 rounded-xl border border-brand-beige/40 bg-brand-card text-xs font-semibold font-sans tracking-wide text-brand-text hover:border-brand-brown hover:text-brand-brown transition-all duration-300"
                  >
                    Next
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
