'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag, ArrowRight, Trash2, ShieldCheck, Heart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const shippingCost = cartCount > 0 ? 500 : 0; // Flat $5.00 shipping in cents
  const totalCost = cartTotal + shippingCost;

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Title Header */}
        <div className="text-center space-y-3 mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Your Shopping <span className="font-medium italic text-brand-brown">Cart</span>
          </h1>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        {cart.length === 0 ? (
          /* Empty Cart State */
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6 bg-brand-card rounded-3xl border border-brand-beige/25 p-8 max-w-md mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-full bg-brand-beige/20 flex items-center justify-center text-brand-brown">
              <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-brand-text">Your Cart is Empty</h2>
            <p className="text-sm font-sans text-brand-text/70 leading-relaxed max-w-xs">
              Looks like you haven&apos;t added any handcrafted crochet pieces to your bag yet.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-brown px-8 py-3.5 text-xs font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Browse Our Shop
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* Cart Listing */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-8 space-y-6">
              {cart.map((item) => {
                const activePrice = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-brand-card p-5 rounded-2xl border border-brand-beige/25 shadow-[0_4px_16px_rgba(46,42,39,0.01)] transition-all duration-300 hover:border-brand-brown/20"
                  >
                    {/* Product Image & Details */}
                    <div className="flex items-center gap-4 flex-1">
                      <div className="relative w-20 h-20 bg-brand-bg rounded-xl overflow-hidden shrink-0 border border-brand-beige/20">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover object-center"
                        />
                      </div>
                      <div className="space-y-1">
                        <Link href={`/products/${item.slug}`} className="font-serif text-base font-semibold text-brand-text hover:text-brand-brown transition-colors">
                          {item.name}
                        </Link>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-semibold font-sans uppercase tracking-wider text-brand-text/55">
                          <span>Color: <span className="text-brand-brown">{item.color}</span></span>
                          <span>|</span>
                          <span>Size: <span className="text-brand-brown">{item.size}</span></span>
                        </div>
                        <div className="pt-1.5 sm:hidden">
                          <span className="text-sm font-semibold font-sans text-brand-text">
                            {formatPrice(activePrice)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity controls and pricing */}
                    <div className="flex items-center justify-between sm:justify-end gap-8 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-brand-beige/50 rounded-lg overflow-hidden bg-white shadow-sm shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2.5 py-1.5 text-brand-text hover:bg-brand-beige/20 font-semibold"
                        >
                          -
                        </button>
                        <span className="px-3 py-1.5 text-xs font-semibold font-sans text-brand-text w-9 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2.5 py-1.5 text-brand-text hover:bg-brand-beige/20 font-semibold"
                        >
                          +
                        </button>
                      </div>

                      {/* Line Item Total Price (desktop) */}
                      <div className="hidden sm:flex flex-col text-right w-24">
                        <span className="text-sm font-bold font-sans text-brand-text">
                          {formatPrice(activePrice * item.quantity)}
                        </span>
                        <span className="text-[10px] font-sans text-brand-text/50 mt-0.5">
                          {formatPrice(activePrice)} each
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded-xl text-brand-text/45 hover:text-brand-rose hover:bg-brand-rose/5 transition-all duration-300"
                        title="Remove Item"
                      >
                        <Trash2 className="h-4.5 w-4.5 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Order Summary Card */}
            <div className="lg:col-span-4 bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm space-y-6">
              <h3 className="font-serif text-lg font-semibold text-brand-text pb-3 border-b border-brand-beige/35">
                Order Summary
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-sans text-brand-text/85">
                  <span>Cart Items Subtotal</span>
                  <span className="font-bold text-brand-text">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-sans text-brand-text/85">
                  <span>Flat Rate Shipping</span>
                  <span className="font-bold text-brand-text">{formatPrice(shippingCost)}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-sans text-brand-text/85">
                  <span>Estimated Taxes</span>
                  <span className="font-medium text-brand-text/50">Calculated at checkout</span>
                </div>
                
                <div className="border-t border-brand-beige/35 pt-4 flex items-baseline justify-between">
                  <span className="text-sm font-bold font-sans text-brand-text">Total Price</span>
                  <span className="text-xl font-bold font-sans text-brand-brown">{formatPrice(totalCost)}</span>
                </div>
              </div>

              {/* Secure checkout badges */}
              <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-beige/25 flex gap-3 text-[10px] font-sans text-brand-text/60 leading-relaxed">
                <ShieldCheck className="h-5 w-5 text-brand-sage shrink-0 mt-0.5" />
                <span>
                  Prices calculated securely on backend server. Secure SSL encryption protecting payment methods.
                </span>
              </div>

              <div className="pt-2">
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-brown py-4 text-sm font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg hover-lift"
                >
                  Proceed to Secure Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
