import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Compass, Sparkles, Heart, Leaf, ShieldCheck, ArrowRight } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex-1">
        {/* Header Title */}
        <div className="text-center space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-beige/35 border border-brand-beige/50 text-brand-brown">
            <Compass className="h-4 w-4 stroke-[1.8]" />
            <span className="text-[9px] font-bold tracking-widest font-sans uppercase">Our Handcraft Story</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Crafting Warmth, Stitch by <span className="font-medium italic text-brand-brown">Stitch</span>
          </h1>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        {/* Section 1: The Loom & Petal Philosophy */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center mb-24">
          <div className="lg:col-span-6 relative aspect-square bg-brand-bg rounded-3xl overflow-hidden shadow-sm border border-brand-beige/25">
            <Image
              src="/assets/logo.svg"
              alt="Loom & Petal crochet craftsmanship illustration"
              fill
              className="object-cover p-10"
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 text-brand-brown">
              <Sparkles className="h-4.5 w-4.5 text-brand-brown animate-pulse" />
              <span className="text-[10px] font-bold font-sans tracking-wider uppercase">The Art of Slow Craft</span>
            </div>
            
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-brand-text leading-tight">
              Handmade is More Than <br />
              <span className="font-medium italic text-brand-brown">Just a Production Method</span>
            </h2>

            <p className="text-sm font-sans text-brand-text/80 leading-relaxed">
              At Loom &amp; Petal, we believe that in an increasingly accelerated world, there is a deep, comforting luxury in things made slowly by hand. Every bag, baby bonnet, and cozy throw cardigan in our boutique begins as a single strand of premium natural yarn.
            </p>

            <p className="text-sm font-sans text-brand-text/80 leading-relaxed">
              Our designs are inspired by quiet mornings, linen textures, soft woodland animals, and vintage floral aesthetics. By choosing to work stitch by stitch, our artisans weave care, intent, and structural integrity directly into the tension of the loops.
            </p>
          </div>
        </div>

        {/* Section 2: Values & Sustainable Sourcing */}
        <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-8 sm:p-12 shadow-sm mb-24 space-y-12">
          <div className="text-center max-w-lg mx-auto space-y-3">
            <h3 className="font-serif text-xl sm:text-2xl font-medium text-brand-text">What Makes Us Trusted</h3>
            <p className="text-xs font-sans text-brand-text/70 leading-relaxed">
              From fibers to visual packaging, our handcraft ecosystem protects our makers and our customers alike.
            </p>
            <div className="w-8 h-[1px] bg-brand-beige mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="text-center space-y-3">
              <div className="mx-auto w-12 h-12 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-brown border border-brand-beige/20">
                <Leaf className="h-5.5 w-5.5 stroke-[1.5]" />
              </div>
              <h4 className="font-serif text-base font-semibold text-brand-text">Hypoallergenic Fibers</h4>
              <p className="text-xs font-sans text-brand-text/75 leading-relaxed max-w-xs mx-auto">
                We strictly use 100% organic cotton, breathable bamboo linen thread, and velvety-soft chenille yarn whitelisted for baby-safe sensitivities.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="mx-auto w-12 h-12 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-brown border border-brand-beige/20">
                <Heart className="h-5.5 w-5.5 stroke-[1.5]" />
              </div>
              <h4 className="font-serif text-base font-semibold text-brand-text">Ethically Hand-Stitched</h4>
              <p className="text-xs font-sans text-brand-text/75 leading-relaxed max-w-xs mx-auto">
                Every purchase directly empowers local cottage-industry crochet makers, providing sustainable livelihoods and fostering ancient craft traditions.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="mx-auto w-12 h-12 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-brown border border-brand-beige/20">
                <ShieldCheck className="h-5.5 w-5.5 stroke-[1.5]" />
              </div>
              <h4 className="font-serif text-base font-semibold text-brand-text">Lifelong Kept Heirlooms</h4>
              <p className="text-xs font-sans text-brand-text/75 leading-relaxed max-w-xs mx-auto">
                Because we hand-link and double-knot our stitch loops, our blankets and plushies maintain form and structural elasticity for generations.
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Call to Action */}
        <div className="text-center space-y-6 max-w-md mx-auto">
          <h3 className="font-serif text-2xl font-light text-brand-text">
            Experience the <span className="font-medium italic text-brand-brown">Handcrafted Luxury</span>
          </h3>
          <p className="text-xs font-sans text-brand-text/70 leading-relaxed">
            Browse our curated seasonal catalog of soft totes, toddler bonnets, plush fawn snugglers, and cozy waffle blankets.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <Link
              href="/shop"
              className="flex items-center justify-center gap-2 rounded-2xl bg-brand-brown px-8 py-3.5 text-xs font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover-lift"
            >
              Shop All Collections
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
