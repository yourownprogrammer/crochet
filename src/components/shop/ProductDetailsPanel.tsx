'use client';

import React, { useState } from 'react';
import { ShoppingBag, MessageSquare, Heart, ShieldCheck, Truck, RefreshCw, Sparkles } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { ProductType } from './ProductCard';

interface ProductDetailsPanelProps {
  product: ProductType;
}

export default function ProductDetailsPanel({ product }: ProductDetailsPanelProps) {
  const { addToCart } = useCart();
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isWished, setIsWished] = useState(false);

  const parsedColors: string[] = JSON.parse(product.colors || '[]');
  const parsedSizes: string[] = JSON.parse(product.sizes || '[]');

  // Initialize defaults
  if (!selectedColor && parsedColors.length > 0) setSelectedColor(parsedColors[0]);
  if (!selectedSize && parsedSizes.length > 0) setSelectedSize(parsedSizes[0]);

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  const hasDiscount = product.discountPrice && product.discountPrice > 0;
  const displayPrice = hasDiscount && product.discountPrice ? product.discountPrice : product.price;

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      discountPrice: product.discountPrice,
      image: product.mainImage,
      color: selectedColor || parsedColors[0] || 'Default',
      size: selectedSize || parsedSizes[0] || 'One Size',
      quantity,
    });
  };

  const handleWhatsAppInquiry = () => {
    const text = encodeURIComponent(
      `Hello Loom & Petal! I'm looking at "${product.name}" (${selectedColor}, Size: ${selectedSize}) on your website. I'd love to ask about making times and custom colors!`
    );
    window.open(`https://wa.me/1234567890?text=${text}`, '_blank');
  };

  return (
    <div className="flex flex-col space-y-8">
      {/* 1. Meta / Title */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-brand-brown">
          <Sparkles className="h-4 w-4" />
          <span className="text-[10px] font-bold font-sans uppercase tracking-[0.2em]">
            {product.material}
          </span>
        </div>
        
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light text-brand-text leading-tight">
          {product.name}
        </h1>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-2.5 pt-1.5">
          {product.makingStatus === 'MADE_TO_ORDER' ? (
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[10px] font-bold tracking-wider font-sans bg-brand-sage/10 text-[#546e61] border border-brand-sage/20 uppercase">
              Custom Made to Order
            </span>
          ) : (
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[10px] font-bold tracking-wider font-sans bg-brand-beige/25 text-brand-brown border border-brand-beige/45 uppercase">
              Ready Stock
            </span>
          )}
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[10px] font-semibold tracking-wider font-sans bg-brand-bg text-brand-text/60 border border-brand-beige/30 uppercase">
            Artisanal Knit
          </span>
        </div>
      </div>

      {/* 2. Price Details */}
      <div className="border-y border-brand-beige/35 py-5 flex items-baseline gap-3.5">
        {hasDiscount ? (
          <>
            <span className="text-2xl sm:text-3xl font-bold font-sans text-brand-text">
              {formatPrice(product.discountPrice!)}
            </span>
            <span className="text-sm sm:text-base text-brand-text/40 font-sans line-through">
              {formatPrice(product.price)}
            </span>
            <span className="text-[10px] font-bold tracking-wide font-sans bg-brand-rose/10 text-brand-rose px-2.5 py-1 rounded-md uppercase">
              Save {(100 - (product.discountPrice! / product.price) * 100).toFixed(0)}%
            </span>
          </>
        ) : (
          <span className="text-2xl sm:text-3xl font-bold font-sans text-brand-text">
            {formatPrice(product.price)}
          </span>
        )}
      </div>

      {/* 3. Variant Checklists */}
      {/* Colors */}
      {parsedColors.length > 0 && (
        <div className="space-y-3">
          <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
            Select Color: <span className="font-semibold text-brand-brown">{selectedColor}</span>
          </span>
          <div className="flex flex-wrap gap-2.5">
            {parsedColors.map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`px-4.5 py-2.5 rounded-xl text-xs font-semibold font-sans tracking-wide border transition-all duration-300 ${
                  selectedColor === color
                    ? 'bg-brand-brown text-white border-brand-brown shadow-sm'
                    : 'bg-white text-brand-text border-brand-beige/40 hover:border-brand-brown'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sizes */}
      {parsedSizes.length > 0 && (
        <div className="space-y-3">
          <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block">
            Select Size / Dimensions: <span className="font-semibold text-brand-brown">{selectedSize}</span>
          </span>
          <div className="flex flex-wrap gap-2.5">
            {parsedSizes.map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-4.5 py-2.5 rounded-xl text-xs font-semibold font-sans tracking-wide border transition-all duration-300 ${
                  selectedSize === size
                    ? 'bg-brand-brown text-white border-brand-brown shadow-sm'
                    : 'bg-white text-brand-text border-brand-beige/40 hover:border-brand-brown'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity picker */}
      <div className="flex items-center gap-4">
        <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
          Select Quantity:
        </span>
        <div className="flex items-center border border-brand-beige/50 rounded-xl overflow-hidden bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="px-4 py-2.5 text-brand-text hover:bg-brand-beige/20 font-semibold"
          >
            -
          </button>
          <span className="px-5 py-2.5 text-sm font-semibold font-sans text-brand-text w-12 text-center">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity(quantity + 1)}
            className="px-4 py-2.5 text-brand-text hover:bg-brand-beige/20 font-semibold"
          >
            +
          </button>
        </div>
      </div>

      {/* 4. Action CTA Buttons */}
      <div className="flex flex-col gap-3.5 pt-4">
        <div className="flex gap-3">
          <button
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-center gap-2.5 rounded-2xl bg-brand-brown py-4 text-sm font-bold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg hover-lift"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            Add to Shopping Cart
          </button>
          <button
            onClick={() => setIsWished(!isWished)}
            className={`p-4 rounded-2xl border transition-all duration-300 ${
              isWished 
                ? 'bg-brand-rose/10 border-brand-rose text-brand-rose' 
                : 'border-brand-beige/50 text-brand-text hover:bg-brand-rose/5 hover:border-brand-rose hover:text-brand-rose'
            }`}
            title="Add to Wishlist"
          >
            <Heart className={`h-5 w-5 stroke-[1.8] ${isWished ? 'fill-current' : ''}`} />
          </button>
        </div>

        <button
          onClick={handleWhatsAppInquiry}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-brand-sage/55 bg-[#eef6f1] py-3.5 text-sm font-semibold tracking-wide font-sans text-[#3b664d] hover:bg-[#e4f1e9] transition-all duration-300"
        >
          <MessageSquare className="h-4.5 w-4.5" />
          Direct WhatsApp Inquiry
        </button>
      </div>

      {/* 5. Production Info Accordions / Specs */}
      <div className="border-t border-brand-beige/35 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="flex gap-3.5">
          <Truck className="h-5 w-5 text-brand-brown shrink-0 stroke-[1.5]" />
          <div>
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text">Making &amp; Delivery</h4>
            <p className="text-xs font-sans text-brand-text/75 leading-relaxed mt-1">
              Craft time: <span className="font-semibold text-brand-text">{product.makingTime}</span>. <br />
              Shipping: <span className="font-semibold text-brand-text">{product.deliveryTime}</span> from studio.
            </p>
          </div>
        </div>

        <div className="flex gap-3.5">
          <RefreshCw className="h-5 w-5 text-brand-brown shrink-0 stroke-[1.5]" />
          <div>
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text">Care Instructions</h4>
            <p className="text-xs font-sans text-brand-text/75 leading-relaxed mt-1">
              {product.careInstructions}
            </p>
          </div>
        </div>
      </div>

      {/* Secure Checkout badge */}
      <div className="bg-brand-card p-4.5 rounded-2xl border border-brand-beige/25 flex items-center justify-center gap-5 mt-4">
        <ShieldCheck className="h-5 w-5 text-brand-sage" />
        <span className="text-[10px] font-bold tracking-widest font-sans text-brand-text/60 uppercase">
          Guaranteed Safe &amp; Secure Checkout
        </span>
      </div>
    </div>
  );
}
