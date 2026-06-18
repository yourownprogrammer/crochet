import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/db';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Compass, ArrowRight, Grid } from 'lucide-react';

export const revalidate = 3600; // Cache for 1 hour

export default async function CategoriesPage() {
  // Fetch active categories from the database
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { products: { where: { isActive: true } } }
      }
    },
    orderBy: { name: 'asc' }
  });

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Title Header */}
        <div className="text-center space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-beige/35 border border-brand-beige/50 text-brand-brown">
            <Grid className="h-4 w-4 stroke-[1.8]" />
            <span className="text-[9px] font-bold tracking-widest font-sans uppercase">Our Collections</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Explore by <span className="font-medium italic text-brand-brown">Category</span>
          </h1>
          <p className="text-xs sm:text-sm font-sans text-brand-text/70 leading-relaxed max-w-md mx-auto">
            Browse our curated seasonal ranges of slow-crafted crochet items, tailored for babies, style, home decor, and custom gifting.
          </p>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
          {categories.map((category) => (
            <div
              key={category.id}
              className="group relative bg-brand-card rounded-3xl border border-brand-beige/20 shadow-[0_4px_20px_rgba(46,42,39,0.015)] overflow-hidden flex flex-col justify-between min-h-[320px] p-8 transition-all duration-500 hover:shadow-[0_12px_30px_rgba(139,94,60,0.05)] hover:border-brand-brown/20 hover:-translate-y-1"
            >
              {/* Category Content */}
              <div className="space-y-4 relative z-10">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-2xl font-light text-brand-text group-hover:text-brand-brown transition-colors duration-300">
                    {category.name}
                  </h3>
                  <span className="text-xs font-semibold font-sans text-brand-brown bg-brand-bg px-2.5 py-1 rounded-full border border-brand-beige/30">
                    {category._count.products} {category._count.products === 1 ? 'item' : 'items'}
                  </span>
                </div>
                
                <p className="text-sm font-sans text-brand-text/75 leading-relaxed max-w-[220px]">
                  {category.description || 'Artisanal handcrafted crochet pieces created stitch by stitch with natural organic yarn.'}
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-6 relative z-10">
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-brown/10 text-brand-brown hover:bg-brand-brown hover:text-white px-5 py-3 text-xs font-bold font-sans tracking-wide transition-all duration-300"
                >
                  Explore Collection
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Decorative Category vector drawing inside card */}
              {category.image && (
                <div className="absolute right-0 bottom-0 h-48 w-48 opacity-[0.15] group-hover:opacity-[0.25] transition-opacity duration-500 -mr-4 -mb-4 pointer-events-none z-0">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-contain transform rotate-6 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-105"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}
