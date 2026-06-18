import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import LogoutButton from '@/components/layout/LogoutButton';
import { ShoppingBag, Gift, User, ShieldCheck, Mail, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react';

export default async function AccountPage() {
  // 1. Fetch user session
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  // 2. Query order history
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      items: true
    }
  });

  // 3. Query custom design requests
  const customRequests = await prisma.customOrderRequest.findMany({
    where: { email: user.email },
    orderBy: { createdAt: 'desc' },
  });

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  // Status Badge styles helpers
  const getOrderStatusClass = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'PROCESSING':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'SHIPPED':
        return 'bg-indigo-50 text-indigo-800 border-indigo-200';
      case 'COMPLETED':
        return 'bg-brand-sage/10 text-[#546e61] border-brand-sage/20';
      case 'CANCELLED':
        return 'bg-brand-rose/10 text-brand-rose border-brand-rose/20';
      default:
        return 'bg-stone-50 text-stone-700 border-stone-200';
    }
  };

  const getCustomStatusClass = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'UNDER_REVIEW':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'ACCEPTED':
        return 'bg-brand-sage/10 text-[#546e61] border-brand-sage/20';
      case 'REJECTED':
        return 'bg-brand-rose/10 text-brand-rose border-brand-rose/20';
      default:
        return 'bg-stone-50 text-stone-700 border-stone-200';
    }
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b border-brand-beige/35 mb-10">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-brand-text">
              Customer <span className="font-medium italic text-brand-brown">Dashboard</span>
            </h1>
            <p className="text-xs font-sans text-brand-text/60">
              Manage your orders, custom craft inquiries, and account details.
            </p>
          </div>
          <div className="flex items-center gap-4">
            {user.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-brown px-5 py-2.5 text-xs font-bold font-sans tracking-wide text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-sm"
              >
                Admin Panel
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Profile Summary Card */}
          <div className="lg:col-span-4 bg-brand-card rounded-3xl border border-brand-beige/25 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-brand-beige/30 flex items-center justify-center font-serif text-xl text-brand-brown font-semibold uppercase">
                {user.name.charAt(0)}
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="font-serif text-lg font-semibold text-brand-text truncate">{user.name}</h3>
                <span className="inline-flex px-2 py-0.5 rounded text-[9px] font-bold font-sans bg-brand-brown/10 text-brand-brown uppercase tracking-wider">
                  {user.role} Account
                </span>
              </div>
            </div>

            <div className="border-t border-brand-beige/20 pt-6 space-y-4 text-xs font-sans text-brand-text/80">
              <div className="flex items-center gap-3">
                <Mail className="h-4.5 w-4.5 text-brand-brown shrink-0 stroke-[1.5]" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4.5 w-4.5 text-brand-brown shrink-0 stroke-[1.5]" />
                <span>Member since {formatDate(user.createdAt)}</span>
              </div>
            </div>

            <div className="bg-brand-bg/50 p-4.5 rounded-2xl border border-brand-beige/25 flex gap-3 text-[10px] font-sans text-brand-text/60 leading-relaxed">
              <ShieldCheck className="h-5 w-5 text-brand-sage shrink-0 mt-0.5" />
              <span>
                Your privacy and security are protected. We securely verify all requests before processing quotes.
              </span>
            </div>
          </div>

          {/* Right Side: Tab Lists */}
          <div className="lg:col-span-8 space-y-10">
            {/* Orders Section */}
            <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-brand-beige/35">
                <ShoppingBag className="h-5 w-5 text-brand-brown stroke-[1.5]" />
                <h3 className="font-serif text-xl font-semibold text-brand-text">Your Order History</h3>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-10 space-y-4">
                  <span className="text-2xl">🧶</span>
                  <h4 className="font-serif text-base font-semibold text-brand-text">No Orders Placed Yet</h4>
                  <p className="text-xs font-sans text-brand-text/65 max-w-xs mx-auto">
                    Explore our collections to discover premium, slowly hand-crocheted boutique items.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/shop"
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-brown/10 text-brand-brown hover:bg-brand-brown hover:text-white px-5 py-2.5 text-xs font-bold font-sans tracking-wide transition-all duration-300"
                    >
                      Shop Collection
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-brand-beige/35 rounded-2xl p-5 hover:border-brand-brown/20 transition-all duration-300 space-y-4"
                    >
                      {/* Order Header info */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-beige/20 pb-3">
                        <div className="space-y-1">
                          <span className="text-xs font-bold font-sans text-brand-brown tracking-wider">
                            {order.orderNumber}
                          </span>
                          <p className="text-[10px] font-sans text-brand-text/50">
                            Placed on {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-bold font-sans uppercase tracking-wide border ${getOrderStatusClass(order.status)}`}>
                            {order.status}
                          </span>
                          <span className="text-sm font-bold font-sans text-brand-text">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>

                      {/* Items mini list */}
                      <div className="space-y-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-center text-xs font-sans text-brand-text/80">
                            <span className="truncate pr-4">
                              {item.name} <span className="text-brand-text/50">({item.color} / {item.size})</span>
                            </span>
                            <span className="font-semibold shrink-0">
                              {item.quantity} &times; {formatPrice(item.price)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Order Footer info */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-sans text-brand-text/50 pt-2 border-t border-brand-beige/15">
                        <span>Payment: <span className="font-semibold text-brand-text">{order.paymentMethod}</span></span>
                        <span>Ship to: <span className="font-semibold text-brand-text">{order.city}, {order.state}</span></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Design Requests Section */}
            <div className="bg-brand-card rounded-3xl border border-brand-beige/25 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-brand-beige/35">
                <Gift className="h-5 w-5 text-brand-brown stroke-[1.5]" />
                <h3 className="font-serif text-xl font-semibold text-brand-text">Custom Design Inquiries</h3>
              </div>

              {customRequests.length === 0 ? (
                <div className="text-center py-10 space-y-4">
                  <span className="text-2xl">🎁</span>
                  <h4 className="font-serif text-base font-semibold text-brand-text">No Custom Inquiries Submitted</h4>
                  <p className="text-xs font-sans text-brand-text/65 max-w-xs mx-auto">
                    Do you have a specific size, color palette, or yarn texture in mind? Request a custom craft quote today.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/custom-order"
                      className="inline-flex items-center gap-2 rounded-xl bg-brand-brown/10 text-brand-brown hover:bg-brand-brown hover:text-white px-5 py-2.5 text-xs font-bold font-sans tracking-wide transition-all duration-300"
                    >
                      Start Custom Inquiry
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {customRequests.map((req) => (
                    <div
                      key={req.id}
                      className="border border-brand-beige/35 rounded-2xl p-5 hover:border-brand-brown/20 transition-all duration-300 space-y-4"
                    >
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-beige/20 pb-3">
                        <div className="space-y-1">
                          <h4 className="text-sm font-serif font-semibold text-brand-text">
                            {req.productType}
                          </h4>
                          <p className="text-[10px] font-sans text-brand-text/50">
                            Requested on {formatDate(req.createdAt)}
                          </p>
                        </div>
                        <div>
                          <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-bold font-sans uppercase tracking-wide border ${getCustomStatusClass(req.status)}`}>
                            {req.status}
                          </span>
                        </div>
                      </div>

                      {/* Specs details grid */}
                      <div className="grid grid-cols-2 gap-4 text-xs font-sans text-brand-text/85">
                        <div>
                          <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Color Scheme</span>
                          <span className="font-medium mt-0.5 block">{req.preferredColor}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Dimensions / Size</span>
                          <span className="font-medium mt-0.5 block">{req.size}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Budget Limit</span>
                          <span className="font-medium mt-0.5 block">{req.budgetRange}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block">Required By</span>
                          <span className="font-semibold text-brand-brown mt-0.5 block">{formatDate(req.requiredDate)}</span>
                        </div>
                      </div>

                      {/* Description Message */}
                      <div className="bg-brand-bg/40 p-3.5 rounded-xl border border-brand-beige/15 text-xs font-sans text-brand-text/75 leading-relaxed">
                        <span className="text-[10px] font-semibold text-brand-text/45 uppercase tracking-wider block mb-1">Your Message</span>
                        {req.message}
                      </div>

                      {/* Attached reference file check */}
                      {req.referenceImageUrl && (
                        <div className="flex items-center gap-2 pt-2 text-[10px] font-sans text-brand-text/50">
                          <CheckCircle2 className="h-3.5 w-3.5 text-brand-sage" />
                          <span>Reference attachment upload is successfully validated and stored.</span>
                          <a
                            href={req.referenceImageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-brand-brown hover:underline ml-1"
                          >
                            View File
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
