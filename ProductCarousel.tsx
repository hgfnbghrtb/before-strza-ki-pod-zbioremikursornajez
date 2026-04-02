import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FlatProduct } from '../lib/products';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';

interface ProductCarouselProps {
  title: string;
  description?: string;
  products: FlatProduct[];
  onTitleClick?: () => void;
}

export default function ProductCarousel({ title, description, products, onTitleClick }: ProductCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      // Use a small threshold (e.g., 2px) to account for rounding errors in scrollWidth/clientWidth
      setCanScrollRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 2);
      setIsOverflowing(scrollWidth > clientWidth);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [products]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { clientWidth } = scrollContainerRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth / 2 : clientWidth / 2;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <section className="w-full max-w-[1400px] mx-auto px-6 py-12">
      <div className="mb-6">
        <h2 
          className={`text-2xl md:text-3xl font-medium text-gray-900 tracking-tight ${onTitleClick ? 'cursor-pointer hover:text-gray-600 transition-colors' : ''}`}
          onClick={onTitleClick}
        >
          {title}
        </h2>
        {description && <p className="text-gray-500 mt-1 text-sm md:text-base">{description}</p>}
      </div>

      <div className="relative group">
        {isOverflowing && canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/3 -translate-y-1/2 -translate-x-3 md:-translate-x-5 z-10 w-10 h-10 bg-white/95 border border-gray-200 shadow-sm rounded-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer"
            aria-label="Przewiń w lewo"
          >
            <ChevronLeft size={24} strokeWidth={1} />
          </button>
        )}

        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className={`flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-6 ${
            !isOverflowing ? 'justify-start' : ''
          }`}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {products.map((product, index) => {
            const discount = getProductDiscount(product.name);
            const price = product.price || 349; // Default price if not set
            const finalPrice = discount ? calculateDiscountedPrice(price, discount) : price;

            return (
              <div
                key={`${product.name}-${index}`}
                className="flex-none w-[280px] md:w-[340px] snap-start group/card cursor-pointer"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
                }}
              >
                <div className="bg-[#f5f5f7] rounded-md aspect-[4/3] mb-4 relative overflow-hidden border border-transparent group-hover/card:border-gray-200 transition-colors">
                  {/* Placeholder for product image */}
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-medium opacity-60">Zdjęcie</span>
                  </div>
                  
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.isNew && (
                      <span className="bg-gray-900 text-white text-[10px] font-medium px-2 py-1 uppercase tracking-wider rounded-sm">
                        Nowość
                      </span>
                    )}
                    {discount && (
                      <span className="bg-red-600 text-white text-[10px] font-medium px-2 py-1 uppercase tracking-wider rounded-sm">
                        -{discount.discountType === 'percentage' ? `${discount.discountValue}%` : `${discount.discountValue} PLN`}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col px-1">
                  <h3 className="text-base font-medium text-gray-900 group-hover/card:text-gray-600 transition-colors line-clamp-2 leading-snug">
                    {product.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-sm font-medium text-gray-900">{finalPrice.toFixed(2)} PLN</span>
                    {discount && (
                      <span className="text-xs text-gray-400 line-through">{price.toFixed(2)} PLN</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {isOverflowing && canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/3 -translate-y-1/2 translate-x-3 md:translate-x-5 z-10 w-10 h-10 bg-white/95 border border-gray-200 shadow-sm rounded-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer"
            aria-label="Przewiń w prawo"
          >
            <ChevronRight size={24} strokeWidth={1} />
          </button>
        )}
      </div>
    </section>
  );
}
