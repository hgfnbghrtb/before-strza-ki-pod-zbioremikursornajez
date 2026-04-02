import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FlatProduct } from '../lib/products';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';

interface ShowcaseSectionProps {
  title: string;
  description?: string;
  products: FlatProduct[];
  onProductSelect: (product: FlatProduct) => void;
  backgroundImage?: string;
}

export default function ShowcaseSection({ title, description, products, onProductSelect, backgroundImage }: ShowcaseSectionProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      // Use a small threshold (e.g., 2px) to account for rounding errors
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(Math.ceil(scrollLeft + clientWidth) < scrollWidth - 2);
      
      // Calculate active index based on scroll position
      const itemWidth = scrollContainerRef.current.children[0]?.clientWidth || 0;
      if (itemWidth > 0) {
        const newIndex = Math.round(scrollLeft / itemWidth);
        setActiveIndex(newIndex);
      }
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [products]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const itemWidth = scrollContainerRef.current.children[0]?.clientWidth || 0;
      // Scroll by one item width plus gap (gap is 24px = 1.5rem)
      const scrollAmount = direction === 'left' ? -(itemWidth + 24) : (itemWidth + 24);
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollToDot = (index: number) => {
    if (scrollContainerRef.current) {
      const itemWidth = scrollContainerRef.current.children[0]?.clientWidth || 0;
      scrollContainerRef.current.scrollTo({ left: (itemWidth + 24) * index, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  const hasMultiple = products.length > 1;

  return (
    <div className={`w-full py-16 ${backgroundImage ? 'border-y border-neutral-200 relative' : 'mb-8'}`}>
      {backgroundImage && (
        <div 
          className="absolute inset-0 z-0 opacity-10 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
      )}
      
      <div className="relative z-10 flex flex-col lg:flex-row gap-8 lg:gap-16 items-center lg:items-start">
        {/* Left: Title & Description */}
        <div className="w-full lg:w-1/4 shrink-0 lg:sticky lg:top-32 flex flex-col justify-center lg:justify-start text-center lg:text-left">
          <h2 className="text-3xl lg:text-4xl font-light tracking-tight text-neutral-900 lowercase">
            {title}
          </h2>
          {description && (
            <p className="mt-4 text-neutral-500 text-sm leading-relaxed max-w-sm mx-auto lg:mx-0 transition-opacity duration-300">
              {description}
            </p>
          )}
        </div>

        {/* Right: Carousel */}
        <div className="w-full lg:w-3/4 relative group flex items-center">
          {/* Left Arrow */}
          {hasMultiple && canScrollLeft && (
            <button 
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 lg:-translate-x-12 z-20 p-1 text-neutral-400 hover:text-black transition-colors bg-white lg:bg-transparent"
            >
              <ChevronLeft strokeWidth={1} size={32} />
            </button>
          )}

          {/* Scroll Container */}
          <div 
            ref={scrollContainerRef}
            onScroll={checkScroll}
            className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 custom-scrollbar hide-scrollbar-on-mobile w-full"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {products.map((product, idx) => {
              const basePrice = product.price || 299;
              const promo = getProductDiscount(product.name);
              const discountedPrice = calculateDiscountedPrice(basePrice, promo);
              const isPromo = product.isPromo || !!promo;

              // If it's a bundle and the only item, make it wider
              const itemWidthClass = !hasMultiple && product.isBundle 
                ? 'w-full max-w-2xl mx-auto' 
                : !hasMultiple 
                  ? 'w-[85%] sm:w-[60%] md:w-[45%] lg:w-[40%] mx-auto lg:mx-0' 
                  : 'w-[85%] sm:w-[45%] md:w-[35%] lg:w-[30%]';

              return (
                <div 
                  key={`${product.name}-${idx}`} 
                  className={`snap-start shrink-0 ${itemWidthClass} cursor-pointer group/item`}
                  onClick={() => onProductSelect(product)}
                >
                  <div className={`bg-neutral-50 rounded-xl mb-4 overflow-hidden relative border border-neutral-100 ${!hasMultiple && product.isBundle ? 'aspect-[16/9]' : 'aspect-[4/5]'}`}>
                    <div className="absolute inset-0 flex items-center justify-center text-neutral-300 group-hover/item:scale-105 transition-transform duration-700 ease-out">
                      <span className="text-xs uppercase tracking-widest opacity-50">Foto</span>
                    </div>
                    
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                      {isPromo && (
                        <span className="bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">Promocja</span>
                      )}
                      {product.isNew && (
                        <span className="bg-black text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">Nowość</span>
                      )}
                      {product.isBundle && (
                        <span className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">Zestaw</span>
                      )}
                    </div>
                  </div>
                  <div className={!hasMultiple ? 'text-center lg:text-left' : ''}>
                    <h3 className="font-medium text-sm leading-snug group-hover/item:text-neutral-600 transition-colors line-clamp-2">
                      {product.name}
                    </h3>
                    <div className={`mt-2 flex items-center gap-2 ${!hasMultiple ? 'justify-center lg:justify-start' : ''}`}>
                      <p className="text-sm font-semibold">{discountedPrice.toFixed(2)} PLN</p>
                      {isPromo && (
                        <p className="text-xs text-neutral-400 line-through">{basePrice.toFixed(2)} PLN</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Arrow */}
          {hasMultiple && canScrollRight && (
            <button 
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 lg:translate-x-12 z-20 p-1 text-neutral-400 hover:text-black transition-colors bg-white lg:bg-transparent"
            >
              <ChevronRight strokeWidth={1} size={32} />
            </button>
          )}

          {/* Dots */}
          {hasMultiple && (
            <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-2">
              {products.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => scrollToDot(idx)}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? 'bg-black w-3' : 'bg-neutral-300 hover:bg-neutral-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .hide-scrollbar-on-mobile::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
