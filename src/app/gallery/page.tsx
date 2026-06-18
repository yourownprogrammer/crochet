import React from 'react';
import Image from 'next/image';
import prisma from '@/lib/db';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Sparkles, Camera } from 'lucide-react';

export const revalidate = 3600; // Cache for 1 hour

export default async function GalleryPage() {
  // Query all active gallery images from SQLite database
  const galleryImages = await prisma.galleryImage.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        {/* Title Header */}
        <div className="text-center space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-beige/35 border border-brand-beige/50 text-brand-brown">
            <Camera className="h-4 w-4 stroke-[1.8]" />
            <span className="text-[9px] font-bold tracking-widest font-sans uppercase">Studio Showcase</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Knitwear &amp; Yarn <span className="font-medium italic text-brand-brown">Gallery</span>
          </h1>
          <p className="text-xs sm:text-sm font-sans text-brand-text/70 leading-relaxed max-w-md mx-auto">
            A visual diary of our cozy slow-crafted cardigans, custom-designed blankets, baby bonnet gifts, and workshop stitch details.
          </p>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        {galleryImages.length === 0 ? (
          /* Empty Placeholder */
          <div className="text-center py-20 bg-brand-card rounded-3xl border border-brand-beige/20 p-8 max-w-sm mx-auto">
            <span className="text-3xl">🖼️</span>
            <h3 className="font-serif text-lg font-semibold text-brand-text mt-3">Gallery is Quiet</h3>
            <p className="text-xs font-sans text-brand-text/60 leading-relaxed mt-2">
              We haven&apos;t uploaded any showcase photos yet. Check back soon for studio snapshots!
            </p>
          </div>
        ) : (
          /* Showcase Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
            {galleryImages.map((image) => (
              <div
                key={image.id}
                className="group relative bg-brand-card rounded-2xl border border-brand-beige/20 shadow-[0_4px_16px_rgba(46,42,39,0.01)] overflow-hidden transition-all duration-500 hover:shadow-md"
              >
                {/* Photo Frame */}
                <div className="relative aspect-square w-full bg-brand-bg overflow-hidden border-b border-brand-beige/10">
                  <Image
                    src={image.imageUrl}
                    alt={image.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  
                  {/* Subtle decorative visual stamp */}
                  <div className="absolute top-4 left-4 z-10 p-2 rounded-full bg-white/75 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Sparkles className="h-3.5 w-3.5 text-brand-brown" />
                  </div>
                </div>

                {/* Content description bar */}
                <div className="p-4 bg-brand-card text-center">
                  <h3 className="font-serif text-sm font-medium text-brand-text truncate leading-relaxed">
                    {image.title}
                  </h3>
                  <span className="text-[8px] font-sans tracking-[0.2em] text-brand-brown uppercase font-semibold mt-1 block">
                    Handmade Boutique
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
