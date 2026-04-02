import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { FlatProduct } from '../lib/products';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';

interface BundleSectionProps {
  title: string;
  description?: string;
  bundles: FlatProduct[];
  onTitleClick?: () => void;
}

export default function BundleSection({ title, description, bundles, onTitleClick }: BundleSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      // Use a small threshold (e.g., 2px) to account for rounding errors
      setCanScrollRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 2);
      setIsOverflowing(scrollWidth > clientWidth);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [bundles]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { clientWidth } = scrollContainerRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth / 2 : clientWidth / 2;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (bundles.length === 0) return null;

  return (
    <section className="w-full max-w-[1400px] mx-auto px-6 py-16">
      <div className="mb-8">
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
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 md:-translate-x-5 z-20 w-10 h-10 bg-white/95 border border-gray-200 shadow-sm rounded-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer"
            aria-label="Przewiń w lewo"
          >
            <ChevronLeft size={24} strokeWidth={1} />
          </button>
        )}

        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className={`flex gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-8 pt-24 ${
            !isOverflowing ? (bundles.length === 1 ? 'justify-center' : 'justify-start') : ''
          }`}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {bundles.map((bundle, index) => {
            const discount = getProductDiscount(bundle.name);
            const price = bundle.price || 699; // Default higher price for bundle
            const finalPrice = discount ? calculateDiscountedPrice(price, discount) : price;
            
            // Mock bundle items based on name
            const bundleItems = [
              'Osłona chłodnicy (lewa + prawa)',
              'Zestaw montażowy CNC',
              'Instrukcja instalacji'
            ];
            if (bundle.name.toLowerCase().includes('fan') || bundle.name.toLowerCase().includes('wentylator')) {
              bundleItems.push('Wentylator SPAL');
              bundleItems.push('Przekaźnik i okablowanie');
            }

            return (
              <div
                key={`${bundle.name}-${index}`}
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }))}
                className={`flex-none snap-start relative cursor-pointer group ${
                  bundles.length === 1 ? 'w-full max-w-[800px]' : 'w-[340px] md:w-[480px]'
                }`}
              >
                {/* Image sticking out of the top */}
                <div className="absolute -top-20 left-0 right-0 h-40 z-10 flex items-end justify-center pointer-events-none">
                  <div className="w-4/5 h-full border-2 border-dashed border-gray-300 bg-gray-100/50 backdrop-blur-sm rounded-md flex items-center justify-center transition-colors group-hover:border-gray-400">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-gray-400">Zdjęcie zestawu</span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="bg-[#f5f5f7] border border-gray-200 rounded-md pt-28 pb-8 px-8 flex flex-col h-full relative transition-colors group-hover:border-gray-300">
                  <div className="flex-1 flex flex-col items-center text-center">
                    <h3 className="text-xl md:text-2xl font-medium text-gray-900 mb-3">
                      {bundle.name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-8 max-w-md">
                      Kompletny zestaw zapewniający maksymalną ochronę i wydajność w trudnych warunkach.
                    </p>

                    <div className="w-full max-w-sm text-left mb-8">
                      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">Zawartość zestawu:</p>
                      <ul className="flex flex-col gap-3">
                        {bundleItems.map((item, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                            <Check size={16} className="text-gray-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-auto pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex flex-col items-center sm:items-start">
                      {discount ? (
                        <>
                          <span className="text-xs text-green-600 font-medium mb-1">
                            Oszczędzasz {discount.discountType === 'percentage' ? `${discount.discountValue}%` : `${discount.discountValue} PLN`}
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-medium text-gray-900">{finalPrice.toFixed(2)} PLN</span>
                            <span className="text-sm text-gray-400 line-through">{price.toFixed(2)} PLN</span>
                          </div>
                        </>
                      ) : (
                        <span className="text-2xl font-medium text-gray-900">{finalPrice.toFixed(2)} PLN</span>
                      )}
                    </div>
                    <button 
                      className="w-full sm:w-auto px-8 py-3 bg-gray-900 text-white text-sm font-medium rounded-sm hover:bg-gray-800 transition-colors cursor-pointer"
                    >
                      Wybierz zestaw
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {isOverflowing && canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 md:translate-x-5 z-20 w-10 h-10 bg-white/95 border border-gray-200 shadow-sm rounded-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:shadow-md hover:border-gray-300 transition-all cursor-pointer"
            aria-label="Przewiń w prawo"
          >
            <ChevronRight size={24} strokeWidth={1} />
          </button>
        )}
      </div>
    </section>
  );
}
