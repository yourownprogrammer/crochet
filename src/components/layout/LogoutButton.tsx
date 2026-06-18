'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export default function LogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const res = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (res.ok) {
        // Clear local storage cart cache optionally if desired, but keep session fresh
        // Refresh routing and redirect
        router.refresh();
        window.location.href = '/login';
      } else {
        alert('Failed to log out. Please try again.');
        setIsLoggingOut(false);
      }
    } catch (err) {
      alert('An error occurred during logout.');
      setIsLoggingOut(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="inline-flex items-center gap-2 rounded-2xl border border-brand-rose/40 text-brand-rose hover:bg-brand-rose hover:text-white px-5 py-2.5 text-xs font-bold font-sans tracking-wide transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
    >
      <LogOut className="h-4 w-4 stroke-[1.8]" />
      {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
    </button>
  );
}
