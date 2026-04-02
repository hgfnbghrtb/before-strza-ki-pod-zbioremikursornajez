import React, { useState, useEffect } from 'react';
import { User, Search, ShoppingCart, Globe, CheckCircle2, AlertCircle } from 'lucide-react';

export default function DesignSystem() {
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const handleAddToCart = () => {
    if (isAdding || isAdded) return;
    setIsAdding(true);
    
    // Simulate network request (150ms)
    setTimeout(() => {
      setIsAdding(false);
      setIsAdded(true);
      setCartCount(prev => prev + 1);
      
      // Reset after 2 seconds
      setTimeout(() => {
        setIsAdded(false);
      }, 2000);
    }, 250);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-gray-200 selection:text-gray-900 pb-32">
      <div className="max-w-5xl mx-auto px-6 py-24 space-y-32">
        
        {/* Header */}
        <header className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight">Artafon Interactions</h1>
          <p className="text-xl text-gray-500 max-w-2xl leading-relaxed">
            Premium, minimalist feedback system. Immediate reactions, subtle hover states, and clear communication. Engineered for control.
          </p>
        </header>

        {/* 01. Navigation & Tooltips (Hints) */}
        <section className="space-y-8">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400">01. Navigation & Hints (Tooltips)</h2>
            <p className="text-sm text-gray-500 mt-1">Subtle, fast (150ms) tooltips on desktop hover. Pointer cursor enforced.</p>
          </div>
          
          <div className="flex items-center gap-8 p-8 bg-gray-50 rounded-sm border border-gray-100">
            <NavIcon icon={<User size={20} strokeWidth={1.5} />} label="Konto" />
            <NavIcon icon={<Search size={20} strokeWidth={1.5} />} label="Szukaj" />
            
            <div className="group relative flex flex-col items-center cursor-pointer">
              <div className="relative p-2 text-gray-600 group-hover:text-gray-900 transition-colors duration-150">
                <ShoppingCart size={20} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-gray-900 text-white text-[10px] font-medium flex items-center justify-center rounded-full animate-in zoom-in duration-200">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="absolute top-full mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-[11px] font-medium text-gray-500 tracking-wide pointer-events-none whitespace-nowrap">
                Koszyk
              </span>
            </div>

            <NavIcon icon={<Globe size={20} strokeWidth={1.5} />} label="Język" />
            
            <div className="h-4 w-px bg-gray-300 mx-2"></div>
            
            <TextLink label="Promocje" />
            <TextLink label="Nowości" />
          </div>
        </section>

        {/* 02. Interactive Buttons & Add to Cart */}
        <section className="space-y-8">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400">02. Buttons & Microinteractions</h2>
            <p className="text-sm text-gray-500 mt-1">Scale 1-2%, subtle shadow, immediate feedback. Max 150-250ms transitions.</p>
          </div>
          
          <div className="flex flex-wrap gap-8 items-start">
            {/* Standard Primary */}
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-widest text-gray-400">Standard Hover</p>
              <button className="bg-gray-900 text-white px-8 py-3 rounded-sm text-sm font-medium hover:bg-gray-800 hover:scale-[1.02] hover:shadow-md transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2">
                Zobacz Ofertę
              </button>
            </div>

            {/* Add to Cart Flow */}
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-widest text-gray-400">Add to Cart Flow</p>
              <button 
                onClick={handleAddToCart}
                disabled={isAdding}
                className={`relative px-8 py-3 rounded-sm text-sm font-medium transition-all duration-200 cursor-pointer focus:outline-none flex items-center justify-center min-w-[200px]
                  ${isAdded 
                    ? 'bg-green-50 text-green-800 border border-green-200 hover:bg-green-100' 
                    : 'bg-gray-900 text-white hover:bg-gray-800 hover:scale-[1.02] hover:shadow-md'
                  }
                  ${isAdding ? 'opacity-90 cursor-wait' : ''}
                `}
              >
                {isAdding ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Przetwarzanie...
                  </span>
                ) : isAdded ? (
                  <span className="flex items-center gap-2 animate-in fade-in slide-in-from-bottom-1 duration-200">
                    <CheckCircle2 size={16} />
                    Dodano do koszyka
                  </span>
                ) : (
                  "Dodaj do koszyka"
                )}
              </button>
            </div>
          </div>
        </section>

        {/* 03. Loading States (Skeleton) */}
        <section className="space-y-8">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400">03. Loading States (Skeleton)</h2>
            <p className="text-sm text-gray-500 mt-1">Showing structure instead of emptiness. Smooth pulse animation.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-gray-100 rounded-sm p-4 space-y-4">
                <div className="aspect-[4/3] bg-gray-100 animate-pulse rounded-sm w-full"></div>
                <div className="space-y-2">
                  <div className="h-5 bg-gray-100 animate-pulse rounded-sm w-3/4"></div>
                  <div className="h-4 bg-gray-100 animate-pulse rounded-sm w-1/2"></div>
                </div>
                <div className="pt-4 flex justify-between items-center">
                  <div className="h-5 bg-gray-100 animate-pulse rounded-sm w-1/4"></div>
                  <div className="h-8 bg-gray-100 animate-pulse rounded-sm w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 04. Forms & Validation */}
        <section className="space-y-8">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400">04. Forms & Validation</h2>
            <p className="text-sm text-gray-500 mt-1">Clear focus states, calm error presentation. Immediate feedback.</p>
          </div>
          
          <div className="max-w-md space-y-6 bg-gray-50 p-8 rounded-sm border border-gray-100">
            {/* Standard Input */}
            <div className="space-y-2">
              <label className="block text-xs font-medium uppercase tracking-widest text-gray-500">Imię i nazwisko</label>
              <input 
                type="text" 
                placeholder="Jan Kowalski"
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-sm text-sm transition-colors duration-150 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 cursor-text"
              />
            </div>

            {/* Error Input */}
            <div className="space-y-2">
              <label className="block text-xs font-medium uppercase tracking-widest text-gray-500">Adres e-mail</label>
              <div className="relative">
                <input 
                  type="email" 
                  defaultValue="jan.kowalski@"
                  className="w-full px-4 py-3 bg-white border border-red-300 text-red-900 rounded-sm text-sm transition-colors duration-150 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 cursor-text pr-10"
                />
                <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" size={16} />
              </div>
              <p className="text-xs text-red-600 font-medium animate-in fade-in slide-in-from-top-1 duration-200">
                Wprowadź poprawny adres e-mail
              </p>
            </div>
          </div>
        </section>

        {/* 05. Feedback / Toasts */}
        <section className="space-y-8">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400">05. System Feedback (Toasts)</h2>
            <p className="text-sm text-gray-500 mt-1">Short, readable messages without technical jargon.</p>
          </div>
          
          <div className="flex flex-col gap-4 max-w-sm">
            {/* Success Toast */}
            <div className="bg-gray-900 text-white px-4 py-3 rounded-sm shadow-lg flex items-center gap-3 text-sm font-medium animate-in slide-in-from-bottom-4 duration-200">
              <CheckCircle2 size={18} className="text-gray-300" />
              Zapisano zmiany
            </div>

            {/* Info Toast */}
            <div className="bg-white border border-gray-200 text-gray-900 px-4 py-3 rounded-sm shadow-lg flex items-center gap-3 text-sm font-medium">
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              Wybierz wariant produktu
            </div>

            {/* Error Toast */}
            <div className="bg-white border border-red-200 text-gray-900 px-4 py-3 rounded-sm shadow-lg flex items-center gap-3 text-sm font-medium">
              <AlertCircle size={18} className="text-red-500" />
              Błąd płatności. Spróbuj ponownie.
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

function NavIcon({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="group relative flex flex-col items-center cursor-pointer">
      <div className="p-2 text-gray-600 group-hover:text-gray-900 transition-colors duration-150">
        {icon}
      </div>
      {/* Tooltip / Hint */}
      <span className="absolute top-full mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-[11px] font-medium text-gray-500 tracking-wide pointer-events-none whitespace-nowrap">
        {label}
      </span>
    </div>
  );
}

function TextLink({ label }: { label: string }) {
  return (
    <div className="group relative flex flex-col items-center cursor-pointer">
      <span className="text-sm font-medium text-gray-600 group-hover:text-gray-900 transition-colors duration-150 px-2 py-1">
        {label}
      </span>
      {/* Subtle underline animation on hover */}
      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-gray-900 group-hover:w-[calc(100%-16px)] transition-all duration-200"></span>
    </div>
  );
}
