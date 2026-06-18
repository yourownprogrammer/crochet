'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, Menu, X, Heart, ShieldAlert } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface UserSession {
  name: string;
  email: string;
  role: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);

  // Fetch session details on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setSession(data.user);
        }
      } catch (err) {
        // Safe to ignore
      }
    }
    checkSession();
  }, [pathname]); // Check on path change to capture login/logout status

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop', href: '/shop' },
    { name: 'Categories', href: '/categories' },
    { name: 'Custom Order', href: '/custom-order' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-brand-beige/40 bg-brand-bg/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-brand-text hover:bg-brand-beige/20 focus:outline-none"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-6 w-6 stroke-[1.5]" />
            </button>
          </div>

          {/* Nav Links - Left side (desktop) */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.slice(0, 3).map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium tracking-wide font-sans hover:text-brand-brown transition-colors duration-300 relative py-1 ${
                    isActive ? 'text-brand-brown' : 'text-brand-text/80'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[1px] bg-brand-brown" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Logo - Centered */}
          <div className="flex flex-col items-center">
            <Link href="/" className="group flex flex-col items-center text-center">
              <span className="font-serif text-2xl lg:text-3xl font-medium tracking-wider text-brand-text group-hover:text-brand-brown transition-colors duration-300">
                Loom &amp; Petal
              </span>
              <span className="text-[9px] font-sans tracking-[0.25em] text-brand-brown font-semibold uppercase mt-0.5">
                Handmade Boutique
              </span>
            </Link>
          </div>

          {/* Nav Links - Right side (desktop) */}
          <div className="flex items-center space-x-6">
            <nav className="hidden md:flex space-x-8 mr-6">
              {navLinks.slice(3).map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`text-sm font-medium tracking-wide font-sans hover:text-brand-brown transition-colors duration-300 relative py-1 ${
                      isActive ? 'text-brand-brown' : 'text-brand-text/80'
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 w-full h-[1px] bg-brand-brown" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Icons */}
            <div className="flex items-center space-x-4">
              {/* Admin Panel Icon Badge */}
              {session?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="rounded-full p-2 text-brand-rose bg-brand-rose/10 hover:bg-brand-rose/20 transition-all duration-300 flex items-center gap-1.5"
                  title="Admin Dashboard"
                >
                  <ShieldAlert className="h-5 w-5 stroke-[1.8]" />
                  <span className="text-xs font-semibold font-sans hidden lg:inline">Admin</span>
                </Link>
              )}

              {/* User Account */}
              <Link
                href={session ? '/account' : '/login'}
                className="rounded-full p-2 text-brand-text hover:bg-brand-beige/25 hover:text-brand-brown transition-all duration-300"
                title={session ? `Account: ${session.name}` : 'Login/Register'}
              >
                <User className="h-5 w-5 stroke-[1.5]" />
              </Link>

              {/* Wishlist Placeholder */}
              <Link
                href="/wishlist"
                className="rounded-full p-2 text-brand-text hover:bg-brand-beige/25 hover:text-brand-rose transition-all duration-300 hidden sm:inline"
                title="Wishlist"
              >
                <Heart className="h-5 w-5 stroke-[1.5]" />
              </Link>

              {/* Cart Toggle */}
              <Link
                href="/cart"
                className="group flex items-center rounded-full p-2 text-brand-text hover:bg-brand-beige/25 transition-all duration-300 relative"
                title="Shopping Cart"
              >
                <ShoppingBag className="h-5 w-5 stroke-[1.5] group-hover:text-brand-brown transition-colors duration-300" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-rose text-[9px] font-bold text-white font-sans animate-bounce">
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-brand-text/30 backdrop-blur-sm animate-fade-in">
          <div className="w-4/5 max-w-sm bg-brand-card p-6 shadow-2xl flex flex-col h-full border-r border-brand-beige/30">
            <div className="flex items-center justify-between border-b border-brand-beige/35 pb-5">
              <div className="flex flex-col">
                <span className="font-serif text-xl font-medium tracking-wide text-brand-text">
                  Loom &amp; Petal
                </span>
                <span className="text-[8px] font-sans tracking-widest text-brand-brown uppercase font-semibold">
                  Handmade
                </span>
              </div>
              <button
                type="button"
                className="rounded-md p-2 text-brand-text hover:bg-brand-beige/20 focus:outline-none"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-6 w-6 stroke-[1.5]" />
              </button>
            </div>

            {/* Links */}
            <div className="mt-8 flex-1 flex flex-col space-y-6">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`text-lg font-serif tracking-wide hover:text-brand-brown transition-colors duration-300 ${
                      isActive ? 'text-brand-brown font-semibold' : 'text-brand-text/95'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                );
              })}
              
              {session?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="text-lg font-serif text-brand-rose hover:text-brand-brown transition-colors duration-300 font-semibold"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Admin Dashboard
                </Link>
              )}
            </div>

            {/* Mobile Footer */}
            <div className="border-t border-brand-beige/35 pt-6 flex flex-col space-y-4">
              {session ? (
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs text-brand-text/50 font-sans">Logged in as</span>
                    <span className="text-sm font-semibold font-sans text-brand-text">{session.name}</span>
                  </div>
                  <Link
                    href="/account"
                    className="text-xs font-semibold font-sans text-brand-brown hover:underline"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    View Account
                  </Link>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex w-full items-center justify-center rounded-xl bg-brand-brown py-3 text-sm font-semibold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-colors duration-300"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
