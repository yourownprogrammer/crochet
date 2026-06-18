'use client';

import React, { useState } from 'react';
import ProductCard, { ProductType } from './ProductCard';
import QuickViewModal from './QuickViewModal';

interface ProductGridProps {
  products: ProductType[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  const [selectedProduct, setSelectedProduct] = useState<ProductType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleQuickView = (product: ProductType) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-brand-card rounded-3xl border border-brand-beige/25 p-8 max-w-lg mx-auto">
        <span className="text-3xl">🧶</span>
        <h3 className="font-serif text-xl font-medium text-brand-text">No Crochet Pieces Found</h3>
        <p className="text-sm font-sans text-brand-text/70 leading-relaxed max-w-xs">
          We couldn&apos;t find any products matching your active filters. Try resetting search or checking another category!
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onQuickView={handleQuickView}
          />
        ))}
      </div>

      <QuickViewModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
