import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Heart, Gift, ShoppingBag, ShieldCheck } from 'lucide-react';
import prisma from '@/lib/db';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard, { ProductType } from '@/components/shop/ProductCard';

export const revalidate = 3600; // Revalidate static content once every hour

export default async function Home() {
  // Fetch live categories and featured products directly from SQLite database on the server
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    take: 6,
  });

  const featuredProductsRaw = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    take: 4,
  });

  // Cast products to fit ProductType interface safely
  const featuredProducts = featuredProductsRaw as unknown as ProductType[];

  // Fetch a couple of real reviews
  const reviews = await prisma.review.findMany({
    where: { isActive: true },
    include: {
      user: {
        select: { name: true },
      },
      product: {
        select: { name: true },
      },
    },
    take: 3,
  });

  return (
    <>
      <Navbar />
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-bg py-24 sm:py-32">
        {/* Soft background visual accents */}
        <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-brand-beige/20 blur-3xl" />
        <div className="absolute bottom-0 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-brand-rose/5 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column Text */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-beige/35 border border-brand-beige/50">
                <Sparkles className="h-4 w-4 text-brand-brown animate-pulse" />
                <span className="text-[10px] font-bold tracking-widest font-sans text-brand-brown uppercase">
                  100% Handcrafted Luxury
                </span>
              </div>
              
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-brand-text leading-[1.1]">
                Handmade Crochet Pieces <br className="hidden sm:inline" />
                <span className="font-medium italic text-brand-brown">Made With Care</span>
              </h1>
              
              <p className="max-w-xl text-base sm:text-lg font-sans text-brand-text/80 leading-relaxed">
                Soft, unique, and carefully crafted crochet products for gifts, style, babies, and everyday comfort.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto pt-4">
                <Link
                  href="/shop"
                  className="flex items-center justify-center gap-2 rounded-2xl bg-brand-brown px-8 py-4 text-sm font-semibold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg hover-lift"
                >
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/custom-order"
                  className="flex items-center justify-center gap-2 rounded-2xl border border-brand-beige bg-brand-card px-8 py-4 text-sm font-semibold tracking-wide font-sans text-brand-text hover:bg-brand-beige/25 transition-all duration-300 hover-lift"
                >
                  Request Custom Order
                </Link>
              </div>
            </div>

            {/* Right Column Image Hero Frame */}
            <div className="lg:col-span-5 relative w-full aspect-square sm:max-w-md mx-auto lg:max-w-none">
              <div className="absolute inset-0 rounded-3xl border-2 border-dashed border-brand-beige/60 translate-x-4 translate-y-4" />
              <div className="relative h-full w-full rounded-3xl overflow-hidden shadow-xl border border-brand-beige bg-brand-card">
                <Image
                  src="/assets/logo.svg"
                  alt="Loom and Petal Crochet Hook illustration"
                  fill
                  className="object-cover p-6"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PROMISE VALUE PILLARS */}
      <section className="bg-brand-card py-12 border-y border-brand-beige/35">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl p-3.5 bg-brand-bg border border-brand-beige/30 text-brand-brown shrink-0">
                <Heart className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-serif text-lg font-semibold text-brand-text">Premium Yarns</h4>
                <p className="text-xs font-sans text-brand-text/75 leading-relaxed mt-1">
                  We use organic cotton cord, premium bamboo thread, and baby-safe chenille.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="rounded-2xl p-3.5 bg-brand-bg border border-brand-beige/30 text-brand-brown shrink-0">
                <Gift className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-serif text-lg font-semibold text-brand-text">Aesthetic Gifts</h4>
                <p className="text-xs font-sans text-brand-text/75 leading-relaxed mt-1">
                  Heirloom products wrapped in luxury linen pouches with customizable cards.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="rounded-2xl p-3.5 bg-brand-bg border border-brand-beige/30 text-brand-brown shrink-0">
                <ShieldCheck className="h-6 w-6 stroke-[1.5]" />
              </div>
              <div>
                <h4 className="font-serif text-lg font-semibold text-brand-text">Trustworthy Crafts</h4>
                <p className="text-xs font-sans text-brand-text/75 leading-relaxed mt-1">
                  Hand-linked stitch by stitch by dedicated craft artisans with custom order safety.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES SECTION */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <span className="text-[10px] font-bold tracking-widest font-sans text-brand-brown uppercase">
              Curated Collections
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
              Browse by <span className="font-medium italic text-brand-brown">Category</span>
            </h2>
            <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${category.slug}`}
                className="group relative bg-brand-card rounded-3xl border border-brand-beige/25 shadow-sm p-6 overflow-hidden flex flex-col justify-between h-72 transition-all duration-500 hover:shadow-md hover:border-brand-brown/30"
              >
                <div>
                  <h3 className="font-serif text-xl font-medium text-brand-text group-hover:text-brand-brown transition-colors duration-300">
                    {category.name}
                  </h3>
                  <p className="text-xs font-sans text-brand-text/70 line-clamp-3 leading-relaxed mt-3 max-w-[200px]">
                    {category.description}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide font-sans text-brand-brown uppercase mt-4">
                  Explore Collection
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
                {/* Decorative Category vector drawing inside card */}
                {category.image && (
                  <div className="absolute right-0 bottom-0 h-44 w-44 opacity-25 group-hover:opacity-35 transition-opacity duration-300 -mr-6 -mb-6 pointer-events-none">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      className="object-contain transform rotate-6 transition-transform duration-500 group-hover:rotate-12"
                    />
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      <section className="bg-brand-card py-20 sm:py-28 border-y border-brand-beige/35">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between mb-16 gap-4">
            <div className="space-y-3 text-center sm:text-left">
              <span className="text-[10px] font-bold tracking-widest font-sans text-brand-brown uppercase">
                Boutique Favorites
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
                Featured <span className="font-medium italic text-brand-brown">Collections</span>
              </h2>
            </div>
            <Link
              href="/shop"
              className="flex items-center gap-1.5 text-xs font-bold tracking-wider font-sans text-brand-brown uppercase hover:underline"
            >
              View Full Shop
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. CUSTOM ORDER CALL TO ACTION */}
      <section className="py-20 sm:py-28 bg-brand-bg relative overflow-hidden">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-8 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-beige/30 border border-brand-beige/50 text-brand-brown">
            <Gift className="h-4.5 w-4.5 stroke-[1.8]" />
            <span className="text-[9px] font-bold tracking-widest font-sans uppercase">
              Bespoke Handcrafted Gifts
            </span>
          </div>

          <h2 className="font-serif text-4xl sm:text-5xl font-light text-brand-text leading-tight max-w-2xl mx-auto">
            Have a Specific Vision? <br />
            <span className="font-medium italic text-brand-brown">We Accept Custom Orders</span>
          </h2>
          
          <p className="max-w-xl text-base font-sans text-brand-text/75 leading-relaxed mx-auto">
            From nursery room color schemes to customized blanket sizes or special bag straps, we bring your unique designs to life. Submit references safely.
          </p>

          {/* Secure Custom Order Notice Box */}
          <div className="max-w-lg mx-auto bg-brand-card p-5 rounded-2xl border border-brand-beige/40 shadow-sm">
            <p className="text-xs font-sans font-medium text-brand-brown/85 italic leading-relaxed">
              &ldquo;Custom orders are confirmed only after design, price, and delivery time are agreed.&rdquo;
            </p>
          </div>

          <div className="pt-4">
            <Link
              href="/custom-order"
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-brand-brown px-8 py-4 text-sm font-semibold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg hover-lift"
            >
              Start Your Inquiry
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section className="bg-brand-card py-20 sm:py-28 border-t border-brand-beige/35">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <span className="text-[10px] font-bold tracking-widest font-sans text-brand-brown uppercase">
              Boutique Reviews
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
              Trusted by <span className="font-medium italic text-brand-brown">Our Customers</span>
            </h2>
            <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-brand-bg/50 border border-brand-beige/30 p-8 rounded-3xl flex flex-col justify-between relative shadow-[0_4px_16px_rgba(46,42,39,0.01)]"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex text-brand-brown gap-0.5 mb-4">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <span key={i} className="text-base">★</span>
                    ))}
                  </div>
                  <p className="text-xs font-sans font-medium text-brand-brown/85 italic mb-3 block">
                    Product: {review.product?.name}
                  </p>
                  <p className="text-sm font-sans text-brand-text/80 leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
                <div className="border-t border-brand-beige/30 mt-6 pt-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-beige/40 flex items-center justify-center font-serif text-sm text-brand-brown font-semibold uppercase">
                    {review.user?.name.charAt(0)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold font-sans text-brand-text">{review.user?.name}</span>
                    <span className="text-[9px] font-sans text-brand-text/50">Verified Purchaser</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. INSTAGRAM STYLE GALLERY GRID */}
      <section className="py-20 sm:py-28 border-t border-brand-beige/35">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <span className="text-[10px] font-bold tracking-widest font-sans text-brand-brown uppercase">
              Handcraft Showcase
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
              Loom &amp; Petal <span className="font-medium italic text-brand-brown">Gallery</span>
            </h2>
            <p className="text-xs font-sans text-brand-text/65 leading-relaxed max-w-md mx-auto">
              Follow our daily workshop stitches, yarn selections, and recently shipped custom order pieces.
            </p>
            <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="relative aspect-square bg-brand-bg rounded-2xl overflow-hidden shadow-sm border border-brand-beige/20 group">
              <Image src="/assets/prod-hobo.svg" alt="Hobo Bag details" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="relative aspect-square bg-brand-bg rounded-2xl overflow-hidden shadow-sm border border-brand-beige/20 group">
              <Image src="/assets/prod-tote.svg" alt="Organic cotton cord tote" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="relative aspect-square bg-brand-bg rounded-2xl overflow-hidden shadow-sm border border-brand-beige/20 group">
              <Image src="/assets/prod-fawn.svg" alt="Snuggly plush fawn" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="relative aspect-square bg-brand-bg rounded-2xl overflow-hidden shadow-sm border border-brand-beige/20 group">
              <Image src="/assets/prod-cardigan.svg" alt="Waffle stitches" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
