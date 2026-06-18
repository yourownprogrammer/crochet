'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, ShoppingBag, Landmark, ArrowRight, ShieldCheck, Mail } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || 'LP-2026-UNKNOWN';

  // Bank details placeholder for transfer instructions
  const bankDetails = {
    bankName: 'Loom & Petal Artisanal Bank',
    accountName: 'Loom & Petal LLC',
    accountNumber: '4029-9182-0192',
    routingNumber: '021000021',
    swiftCode: 'LOOMUS33XXX',
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8 flex-1 w-full text-center space-y-8 animate-slide-in">
        {/* Success Icon */}
        <div className="mx-auto w-20 h-20 bg-brand-sage/10 text-brand-sage rounded-full flex items-center justify-center shadow-sm">
          <CheckCircle className="h-12 w-12 stroke-[1.5]" />
        </div>

        {/* Success Headings */}
        <div className="space-y-3">
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
            Thank You for <span className="font-medium italic text-brand-brown">Your Order!</span>
          </h1>
          <p className="text-sm font-sans text-brand-text/75 max-w-md mx-auto leading-relaxed">
            Your handcrafted crochet order has been securely received by our design studio. A confirmation has been sent to your email.
          </p>
        </div>

        {/* Order Reference Card */}
        <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/30 shadow-sm max-w-md mx-auto space-y-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold font-sans tracking-widest text-brand-text/50 uppercase">Order Reference</span>
            <span className="text-lg font-bold font-sans text-brand-brown tracking-wider mt-1">{orderNumber}</span>
          </div>

          <div className="border-t border-brand-beige/25 pt-4 flex items-center justify-center gap-2 text-xs font-sans text-brand-text/60">
            <ShieldCheck className="h-4.5 w-4.5 text-brand-sage" />
            <span>Secure Transaction Complete</span>
          </div>
        </div>

        {/* Bank Wire Details (Displays if needed, generic placeholder instructions) */}
        <div className="bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm max-w-lg mx-auto text-left space-y-5">
          <div className="flex items-center gap-3 text-brand-text pb-3 border-b border-brand-beige/35">
            <Landmark className="h-5 w-5 text-brand-brown stroke-[1.5]" />
            <h3 className="font-serif text-base font-semibold">Payment Instruction</h3>
          </div>

          <div className="space-y-4 text-xs font-sans leading-relaxed text-brand-text/80">
            <p>
              If you selected <span className="font-semibold text-brand-brown">Direct Bank Transfer</span> as your payment method, please transfer the order total price to our artisanal studio account below:
            </p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 bg-brand-bg/50 p-4 rounded-xl border border-brand-beige/20 font-sans">
              <span className="text-brand-text/50">Bank Name:</span>
              <span className="font-bold text-brand-text">{bankDetails.bankName}</span>

              <span className="text-brand-text/50">Account Name:</span>
              <span className="font-semibold text-brand-text">{bankDetails.accountName}</span>

              <span className="text-brand-text/50">Account Number:</span>
              <span className="font-bold text-brand-brown font-mono text-sm tracking-wide">{bankDetails.accountNumber}</span>

              <span className="text-brand-text/50">Routing Number:</span>
              <span className="font-semibold text-brand-text">{bankDetails.routingNumber}</span>

              <span className="text-brand-text/50">Swift Code:</span>
              <span className="font-semibold text-brand-text">{bankDetails.swiftCode}</span>
            </div>

            <p className="text-[10px] text-brand-rose font-semibold italic">
              * Important: Please use your Order Reference Code ({orderNumber}) as the transaction reference. Orders are prepared and shipped only after payment clears.
            </p>
          </div>
        </div>

        {/* Bottom Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-md mx-auto">
          <Link
            href="/shop"
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-brand-brown px-8 py-3.5 text-xs font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            Continue Shopping
          </Link>
          <Link
            href="/account"
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl border border-brand-beige bg-brand-card px-8 py-3.5 text-xs font-bold tracking-wide font-sans text-brand-text hover:bg-brand-beige/25 transition-all duration-300"
          >
            View Your Orders
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2.5 text-[10px] font-sans text-brand-text/45 pt-6">
          <Mail className="h-4 w-4" />
          <span>Need help? Contact hello@loomandpetal.com</span>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] bg-[#FAF7F2]">
        <div className="w-8 h-8 border-2 border-[#8B5E3C] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  );
}
