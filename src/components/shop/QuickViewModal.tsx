'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { X, ShoppingBag, MessageSquare, ShieldCheck, Heart, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { ProductType } from './ProductCard';

interface QuickViewModalProps {
  product: ProductType | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const { addToCart } = useCart();
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isWished, setIsWished] = useState(false);

  if (!isOpen || !product) return null;

  const parsedColors: string[] = JSON.parse(product.colors || '[]');
  const parsedSizes: string[] = JSON.parse(product.sizes || '[]');

  // Initialize selected values if not set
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
    onClose();
  };

  const handleWhatsAppInquiry = () => {
    const text = encodeURIComponent(
      `Hello Loom & Petal! I am interested in your custom crochet product: "${product.name}" (${selectedColor}, Size: ${selectedSize}). Could you tell me more about the availability and options?`
    );
    window.open(`https://wa.me/1234567890?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-text/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-4xl bg-brand-card rounded-3xl border border-brand-beige/30 shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] md:max-h-none overflow-y-auto md:overflow-visible">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/80 hover:bg-brand-rose hover:text-white shadow-md transition-all duration-300"
        >
          <X className="h-5 w-5 stroke-[1.8]" />
        </button>

        {/* Product Image Panel (Left) */}
        <div className="w-full md:w-1/2 bg-brand-bg relative aspect-square md:aspect-auto md:min-h-[500px]">
          <Image
            src={product.mainImage}
            alt={product.name}
            fill
            className="object-cover object-center"
          />
          {product.makingStatus === 'MADE_TO_ORDER' && (
            <span className="absolute top-4 left-4 z-10 inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold tracking-wider font-sans bg-brand-sage/10 text-[#546e61] border border-brand-sage/20 uppercase">
              Custom Made to Order
            </span>
          )}
        </div>

        {/* Product Info Panel (Right) */}
        <div className="w-full md:w-1/2 p-6 lg:p-8 flex flex-col justify-between max-h-[600px] overflow-y-auto">
          <div>
            <span className="text-[10px] font-bold font-sans tracking-widest text-brand-brown/75 uppercase mb-1.5 block">
              {product.material.toUpperCase()}
            </span>
            <h2 className="font-serif text-2xl lg:text-3xl font-medium text-brand-text mb-3">
              {product.name}
            </h2>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 mb-5 border-b border-brand-beige/30 pb-4">
              {hasDiscount ? (
                <>
                  <span className="text-xl font-bold font-sans text-brand-text">
                    {formatPrice(product.discountPrice!)}
                  </span>
                  <span className="text-sm text-brand-text/40 font-sans line-through">
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-bold font-sans text-brand-text">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Short Description */}
            <p className="text-sm font-sans text-brand-text/80 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Colors Variant Picker */}
            {parsedColors.length > 0 && (
              <div className="mb-5">
                <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block mb-2.5">
                  Color Variant: <span className="font-semibold text-brand-brown">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {parsedColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold font-sans tracking-wide border transition-all duration-300 ${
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

            {/* Sizes Variant Picker */}
            {parsedSizes.length > 0 && (
              <div className="mb-6">
                <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75 block mb-2.5">
                  Dimensions / Size: <span className="font-semibold text-brand-brown">{selectedSize}</span>
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {parsedSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold font-sans tracking-wide border transition-all duration-300 ${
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

            {/* Quantity Selector */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-xs font-bold font-sans uppercase tracking-wider text-brand-text/75">
                Quantity:
              </span>
              <div className="flex items-center border border-brand-beige/50 rounded-xl overflow-hidden bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-2 text-brand-text hover:bg-brand-beige/20 font-semibold"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-semibold font-sans text-brand-text w-12 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-2 text-brand-text hover:bg-brand-beige/20 font-semibold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Action Call-to-Actions */}
          <div className="flex flex-col gap-3.5 mt-4">
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2.5 rounded-2xl bg-brand-brown py-4 text-sm font-semibold tracking-wide font-sans text-white hover:bg-brand-brown-dark transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                Add to Cart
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
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-brand-sage/50 bg-[#eef6f1] py-3.5 text-sm font-semibold tracking-wide font-sans text-[#3b664d] hover:bg-[#e4f1e9] transition-all duration-300"
            >
              <MessageSquare className="h-4.5 w-4.5" />
              Inquire via WhatsApp
            </button>
            
            {/* Trust Badges */}
            <div className="flex items-center justify-center gap-6 mt-2 pt-3 border-t border-brand-beige/20">
              <span className="flex items-center gap-1.5 text-[10px] font-sans text-brand-text/50">
                <Truck className="h-3.5 w-3.5 text-brand-brown" />
                Made in: {product.makingTime}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-sans text-brand-text/50">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-sage" />
                100% Quality Secure
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
