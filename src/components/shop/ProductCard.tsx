'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Heart, Eye } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export interface ProductType {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  price: number; // in cents
  discountPrice?: number | null; // in cents
  mainImage: string;
  stockStatus: string;
  makingStatus: string;
  colors: string; // JSON String
  sizes: string; // JSON String
  material: string;
  makingTime: string;
  deliveryTime: string;
  careInstructions: string;
  isFeatured: boolean;
  isActive: boolean;
}

interface ProductCardProps {
  product: ProductType;
  onQuickView?: (product: ProductType) => void;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isWished, setIsWished] = useState(false);

  // Safely parse JSON strings for variants
  const parsedColors: string[] = JSON.parse(product.colors || '[]');
  const parsedSizes: string[] = JSON.parse(product.sizes || '[]');

  const defaultColor = parsedColors[0] || 'Default';
  const defaultSize = parsedSizes[0] || 'One Size';

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const hasDiscount = product.discountPrice && product.discountPrice > 0;
  const activePrice = hasDiscount && product.discountPrice ? product.discountPrice : product.price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to detail page on button click
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      discountPrice: product.discountPrice,
      image: product.mainImage,
      color: defaultColor,
      size: defaultSize,
      quantity: 1,
    });
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsWished(!isWished);
  };

  return (
    <div className="group relative bg-brand-card rounded-2xl border border-brand-beige/20 shadow-[0_4px_20px_rgba(46,42,39,0.02)] overflow-hidden transition-all duration-500 hover:shadow-[0_12px_30px_rgba(139,94,60,0.06)] hover:-translate-y-1">
      {/* Product Image Area */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-square w-full bg-brand-bg overflow-hidden">
        {/* Badges */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
          {product.makingStatus === 'MADE_TO_ORDER' ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider font-sans bg-brand-sage/10 text-[#546e61] border border-brand-sage/20 uppercase">
              Made to Order
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider font-sans bg-brand-beige/20 text-brand-brown border border-brand-beige/40 uppercase">
              Ready Stock
            </span>
          )}
          
          {hasDiscount && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold tracking-wider font-sans bg-brand-rose text-white uppercase">
              Sale
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-4 right-4 z-10 p-2.5 rounded-full shadow-md backdrop-blur-md transition-all duration-300 ${
            isWished 
              ? 'bg-brand-rose text-white' 
              : 'bg-white/70 text-brand-text hover:bg-brand-rose hover:text-white'
          }`}
          title="Add to Wishlist"
        >
          <Heart className={`h-4.5 w-4.5 stroke-[1.8] ${isWished ? 'fill-current' : ''}`} />
        </button>

        {/* Product Vector Image */}
        <Image
          src={product.mainImage}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-brand-text/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          {onQuickView && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onQuickView(product);
              }}
              className="p-3.5 rounded-full bg-white text-brand-text hover:bg-brand-brown hover:text-white shadow-lg transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
              title="Quick View"
            >
              <Eye className="h-5 w-5 stroke-[1.8]" />
            </button>
          )}
        </div>
      </Link>

      {/* Product Content Details */}
      <div className="p-5 flex flex-col">
        {/* Category Label */}
        <span className="text-[10px] font-bold font-sans tracking-widest text-brand-brown/65 uppercase mb-1.5">
          {product.material}
        </span>
        
        {/* Title */}
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-serif text-lg font-medium text-brand-text hover:text-brand-brown transition-colors duration-300 line-clamp-1 mb-2">
            {product.name}
          </h3>
        </Link>
        
        {/* Pricing & Cart Button */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex flex-col">
            {hasDiscount ? (
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold font-sans text-brand-text">
                  {formatPrice(product.discountPrice!)}
                </span>
                <span className="text-xs text-brand-text/40 font-sans line-through">
                  {formatPrice(product.price)}
                </span>
              </div>
            ) : (
              <span className="text-base font-semibold font-sans text-brand-text">
                {formatPrice(product.price)}
              </span>
            )}
            <span className="text-[10px] text-brand-text/45 font-sans mt-0.5">
              Est. making: {product.makingTime}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            className="flex items-center justify-center p-3 rounded-xl bg-brand-brown text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-[0_4px_12px_rgba(139,94,60,0.15)] hover:shadow-[0_6px_16px_rgba(139,94,60,0.25)]"
            title="Add to Cart"
          >
            <ShoppingCart className="h-4.5 w-4.5 stroke-[1.8]" />
          </button>
        </div>
      </div>
    </div>
  );
}
