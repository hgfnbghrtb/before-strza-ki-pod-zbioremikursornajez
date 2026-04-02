import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

export interface Bundle {
  id: string;
  name: string;
  description: string;
  items: string[];
  price: number;
  originalPrice: number;
  savings: string;
  ctaText?: string;
}

interface BundleCarouselProps {
  title: string;
  description?: string;
  bundles: Bundle[];
}

export default function BundleCarousel({ title, description, bundles }: BundleCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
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

  const isSingle = bundles.length === 1;

  return (
    <section className="w-full max-w-[1400px] mx-auto px-6 py-16 mt-8">
      <div className="mb-12">
        <h2 className="text-2xl md:text-3xl font-medium text-gray-900 tracking-tight">{title}</h2>
        {description && <p className="text-gray-500 mt-1 text-sm md:text-base">{description}</p>}
      </div>

      {isSingle ? (
        <div className="max-w-[800px] mx-auto pt-24 md:pt-32">
          <BundleCard bundle={bundles[0]} isSingle={true} />
        </div>
      ) : (
        <div className="relative pt-24 md:pt-32">
          {isOverflowing && canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 md:-translate-x-5 z-20 w-10 h-10 bg-white/95 border border-gray-200 shadow-sm rounded-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:shadow-md hover:border-gray-300 transition-all"
              aria-label="Przewiń w lewo"
            >
              <ChevronLeft size={24} strokeWidth={1} />
            </button>
          )}

          <div
            ref={scrollContainerRef}
            onScroll={checkScroll}
            className={`flex gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-8 group/carousel ${
              !isOverflowing ? 'justify-center' : 'justify-start'
            }`}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {bundles.map((bundle) => (
              <div key={bundle.id} className="flex-none w-[320px] md:w-[480px] snap-center group-hover/carousel:opacity-50 hover:!opacity-100 transition-opacity duration-300">
                <BundleCard bundle={bundle} isSingle={false} />
              </div>
            ))}
          </div>

          {isOverflowing && canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 md:translate-x-5 z-20 w-10 h-10 bg-white/95 border border-gray-200 shadow-sm rounded-md flex items-center justify-center text-gray-600 hover:text-gray-900 hover:shadow-md hover:border-gray-300 transition-all"
              aria-label="Przewiń w prawo"
            >
              <ChevronRight size={24} strokeWidth={1} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function BundleCard({ bundle, isSingle }: { bundle: Bundle; isSingle: boolean }) {
  return (
    <div 
      className="bg-[#0a0a0a] rounded-md relative border border-gray-800 hover:border-gray-600 transition-colors flex flex-col items-center text-center px-6 md:px-10 pb-8 h-full group/bundle cursor-pointer"
      onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }))}
    >
      {/* Breakout Image */}
      <div className={`absolute ${isSingle ? '-top-24 md:-top-32 h-40 md:h-56' : '-top-20 md:-top-28 h-36 md:h-48'} left-1/2 -translate-x-1/2 w-[85%] bg-gradient-to-b from-gray-800 to-gray-900 rounded-md border border-gray-700 shadow-2xl flex items-center justify-center group-hover/bundle:-translate-y-2 transition-transform duration-500 ease-out`}>
        <span className="text-gray-500 text-[10px] uppercase tracking-[0.2em] font-medium opacity-60">Zdjęcie Zestawu</span>
      </div>

      {/* Content */}
      <div className={`${isSingle ? 'mt-24 md:mt-32' : 'mt-20 md:mt-28'} flex flex-col items-center flex-grow w-full`}>
        <h3 className="text-xl md:text-2xl font-medium text-white mb-3 tracking-tight">{bundle.name}</h3>
        <p className="text-gray-400 text-sm mb-6 max-w-[90%] leading-relaxed">{bundle.description}</p>
        
        <ul className="text-gray-400 text-xs md:text-sm space-y-2 mb-8 text-left w-full max-w-[80%]">
          {bundle.items.map(item => (
            <li key={item} className="flex items-start gap-2">
              <Check size={14} className="text-green-500 shrink-0 mt-0.5" /> 
              <span>{item}</span>
            </li>
          ))}
        </ul>
        
        <div className="mt-auto flex flex-col items-center w-full pt-4 border-t border-gray-800/50">
          <div className="flex items-baseline gap-3 mb-1">
            <span className="text-gray-500 line-through text-sm">{bundle.originalPrice.toFixed(2)} PLN</span>
            <span className="text-green-400 font-medium text-xl">{bundle.price.toFixed(2)} PLN</span>
          </div>
          <div className="text-green-500/80 text-[10px] uppercase tracking-wider font-medium mb-5">
            Oszczędzasz {bundle.savings}
          </div>
          <button 
            className="w-full py-3 bg-white text-black text-sm font-medium rounded-sm hover:bg-gray-200 transition-colors cursor-pointer"
          >
            {bundle.ctaText || 'Kup zestaw'}
          </button>
        </div>
      </div>
    </div>
  );
}
