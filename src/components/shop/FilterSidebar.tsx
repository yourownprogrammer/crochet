'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, RotateCcw, SlidersHorizontal } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface FilterSidebarProps {
  categories: CategoryItem[];
  initialFilters: {
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    color?: string;
    sort?: string;
  };
}

const POPULAR_COLORS = ['Natural Cream', 'Earthy Sand', 'Sage Green', 'Blush Rose', 'Oatmeal'];

export default function FilterSidebar({ categories, initialFilters }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Local state initialized with query params
  const [search, setSearch] = useState(initialFilters.search || '');
  const [selectedCategory, setSelectedCategory] = useState(initialFilters.category || '');
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || '');
  const [selectedColor, setSelectedColor] = useState(initialFilters.color || '');

  // Synchronize local states with URL param changes
  useEffect(() => {
    setSearch(initialFilters.search || '');
    setSelectedCategory(initialFilters.category || '');
    setMinPrice(initialFilters.minPrice || '');
    setMaxPrice(initialFilters.maxPrice || '');
    setSelectedColor(initialFilters.color || '');
  }, [initialFilters]);

  const applyFilters = (updatedFields: {
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    color?: string;
  }) => {
    const params = new URLSearchParams(searchParams.toString());

    // Merge updates
    const merged = {
      search,
      category: selectedCategory,
      minPrice,
      maxPrice,
      color: selectedColor,
      ...updatedFields,
    };

    // Set or delete params
    if (merged.search) params.set('search', merged.search);
    else params.delete('search');

    if (merged.category) params.set('category', merged.category);
    else params.delete('category');

    if (merged.minPrice) params.set('minPrice', merged.minPrice);
    else params.delete('minPrice');

    if (merged.maxPrice) params.set('maxPrice', merged.maxPrice);
    else params.delete('maxPrice');

    if (merged.color) params.set('color', merged.color);
    else params.delete('color');

    // Reset pagination on filter change
    params.delete('page');

    router.push(`/shop?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ search });
  };

  const handleReset = () => {
    setSearch('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedColor('');
    router.push('/shop');
  };

  return (
    <aside className="w-full lg:w-64 flex flex-col space-y-8 bg-brand-card p-6 rounded-3xl border border-brand-beige/25 h-fit">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-brand-beige/35">
        <div className="flex items-center gap-2 text-brand-text">
          <SlidersHorizontal className="h-4 w-4 text-brand-brown" />
          <h3 className="font-serif text-lg font-medium">Boutique Filters</h3>
        </div>
        <button
          onClick={handleReset}
          className="text-brand-rose hover:text-brand-brown transition-colors duration-300 flex items-center gap-1 text-[10px] font-bold tracking-wider font-sans uppercase"
          title="Reset Filters"
        >
          <RotateCcw className="h-3 w-3" />
          Clear
        </button>
      </div>

      {/* 1. Keyword Search */}
      <form onSubmit={handleSearchSubmit} className="space-y-2.5">
        <label className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
          Search Products
        </label>
        <div className="relative rounded-xl overflow-hidden shadow-sm">
          <input
            type="text"
            placeholder="Search tote, baby, cozy..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-brand-beige/40 px-4 py-3 pr-10 text-xs font-sans text-brand-text rounded-xl focus:border-brand-brown focus:outline-none"
          />
          <button
            type="submit"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-brand-text/60 hover:text-brand-brown transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* 2. Categories Selection */}
      <div className="space-y-3.5">
        <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
          Product Category
        </span>
        <div className="flex flex-col space-y-2">
          <button
            onClick={() => {
              setSelectedCategory('');
              applyFilters({ category: '' });
            }}
            className={`text-left text-xs font-medium font-sans py-1.5 px-3 rounded-lg transition-all duration-300 ${
              !selectedCategory
                ? 'bg-brand-brown/10 text-brand-brown font-semibold'
                : 'text-brand-text/80 hover:text-brand-brown hover:bg-brand-bg/50'
            }`}
          >
            All Collections
          </button>
          
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                applyFilters({ category: cat.slug });
              }}
              className={`text-left text-xs font-medium font-sans py-1.5 px-3 rounded-lg transition-all duration-300 ${
                selectedCategory === cat.slug
                  ? 'bg-brand-brown/10 text-brand-brown font-semibold'
                  : 'text-brand-text/80 hover:text-brand-brown hover:bg-brand-bg/50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Price Filter */}
      <div className="space-y-3">
        <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
          Price Range ($)
        </span>
        <div className="flex items-center gap-2.5">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-lg focus:border-brand-brown focus:outline-none"
          />
          <span className="text-brand-text/50 font-sans text-xs">-</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full bg-white border border-brand-beige/40 px-3 py-2 text-xs font-sans text-brand-text rounded-lg focus:border-brand-brown focus:outline-none"
          />
        </div>
        <button
          onClick={() => applyFilters({ minPrice, maxPrice })}
          className="w-full bg-brand-bg hover:bg-brand-beige/25 border border-brand-beige/40 text-brand-brown py-2 rounded-lg text-xs font-bold font-sans tracking-wide transition-colors"
        >
          Apply Price
        </button>
      </div>

      {/* 4. Popular Yarn Colors */}
      <div className="space-y-3.5">
        <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
          Yarn Color
        </span>
        <div className="flex flex-wrap gap-2">
          {POPULAR_COLORS.map((color) => {
            const isSelected = selectedColor === color;
            return (
              <button
                key={color}
                onClick={() => {
                  const val = isSelected ? '' : color;
                  setSelectedColor(val);
                  applyFilters({ color: val });
                }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wide font-sans border transition-all duration-300 ${
                  isSelected
                    ? 'bg-brand-brown text-white border-brand-brown shadow-sm'
                    : 'bg-white text-brand-text/80 border-brand-beige/40 hover:border-brand-brown'
                }`}
              >
                {color}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
