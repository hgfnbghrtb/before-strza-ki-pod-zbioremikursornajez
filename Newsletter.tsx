import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function Newsletter() {
  return (
    <section className="w-full bg-[#f5f5f7] border-t border-gray-200">
      <div className="max-w-[1400px] mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h3 className="text-base md:text-lg font-medium text-gray-900">Bądź na bieżąco</h3>
          <p className="text-sm text-gray-500 mt-1">Nowości i promocje. Zapisz się.</p>
        </div>
        
        <form 
          className="w-full md:w-auto flex items-center max-w-md" 
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="relative w-full md:w-[320px]">
            <input 
              type="email" 
              placeholder="Twój adres email" 
              className="w-full bg-white border border-gray-300 text-sm rounded-sm pl-4 pr-12 py-2.5 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-colors"
              required
            />
            <button 
              type="submit"
              className="absolute right-1 top-1 bottom-1 px-3 bg-gray-900 text-white rounded-sm hover:bg-gray-800 transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Zapisz się"
            >
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
