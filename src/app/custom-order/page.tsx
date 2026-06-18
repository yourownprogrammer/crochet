'use client';

import React, { useState } from 'react';
import { Gift, Sparkles, Send, FileText, CheckCircle, AlertCircle, HelpCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function CustomOrderPage() {
  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [productType, setProductType] = useState('Crochet Bag');
  const [preferredColor, setPreferredColor] = useState('');
  const [size, setSize] = useState('');
  const [budgetRange, setBudgetRange] = useState('$50 - $100');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [requiredDate, setRequiredDate] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);

  // Status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSubmitError('');
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Client-side validation: Max 5MB
    if (selectedFile.size > 5 * 1024 * 1024) {
      setSubmitError('File size is too large. Maximum allowed size is 5MB.');
      e.target.value = ''; // Reset input
      setFile(null);
      return;
    }

    // Client-side validation: Allowed Extensions
    const allowed = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];
    const ext = selectedFile.name.split('.').pop()?.toLowerCase() || '';
    if (!allowed.includes(ext)) {
      setSubmitError('Unsupported file type. Please upload a JPG, JPEG, PNG, WEBP, or PDF.');
      e.target.value = '';
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    // Pre-flight validation
    if (!fullName || !email || !phone || !message || !requiredDate || !deliveryLocation) {
      setSubmitError('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('productType', productType);
      formData.append('preferredColor', preferredColor || 'No preference');
      formData.append('size', size || 'Standard / Flexible');
      formData.append('budgetRange', budgetRange);
      formData.append('deliveryLocation', deliveryLocation);
      formData.append('requiredDate', requiredDate);
      formData.append('message', message);
      if (file) {
        formData.append('referenceImage', file);
      }

      const response = await fetch('/api/custom-order', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit custom inquiry.');
      }

      setIsSuccess(true);
    } catch (error: any) {
      setSubmitError(error.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        {/* Title Header */}
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-beige/35 border border-brand-beige/50 text-brand-brown">
            <Gift className="h-4 w-4 stroke-[1.8]" />
            <span className="text-[9px] font-bold tracking-widest font-sans uppercase">
              Bespoke Boutique Inquiry
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Custom Order <span className="font-medium italic text-brand-brown">Request</span>
          </h1>
          <p className="text-xs sm:text-sm font-sans text-brand-text/70 leading-relaxed max-w-md mx-auto">
            Design a custom keepsake baby blanket, an artisanal shoulder purse, or a customized amigurumi snuggle toy.
          </p>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        {/* Central Craft Note Banner */}
        <div className="bg-brand-card p-6 rounded-3xl border border-brand-beige/30 shadow-[0_4px_16px_rgba(46,42,39,0.01)] mb-10 text-center space-y-1">
          <div className="flex items-center justify-center gap-2 text-brand-brown">
            <Sparkles className="h-4.5 w-4.5 animate-pulse" />
            <span className="text-xs font-bold font-sans tracking-wide uppercase">Important Custom Order Note</span>
          </div>
          <p className="text-sm font-serif italic text-brand-brown/85 font-medium leading-relaxed max-w-xl mx-auto pt-2">
            &ldquo;Custom orders are confirmed only after design, price, and delivery time are agreed.&rdquo;
          </p>
        </div>

        {isSuccess ? (
          /* Success Portal State */
          <div className="bg-brand-card p-10 rounded-3xl border border-brand-sage/35 shadow-lg text-center space-y-6 animate-slide-in max-w-md mx-auto">
            <div className="mx-auto w-16 h-16 bg-brand-sage/10 text-brand-sage rounded-full flex items-center justify-center">
              <CheckCircle className="h-10 w-10 stroke-[1.5]" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-brand-text">Inquiry Received</h2>
            <p className="text-sm font-sans text-brand-text/75 leading-relaxed">
              Thank you, <span className="font-semibold text-brand-brown">{fullName}</span>! Your custom crochet design inquiry has been securely sent.
            </p>
            <p className="text-xs font-sans text-brand-text/60 leading-relaxed">
              Our artisanal design team will review your specifications and references. We will contact you at{' '}
              <span className="font-semibold text-brand-brown">{email}</span> within 24 to 48 hours to align on your draft, quote, and shipping times.
            </p>
            <div className="pt-4">
              <button
                onClick={() => {
                  setIsSuccess(false);
                  setFullName('');
                  setEmail('');
                  setPhone('');
                  setFile(null);
                  setMessage('');
                  setPreferredColor('');
                  setSize('');
                }}
                className="bg-brand-brown hover:bg-brand-brown-dark text-white px-6 py-3 rounded-xl text-xs font-bold font-sans tracking-wide transition-colors"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          /* Custom Form */
          <form onSubmit={handleSubmit} className="bg-brand-card rounded-3xl border border-brand-beige/25 shadow-sm p-6 sm:p-10 space-y-6">
            {submitError && (
              <div className="bg-brand-rose/5 border border-brand-rose/30 p-4.5 rounded-2xl flex items-start gap-3.5 text-brand-rose text-xs font-sans font-medium animate-shake">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span className="leading-relaxed">{submitError}</span>
              </div>
            )}

            {/* Row 1: Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="full-name" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Full Name <span className="text-brand-rose">*</span>
                </label>
                <input
                  type="text"
                  id="full-name"
                  required
                  placeholder="e.g. Abish Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Email Address <span className="text-brand-rose">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  placeholder="e.g. customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>
            </div>

            {/* Row 2: Phone & Product type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="phone" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Phone Number <span className="text-brand-rose">*</span>
                </label>
                <input
                  type="tel"
                  id="phone"
                  required
                  placeholder="e.g. +1 (234) 567-890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="product-type" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Product Type <span className="text-brand-rose">*</span>
                </label>
                <select
                  id="product-type"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none shadow-sm h-[46px]"
                >
                  <option value="Crochet Bag">Crochet Bag &amp; Tote</option>
                  <option value="Baby Set">Baby Knitted Clothes &amp; Bonnet</option>
                  <option value="Amigurumi Plushie">Amigurumi / Velvet Plushie</option>
                  <option value="Keychain Accessory">Keychain &amp; Rearview Charm</option>
                  <option value="Cozy Cardigan">Cozy Wearable Cardigan</option>
                  <option value="Home Decor">Textural Throw Blanket or Pillow</option>
                  <option value="Other Custom Gift">Other Handmade Keepsake Gift</option>
                </select>
              </div>
            </div>

            {/* Row 3: Colors & Sizes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="colors" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Preferred Color Scheme
                </label>
                <input
                  type="text"
                  id="colors"
                  placeholder="e.g. Soft Cream and Rose Pink"
                  value={preferredColor}
                  onChange={(e) => setPreferredColor(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="size" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Desired Dimensions / Sizing
                </label>
                <input
                  type="text"
                  id="size"
                  placeholder="e.g. S/M or 40 x 50 inches blanket"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>
            </div>

            {/* Row 4: Budget & Dates & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label htmlFor="budget" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Budget Limit <span className="text-brand-rose">*</span>
                </label>
                <select
                  id="budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none shadow-sm h-[46px]"
                >
                  <option value="Under $50">Under $50</option>
                  <option value="$50 - $100">$50 - $100</option>
                  <option value="$100 - $200">$100 - $200</option>
                  <option value="$200+">$200+</option>
                  <option value="Flexible">Flexible / Open Budget</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="required-date" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Required Date <span className="text-brand-rose">*</span>
                </label>
                <input
                  type="date"
                  id="required-date"
                  required
                  value={requiredDate}
                  onChange={(e) => setRequiredDate(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none h-[46px]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="location" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                  Delivery Location <span className="text-brand-rose">*</span>
                </label>
                <input
                  type="text"
                  id="location"
                  required
                  placeholder="City, Country"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                />
              </div>
            </div>

            {/* Design Message Instructions */}
            <div className="space-y-2">
              <label htmlFor="message" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                Design &amp; Custom Instructions <span className="text-brand-rose">*</span>
              </label>
              <textarea
                id="message"
                required
                rows={5}
                placeholder="Please describe your dream crochet product details. Include yarn type preferences, colors, patterns, or exact styling modifications..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-white border border-brand-beige/40 px-4 py-3.5 text-sm font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none leading-relaxed"
              />
            </div>

            {/* Reference Image upload */}
            <div className="space-y-3.5 border-t border-brand-beige/30 pt-6">
              <div className="flex items-center gap-2 text-brand-text/80">
                <FileText className="h-4.5 w-4.5 text-brand-brown" />
                <span className="text-xs font-bold font-sans uppercase tracking-wider">
                  Reference Sketch / Photo Upload
                </span>
              </div>
              
              <div className="relative border-2 border-dashed border-brand-beige/65 bg-brand-bg rounded-2xl p-6 text-center hover:border-brand-brown transition-colors duration-300">
                <input
                  type="file"
                  id="reference-upload"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2">
                  <span className="text-xl">📁</span>
                  <p className="text-xs font-sans text-brand-text font-semibold">
                    {file ? `Selected file: ${file.name}` : 'Click or Drag to Upload Reference Asset'}
                  </p>
                  <p className="text-[10px] font-sans text-brand-text/50">
                    Supports JPG, JPEG, PNG, WEBP, and PDF up to 5MB. Fully validated securely.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-brand-beige/25 flex items-center justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-2xl bg-brand-brown px-8 py-4 text-sm font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark disabled:bg-brand-beige/80 transition-all duration-300 shadow-md hover:shadow-lg disabled:cursor-not-allowed hover-lift"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending Inquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Custom Inquiry
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </>
  );
}
