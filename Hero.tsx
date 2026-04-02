import React from 'react';

export default function Hero() {
  return (
    <section className="relative w-full h-screen flex flex-col items-center justify-start overflow-hidden pt-[18vh]">
      {/* Premium, calm, neutral background ready for product image */}
      <div className="absolute inset-0 z-0 bg-[#E8ECEF]">
        {/* Subtle gradient to give depth without distracting from future product */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-200/50 via-transparent to-gray-300/30" />
      </div>

      {/* Main Content - Centered at the top like Tesla */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 w-full max-w-4xl">
        <h1 className="text-[40px] md:text-[56px] font-medium tracking-tight text-gray-900 mb-2">
          Radiator Guard Pro
        </h1>
        <p className="text-base md:text-lg text-gray-600 font-normal max-w-2xl mx-auto mb-8">
          Najwyższa ochrona chłodnicy z lotniczego aluminium.
        </p>

        {/* CTA & Price */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <button 
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }))}
            className="w-full sm:w-[260px] py-2.5 bg-[#3E6AE1] text-white rounded-sm text-sm font-medium hover:bg-[#3457b1] transition-colors flex items-center justify-center"
          >
            Kup teraz - 349 PLN
          </button>
          <button className="w-full sm:w-[260px] py-2.5 bg-white/80 backdrop-blur-sm text-gray-900 rounded-sm text-sm font-medium hover:bg-white transition-colors">
            Dowiedz się więcej
          </button>
        </div>
      </div>

      {/* Placeholder for the actual product image (like the car in Tesla) */}
      <div className="relative z-10 flex-1 w-full flex items-end justify-center pb-12 mt-12">
         <div className="w-full max-w-5xl h-[40vh] border-2 border-dashed border-gray-400/30 rounded-sm flex flex-col items-center justify-center bg-gray-100/20 backdrop-blur-sm">
            <p className="text-sm font-medium text-gray-500 tracking-widest uppercase text-center px-4">
              Miejsce na zdjęcie produktu
            </p>
         </div>
      </div>
    </section>
  );
}
