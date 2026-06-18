'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, ShoppingBag, CreditCard, Tag, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartTotal, cartCount, clearCart } = useCart();

  // Form inputs state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<{ code: string; type: string; value: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Redirect to cart if empty
  useEffect(() => {
    if (cart.length === 0 && !isSubmitting) {
      router.push('/cart');
    }
  }, [cart, router, isSubmitting]);

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  // Live client calculations for preview only
  const shippingCost = 500; // Flat $5.00 shipping in cents
  
  let couponDiscount = 0;
  if (activeCoupon) {
    if (activeCoupon.type === 'PERCENTAGE') {
      couponDiscount = Math.round((cartTotal * activeCoupon.value) / 100);
    } else {
      couponDiscount = activeCoupon.value;
    }
  }

  const liveTotal = Math.max(0, cartTotal - couponDiscount + shippingCost);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');

    if (!couponCode) return;

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Invalid coupon code.');
      }

      setActiveCoupon(result.coupon);
      setCouponSuccess(`Coupon "${result.coupon.code.toUpperCase()}" applied successfully!`);
    } catch (err: any) {
      setActiveCoupon(null);
      setCouponError(err.message || 'Failed to apply coupon.');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setCheckoutError('');

    if (!fullName || !email || !phone || !addressLine1 || !city || !state || !postalCode) {
      setCheckoutError('Please enter all required shipping details.');
      setIsSubmitting(false);
      return;
    }

    try {
      // Compile order payload (backend calculates final rates securely)
      const orderPayload = {
        fullName,
        email,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        postalCode,
        country,
        paymentMethod,
        couponCode: activeCoupon?.code || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        })),
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to process order checkout.');
      }

      // Success: Clear cart and redirect
      clearCart();
      router.push(`/checkout/success?orderNumber=${result.orderNumber}`);
    } catch (err: any) {
      setCheckoutError(err.message || 'An unexpected checkout failure occurred.');
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) return null;

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Title */}
        <div className="text-center space-y-3 mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Secure Checkout <span className="font-medium italic text-brand-brown">Portal</span>
          </h1>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Checkout Forms */}
          <form onSubmit={handleCheckoutSubmit} className="lg:col-span-7 space-y-8">
            {checkoutError && (
              <div className="bg-brand-rose/5 border border-brand-rose/30 p-4.5 rounded-2xl flex items-start gap-3.5 text-brand-rose text-xs font-sans font-medium">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{checkoutError}</span>
              </div>
            )}

            {/* Section 1: Customer Contact info */}
            <div className="bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm space-y-5">
              <h3 className="font-serif text-lg font-semibold text-brand-text pb-2 border-b border-brand-beige/35">
                Contact Information
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="email" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Email Address <span className="text-brand-rose">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    placeholder="customer@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="phone" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Phone Number <span className="text-brand-rose">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    required
                    placeholder="+1 (234) 567-890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Shipping Address */}
            <div className="bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm space-y-5">
              <h3 className="font-serif text-lg font-semibold text-brand-text pb-2 border-b border-brand-beige/35">
                Shipping Address
              </h3>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="full-name" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Recipient Full Name <span className="text-brand-rose">*</span>
                  </label>
                  <input
                    type="text"
                    id="full-name"
                    required
                    placeholder="e.g. Abish Kumar"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8 space-y-2">
                    <label htmlFor="address-1" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Address Line 1 <span className="text-brand-rose">*</span>
                    </label>
                    <input
                      type="text"
                      id="address-1"
                      required
                      placeholder="Street Address, P.O. Box"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>
                  
                  <div className="sm:col-span-4 space-y-2">
                    <label htmlFor="address-2" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Apt / Suite
                    </label>
                    <input
                      type="text"
                      id="address-2"
                      placeholder="e.g. Apt 4B"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="city" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      City <span className="text-brand-rose">*</span>
                    </label>
                    <input
                      type="text"
                      id="city"
                      required
                      placeholder="New York"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="state" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      State / Region <span className="text-brand-rose">*</span>
                    </label>
                    <input
                      type="text"
                      id="state"
                      required
                      placeholder="NY"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="zip" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Postal / ZIP Code <span className="text-brand-rose">*</span>
                    </label>
                    <input
                      type="text"
                      id="zip"
                      required
                      placeholder="10001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="country" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Country <span className="text-brand-rose">*</span>
                  </label>
                  <select
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none shadow-sm h-[42px]"
                  >
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Nepal">Nepal</option>
                    <option value="Germany">Germany</option>
                    <option value="Australia">Australia</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Payment Options */}
            <div className="bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm space-y-5">
              <h3 className="font-serif text-lg font-semibold text-brand-text pb-2 border-b border-brand-beige/35">
                Payment Method
              </h3>
              
              <div className="space-y-3.5">
                <label
                  onClick={() => setPaymentMethod('Cash on Delivery')}
                  className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                    paymentMethod === 'Cash on Delivery'
                      ? 'border-brand-brown bg-brand-brown/5 text-brand-brown'
                      : 'border-brand-beige/40 hover:border-brand-brown/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => {}}
                    className="h-4 w-4 accent-brand-brown"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold font-sans uppercase tracking-wide">Cash on Delivery</span>
                    <span className="text-[10px] font-sans text-brand-text/60 mt-0.5">Pay in cash directly upon order arrival.</span>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod('Bank Transfer')}
                  className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                    paymentMethod === 'Bank Transfer'
                      ? 'border-brand-brown bg-brand-brown/5 text-brand-brown'
                      : 'border-brand-beige/40 hover:border-brand-brown/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'Bank Transfer'}
                    onChange={() => {}}
                    className="h-4 w-4 accent-brand-brown"
                  />
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-sans uppercase tracking-wide">Direct Bank Transfer</span>
                      <span className="inline-flex px-2 py-0.5 rounded text-[8px] font-bold font-sans bg-brand-rose/10 text-brand-rose uppercase">
                        Placeholder
                      </span>
                    </div>
                    <span className="text-[10px] font-sans text-brand-text/60 mt-0.5">Bank transfer instructions will display in success.</span>
                  </div>
                </label>
              </div>
            </div>
          </form>

          {/* Right Column: Order Cart Summary & Coupon Code */}
          <div className="lg:col-span-5 space-y-6">
            {/* Coupon Code Block */}
            <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/25 shadow-sm space-y-3.5">
              <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 flex items-center gap-2">
                <Tag className="h-4 w-4 text-brand-brown" />
                Apply Promotional Coupon
              </span>
              
              <form onSubmit={handleApplyCoupon} className="flex gap-2.5">
                <input
                  type="text"
                  placeholder="e.g. LOOM10 or WELCOME500"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="flex-1 bg-white border border-brand-beige/40 px-4 py-2.5 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none placeholder:text-brand-text/30"
                />
                <button
                  type="submit"
                  className="bg-brand-brown hover:bg-brand-brown-dark text-white px-5 rounded-xl text-xs font-bold font-sans tracking-wide transition-colors"
                >
                  Apply
                </button>
              </form>

              {couponError && (
                <div className="flex items-center gap-2 text-[10px] font-semibold font-sans text-brand-rose animate-shake">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {couponError}
                </div>
              )}

              {couponSuccess && (
                <div className="flex items-center gap-2 text-[10px] font-semibold font-sans text-brand-sage">
                  <CheckCircle className="h-3.5 w-3.5" />
                  {couponSuccess}
                </div>
              )}
            </div>

            {/* Cart Summary */}
            <div className="bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm space-y-6">
              <h3 className="font-serif text-lg font-semibold text-brand-text pb-3 border-b border-brand-beige/35 flex items-center justify-between">
                <span>Your Order</span>
                <span className="text-xs font-sans text-brand-text/50 font-normal">({cartCount} items)</span>
              </h3>

              {/* Items Mini List */}
              <div className="max-h-52 overflow-y-auto space-y-4 pr-1">
                {cart.map((item) => {
                  const activePrice = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price;
                  return (
                    <div key={item.id} className="flex items-center gap-3 justify-between text-xs">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <div className="relative w-10 h-10 bg-brand-bg rounded-lg overflow-hidden shrink-0 border border-brand-beige/20">
                          <Image src={item.image} alt={item.name} fill className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-brand-text truncate">{item.name}</p>
                          <p className="text-[9px] font-sans text-brand-text/45 uppercase tracking-wide truncate">
                            {item.color} / Size: {item.size}
                          </p>
                        </div>
                      </div>
                      <span className="font-sans font-bold text-brand-text shrink-0">
                        {item.quantity} &times; {formatPrice(activePrice)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Subtotal lines */}
              <div className="border-t border-brand-beige/35 pt-5 space-y-3.5">
                <div className="flex items-center justify-between text-xs font-sans text-brand-text/85">
                  <span>Cart Items Subtotal</span>
                  <span className="font-bold text-brand-text">{formatPrice(cartTotal)}</span>
                </div>
                
                {activeCoupon && (
                  <div className="flex items-center justify-between text-xs font-sans text-brand-rose">
                    <span className="flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5" />
                      Coupon Discount ({activeCoupon.code})
                    </span>
                    <span className="font-bold">- {formatPrice(couponDiscount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs font-sans text-brand-text/85">
                  <span>Flat Rate Shipping</span>
                  <span className="font-bold text-brand-text">{formatPrice(shippingCost)}</span>
                </div>

                <div className="border-t border-brand-beige/35 pt-4 flex items-baseline justify-between">
                  <span className="text-sm font-bold font-sans text-brand-text">Secure Final Total</span>
                  <span className="text-xl font-bold font-sans text-brand-brown">{formatPrice(liveTotal)}</span>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="bg-brand-bg/50 p-4 rounded-xl border border-brand-beige/25 flex gap-3 text-[10px] font-sans text-brand-text/60 leading-relaxed">
                <ShieldCheck className="h-5 w-5 text-brand-sage shrink-0 mt-0.5" />
                <span>
                  Our payment server calculates exact prices securely. By checking out, you authorize this order details.
                </span>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleCheckoutSubmit}
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-brand-brown py-4 text-sm font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark disabled:bg-brand-beige/85 transition-all duration-300 shadow-md hover:shadow-lg disabled:cursor-not-allowed hover-lift"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing Checkout...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4.5 w-4.5" />
                      Place Secure Order
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
