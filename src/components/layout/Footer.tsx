import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Compass } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-card border-t border-brand-beige/35 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Col */}
          <div className="flex flex-col space-y-5">
            <div className="flex flex-col">
              <span className="font-serif text-2xl font-medium tracking-wider text-brand-text">
                Loom &amp; Petal
              </span>
              <span className="text-[9px] font-sans tracking-[0.25em] text-brand-brown font-semibold uppercase mt-0.5">
                Handmade Boutique
              </span>
            </div>
            <p className="text-sm font-sans text-brand-text/75 leading-relaxed">
              Carefully hand-knitted and crocheted boutique pieces, crafted with organic cotton and soft wool. Built for style, nursery comfort, and bespoke lifelong gifting.
            </p>
            {/* Social Links */}
            <div className="flex items-center space-x-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full p-2 text-brand-text/70 bg-brand-bg hover:bg-brand-beige/30 hover:text-brand-brown transition-all duration-300"
                title="Instagram"
              >
                <svg
                  className="h-4.5 w-4.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full p-2 text-brand-text/70 bg-brand-bg hover:bg-brand-beige/30 hover:text-brand-brown transition-all duration-300"
                title="Pinterest"
              >
                <Compass className="h-4.5 w-4.5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full p-2 text-brand-text/70 bg-brand-bg hover:bg-brand-beige/30 hover:text-brand-brown transition-all duration-300"
                title="Facebook"
              >
                <svg
                  className="h-4.5 w-4.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col space-y-4">
            <h3 className="font-serif text-base font-semibold tracking-wide text-brand-text">
              Shop Collections
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/shop" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/shop?category=crochet-bags" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Crochet Bags &amp; Totes
                </Link>
              </li>
              <li>
                <Link href="/shop?category=baby-crochet-clothes" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Baby Clothes &amp; Sets
                </Link>
              </li>
              <li>
                <Link href="/shop?category=amigurumi-plushies" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Plushies &amp; Amigurumi
                </Link>
              </li>
              <li>
                <Link href="/custom-order" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300 font-medium">
                  Custom Order Inquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="flex flex-col space-y-4">
            <h3 className="font-serif text-base font-semibold tracking-wide text-brand-text">
              Customer Support
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link href="/about" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Our Handcraft Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Get in Touch
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Making &amp; Delivery FAQ
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Shipping &amp; Return Policies
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  Privacy &amp; Security
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="flex flex-col space-y-4">
            <h3 className="font-serif text-base font-semibold tracking-wide text-brand-text">
              Boutique Studio
            </h3>
            <ul className="space-y-3.5">
              <li className="flex items-start gap-3">
                <MapPin className="h-4.5 w-4.5 text-brand-brown mt-0.5 shrink-0 stroke-[1.5]" />
                <span className="text-sm font-sans text-brand-text/75 leading-relaxed">
                  Loom &amp; Petal Studio, Cozy Hollow Lane, Organic Hills
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4.5 w-4.5 text-brand-brown shrink-0 stroke-[1.5]" />
                <a href="mailto:hello@loomandpetal.com" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  hello@loomandpetal.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4.5 w-4.5 text-brand-brown shrink-0 stroke-[1.5]" />
                <a href="tel:+1234567890" className="text-sm font-sans text-brand-text/75 hover:text-brand-brown transition-colors duration-300">
                  +1 (234) 567-890
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-brand-beige/35 mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-sans text-brand-text/50">
            &copy; {currentYear} Loom &amp; Petal. All rights reserved. Made with Care.
          </p>
          <div className="flex items-center space-x-6 text-xs font-sans text-brand-text/50">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-sage" />
              Secure SSL Checkout
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-beige animate-pulse" />
              Artisanal Handcraft
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
