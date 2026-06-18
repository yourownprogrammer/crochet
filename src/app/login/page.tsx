'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, UserPlus, LogIn, Lock, Mail, User, AlertCircle } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function LoginPage() {
  const router = useRouter();

  // Active tab state: 'login' | 'register'
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError('');

    if (!email || !password) {
      setAuthError('Please enter both email and password.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Authentication failed.');
      }

      // Success: Redirect based on role
      if (result.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/account');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Incorrect email or password.');
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError('');

    if (!name || !email || !password || !confirmPassword) {
      setAuthError('All fields are required.');
      setIsSubmitting(false);
      return;
    }

    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      setIsSubmitting(false);
      return;
    }

    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Registration failed.');
      }

      // Success: Automatically logs in, redirect to account
      router.push('/account');
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during account creation.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-md px-4 py-16 sm:px-6 flex-1 w-full animate-slide-in">
        <div className="bg-brand-card rounded-3xl border border-brand-beige/25 shadow-md overflow-hidden">
          {/* Tab Header Selector */}
          <div className="flex border-b border-brand-beige/35 bg-brand-bg/30">
            <button
              onClick={() => {
                setActiveTab('login');
                setAuthError('');
              }}
              className={`flex-1 py-4 text-xs font-bold font-sans uppercase tracking-wider transition-colors duration-300 flex items-center justify-center gap-2 ${
                activeTab === 'login'
                  ? 'bg-brand-card text-brand-brown border-b-2 border-brand-brown'
                  : 'text-brand-text/50 hover:bg-brand-beige/10 hover:text-brand-text'
              }`}
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
            <button
              onClick={() => {
                setActiveTab('register');
                setAuthError('');
              }}
              className={`flex-1 py-4 text-xs font-bold font-sans uppercase tracking-wider transition-colors duration-300 flex items-center justify-center gap-2 ${
                activeTab === 'register'
                  ? 'bg-brand-card text-brand-brown border-b-2 border-brand-brown'
                  : 'text-brand-text/50 hover:bg-brand-beige/10 hover:text-brand-text'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Create Account
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-serif text-2xl font-medium text-brand-text">
                {activeTab === 'login' ? 'Welcome Back' : 'Join Loom & Petal'}
              </h2>
              <p className="text-[10px] font-sans text-brand-text/60 tracking-wide uppercase">
                {activeTab === 'login' ? 'Access your orders & details' : 'Unlock custom orders & support'}
              </p>
            </div>

            {authError && (
              <div className="bg-brand-rose/5 border border-brand-rose/30 p-4 rounded-xl flex items-start gap-3 text-brand-rose text-xs font-sans font-medium animate-shake">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {activeTab === 'login' ? (
              /* Sign In Form */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="login-email" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Email Address
                  </label>
                  <div className="relative rounded-xl overflow-hidden">
                    <input
                      type="email"
                      id="login-email"
                      required
                      placeholder="customer@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 pl-10 pr-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                    <Mail className="absolute top-1/2 left-3.5 -translate-y-1/2 h-4 w-4 text-brand-text/40" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="login-password" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Account Password
                  </label>
                  <div className="relative rounded-xl overflow-hidden">
                    <input
                      type="password"
                      id="login-password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 pl-10 pr-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                    <Lock className="absolute top-1/2 left-3.5 -translate-y-1/2 h-4 w-4 text-brand-text/40" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-brand-brown py-3.5 text-xs font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg disabled:bg-brand-beige disabled:cursor-not-allowed hover-lift"
                  >
                    {isSubmitting ? 'Signing In...' : 'Sign In to Account'}
                  </button>
                </div>
              </form>
            ) : (
              /* Create Account Form */
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="reg-name" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Full Name
                  </label>
                  <div className="relative rounded-xl overflow-hidden">
                    <input
                      type="text"
                      id="reg-name"
                      required
                      placeholder="e.g. Abish Kumar"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 pl-10 pr-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                    <User className="absolute top-1/2 left-3.5 -translate-y-1/2 h-4 w-4 text-brand-text/40" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="reg-email" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                    Email Address
                  </label>
                  <div className="relative rounded-xl overflow-hidden">
                    <input
                      type="email"
                      id="reg-email"
                      required
                      placeholder="customer@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 pl-10 pr-4 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                    <Mail className="absolute top-1/2 left-3.5 -translate-y-1/2 h-4 w-4 text-brand-text/40" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="reg-password" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Password
                    </label>
                    <input
                      type="password"
                      id="reg-password"
                      required
                      placeholder="Min 6 chars"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-3 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="reg-confirm" className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
                      Confirm
                    </label>
                    <input
                      type="password"
                      id="reg-confirm"
                      required
                      placeholder="Match password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-white border border-brand-beige/40 px-3 py-3 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-brand-brown py-3.5 text-xs font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg disabled:bg-brand-beige disabled:cursor-not-allowed hover-lift"
                  >
                    {isSubmitting ? 'Registering...' : 'Register Account'}
                  </button>
                </div>
              </form>
            )}

            {/* Security Notice */}
            <div className="border-t border-brand-beige/35 pt-4.5 flex items-center justify-center gap-2 text-[10px] font-sans text-brand-text/50">
              <ShieldCheck className="h-4.5 w-4.5 text-brand-sage" />
              <span>Passwords are cryptographically hashed and sessions secured.</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
