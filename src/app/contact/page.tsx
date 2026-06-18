'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, AlertCircle, CheckCircle, Compass } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  // Status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    if (!name || !email || !subject || !message) {
      setSubmitError('Please fill in all fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to submit contact message.');
      }

      setIsSuccess(true);
    } catch (err: any) {
      setSubmitError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 flex-1 w-full">
        {/* Title Header */}
        <div className="text-center space-y-3 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-beige/35 border border-brand-beige/50 text-brand-brown">
            <Compass className="h-4 w-4 stroke-[1.8]" />
            <span className="text-[9px] font-bold tracking-widest font-sans uppercase">Get in Touch</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text">
            Connect With Our <span className="font-medium italic text-brand-brown">Studio</span>
          </h1>
          <div className="w-12 h-[1px] bg-brand-beige mx-auto mt-2" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact details card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-brand-card p-6 sm:p-8 rounded-3xl border border-brand-beige/25 shadow-sm space-y-8">
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-medium text-brand-text">We Would Love to Hear From You</h3>
                <p className="text-xs font-sans text-brand-text/75 leading-relaxed">
                  Have questions about our yarn types, stock availability, care directions, or wholesale orders? Drop us a note or call us directly.
                </p>
              </div>

              <ul className="space-y-6">
                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-brown border border-brand-beige/20 shrink-0">
                    <MapPin className="h-5 w-5 stroke-[1.5]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text">Studio Address</h4>
                    <p className="text-xs font-sans text-brand-text/75 leading-relaxed mt-1">
                      Loom &amp; Petal Studio, Cozy Hollow Lane, Organic Hills
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-brown border border-brand-beige/20 shrink-0">
                    <Mail className="h-5 w-5 stroke-[1.5]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text">Email Address</h4>
                    <a href="mailto:hello@loomandpetal.com" className="text-xs font-sans text-brand-text hover:text-brand-brown transition-colors leading-relaxed block mt-1">
                      hello@loomandpetal.com
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-brand-bg flex items-center justify-center text-brand-brown border border-brand-beige/20 shrink-0">
                    <Phone className="h-5 w-5 stroke-[1.5]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text">Phone Support</h4>
                    <a href="tel:+1234567890" className="text-xs font-sans text-brand-text hover:text-brand-brown transition-colors leading-relaxed block mt-1">
                      +1 (234) 567-890
                    </a>
                  </div>
                </li>
              </ul>
            </div>
            
            {/* Direct WhatsApp Callout */}
            <a
              href="https://wa.me/1234567890"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 bg-[#eef6f1] p-5 rounded-3xl border border-brand-sage/50 hover:bg-[#e4f1e9] transition-all duration-300 group block"
            >
              <div className="w-10 h-10 rounded-2xl bg-[#3b664d]/10 flex items-center justify-center text-[#3b664d] shrink-0">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold font-sans text-[#3b664d] uppercase tracking-wide">Instant WhatsApp Chat</span>
                <span className="text-[10px] font-sans text-[#3b664d]/75 mt-0.5">Click to talk to our knitwear design head.</span>
              </div>
            </a>
          </div>

          {/* Right Column: Contact message form */}
          <div className="lg:col-span-7">
            {isSuccess ? (
              /* Success Portal State */
              <div className="bg-brand-card p-10 rounded-3xl border border-brand-sage/30 shadow-md text-center space-y-5 animate-slide-in">
                <div className="mx-auto w-14 h-14 bg-brand-sage/10 text-brand-sage rounded-full flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 stroke-[1.5]" />
                </div>
                <h3 className="font-serif text-xl font-medium text-brand-text">Message Sent</h3>
                <p className="text-xs font-sans text-brand-text/75 leading-relaxed max-w-sm mx-auto">
                  Thank you, <span className="font-semibold text-brand-brown">{name}</span>! Your communication has been securely logged by our studio. We will reply to your mail at <span className="font-semibold text-brand-brown">{email}</span> within 24 hours.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setIsSuccess(false);
                      setName('');
                      setSubject('');
                      setMessage('');
                    }}
                    className="bg-brand-brown hover:bg-brand-brown-dark text-white px-6 py-2.5 rounded-xl text-xs font-bold font-sans tracking-wide transition-colors"
                  >
                    Submit Another Message
                  </button>
                </div>
              </div>
            ) : (
              /* Message Form */
              <form onSubmit={handleSubmit} className="bg-brand-card rounded-3xl border border-brand-beige/25 shadow-sm p-6 sm:p-8 space-y-5">
                {submitError && (
                  <div className="bg-brand-rose/5 border border-brand-rose/30 p-4.5 rounded-2xl flex items-start gap-3.5 text-brand-rose text-xs font-sans font-medium animate-shake">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label htmlFor="user-name" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Your Name <span className="text-brand-rose">*</span>
                    </label>
                    <input
                      type="text"
                      id="user-name"
                      required
                      placeholder="e.g. Abish Kumar"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="user-email" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Email Address <span className="text-brand-rose">*</span>
                    </label>
                    <input
                      type="email"
                      id="user-email"
                      required
                      placeholder="customer@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="subject" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Message Subject <span className="text-brand-rose">*</span>
                  </label>
                  <input
                    type="text"
                    id="subject"
                    required
                    placeholder="e.g. Custom Blanket Pricing, Yarn stock info"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-white border border-brand-beige/40 px-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="msg-content" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Message Content <span className="text-brand-rose">*</span>
                  </label>
                  <textarea
                    id="msg-content"
                    required
                    rows={5}
                    placeholder="Write your questions or notes here. We reply to all inquiries promptly..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-white border border-brand-beige/40 px-4 py-3.5 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none leading-relaxed"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2 rounded-2xl bg-brand-brown px-8 py-3.5 text-xs font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark disabled:bg-brand-beige/80 transition-all duration-300 shadow-md hover-lift"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Sending Message...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
