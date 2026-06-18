'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface SortDropdownProps {
  currentSort: string;
}

export default function SortDropdown({ currentSort }: SortDropdownProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    
    if (val) {
      params.set('sort', val);
    } else {
      params.delete('sort');
    }
    
    // Reset page on sort change
    params.delete('page');
    
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2.5">
      <label htmlFor="sort-select" className="text-xs font-bold font-sans tracking-wide uppercase text-brand-text/60">
        Sort By
      </label>
      <select
        id="sort-select"
        value={currentSort}
        onChange={handleSortChange}
        className="bg-brand-card border border-brand-beige/40 px-3 py-2 rounded-xl text-xs font-sans text-brand-text focus:border-brand-brown focus:outline-none shadow-sm"
      >
        <option value="newest">Newest Arrivals</option>
        <option value="price_low">Price: Low to High</option>
        <option value="price_high">Price: High to Low</option>
      </select>
    </div>
  );
}
