import React, { useState, useMemo } from 'react';
import { Share2, FileText, Minus, Plus, Check, ChevronDown, CheckCircle2 } from 'lucide-react';
import { TAXONOMY, TaxonomyProduct } from '../taxonomy';
import { useCart } from '../CartContext';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';

interface ProductPageProps {
  product: TaxonomyProduct;
  brand?: string | null;
  filter?: string | null;
  category?: string | null;
  onBack: () => void;
  onProductSelect?: (product: TaxonomyProduct) => void;
}

export default function ProductPage({ product, brand, filter, category, onBack, onProductSelect }: ProductPageProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  
  const basePrice = product.price || 299; // Use actual price or fallback
  const promo = getProductDiscount(product.name);
  const discountedPrice = calculateDiscountedPrice(basePrice, promo);
  const isPromo = product.isPromo || !!promo;
  
  // Mock status - in a real app this would come from the product data
  const status = 'in_stock' as 'in_stock' | 'out_of_stock' | 'preorder';
  
  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta));
  };

  // Find related products (products in the same category)
  const relatedProducts = useMemo(() => {
    const related: TaxonomyProduct[] = [];
    if (!brand || !filter || !category) return related;

    const brandData = TAXONOMY[brand];
    if (!brandData) return related;

    const filterData = brandData.filters?.find(f => f.name === filter);
    if (!filterData) return related;

    const categoryData = filterData.categories?.find(c => c.name === category);
    if (!categoryData || !categoryData.products) return related;

    // Add products from the same category, excluding the current one
    categoryData.products.forEach(p => {
      if (p.name !== product.name && related.length < 4) {
        related.push(p);
      }
    });

    return related;
  }, [product, brand, filter, category]);

  return (
    <div className="w-full">
      {/* Breadcrumb & Back */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-100">
        <button 
          onClick={onBack}
          className="text-sm font-medium text-neutral-500 hover:text-black transition-colors flex items-center gap-2"
        >
          <span>←</span> Wróć do listy
        </button>
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          {brand && <span>{brand}</span>}
          {filter && <><span className="text-neutral-300">/</span><span>{filter}</span></>}
          {category && <><span className="text-neutral-300">/</span><span className="capitalize">{category}</span></>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/5] bg-neutral-50 rounded-xl border border-neutral-100 flex items-center justify-center relative overflow-hidden">
            <span className="text-neutral-300 text-sm uppercase tracking-widest">Główne zdjęcie</span>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-square bg-neutral-50 rounded-lg border border-neutral-100 flex items-center justify-center cursor-pointer hover:border-neutral-300 transition-colors">
                <span className="text-neutral-300 text-xs">Detale {i}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-8 mb-4">
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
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
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                {product.name}
              </h1>
            </div>
            <button className="p-2 text-neutral-400 hover:text-black transition-colors shrink-0" title="Udostępnij">
              <Share2 className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="flex items-end gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="text-3xl font-medium tracking-tight">
                {(discountedPrice * quantity).toFixed(2)} PLN
              </div>
              {isPromo && (
                <div className="text-xl text-neutral-400 line-through mb-1">
                  {(basePrice * quantity).toFixed(2)} PLN
                </div>
              )}
            </div>
            <div className="mb-1.5 ml-auto">
              {status === 'in_stock' && <span className="text-sm font-medium text-green-600 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-green-600"></div> Na stanie</span>}
              {status === 'out_of_stock' && <span className="text-sm font-medium text-red-600 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-red-600"></div> Brak na stanie</span>}
              {status === 'preorder' && <span className="text-sm font-medium text-orange-500 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div> Preorder (Wysyłka: 14 dni)</span>}
            </div>
          </div>

          {/* Compatibility */}
          <div className="mb-10">
            <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-3">Kompatybilność</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
              <div className="bg-white p-3">
                <div className="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">Marka</div>
                <div className="text-sm font-medium">{brand || 'Uniwersalne'}</div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">Rocznik</div>
                <div className="text-sm font-medium">{filter || 'Wszystkie'}</div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">Silnik</div>
                <div className="text-sm font-medium">2T / 4T</div>
              </div>
              <div className="bg-white p-3">
                <div className="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">Tech</div>
                <div className="text-sm font-medium">TPI / TBI</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <div className="flex items-center border border-neutral-200 rounded-lg h-14 w-full sm:w-32 shrink-0">
              <button onClick={() => handleQuantityChange(-1)} className="flex-1 flex items-center justify-center text-neutral-500 hover:text-black transition-colors">
                <Minus className="w-4 h-4" />
              </button>
              <div className="w-12 text-center font-medium">{quantity}</div>
              <button onClick={() => handleQuantityChange(1)} className="flex-1 flex items-center justify-center text-neutral-500 hover:text-black transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button 
              onClick={() => {
                if (isAdding || isAdded || status === 'out_of_stock') return;
                setIsAdding(true);
                
                // Simulate network request (150ms)
                setTimeout(() => {
                  addItem(product, quantity);
                  setIsAdding(false);
                  setIsAdded(true);
                  
                  // Reset after 2 seconds
                  setTimeout(() => {
                    setIsAdded(false);
                  }, 2000);
                }, 250);
              }}
              disabled={isAdding || status === 'out_of_stock'}
              className={`flex-1 h-14 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 relative overflow-hidden
                ${status === 'out_of_stock' 
                  ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed' 
                  : isAdded 
                    ? 'bg-green-50 text-green-800 border border-green-200 hover:bg-green-100' 
                    : 'bg-black text-white hover:bg-neutral-800 hover:scale-[1.02] hover:shadow-md'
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
                status === 'preorder' ? 'Zamów w preorderze' : status === 'out_of_stock' ? 'Brak na stanie' : 'Dodaj do koszyka'
              )}
            </button>
          </div>

          {/* Technical Benefits */}
          <div className="mb-12 space-y-3">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-neutral-400 shrink-0" strokeWidth={1.5} />
              <span className="text-sm text-neutral-600">Wykonane z aluminium PA11 o grubości 4mm</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-neutral-400 shrink-0" strokeWidth={1.5} />
              <span className="text-sm text-neutral-600">Ochrona przed uderzeniami z przodu i z boku</span>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-neutral-400 shrink-0" strokeWidth={1.5} />
              <span className="text-sm text-neutral-600">Nie ogranicza przepływu powietrza do chłodnicy</span>
            </div>
          </div>

          {/* Accordion / Details */}
          <div className="border-t border-neutral-100">
            <details className="group" open>
              <summary className="flex items-center justify-between py-5 cursor-pointer list-none">
                <span className="text-sm font-bold uppercase tracking-widest">Opis techniczny</span>
                <span className="transition group-open:rotate-180">
                  <ChevronDown className="w-4 h-4 text-neutral-400" />
                </span>
              </summary>
              <div className="pb-5 text-sm text-neutral-500 leading-relaxed">
                Kompletna osłona chłodnicy zaprojektowana do najcięższych warunków Enduro. 
                Zapewnia maksymalną ochronę przy minimalnej wadze. W zestawie znajdują się 
                wszystkie niezbędne elementy montażowe. Konstrukcja pozwala na łatwy montaż 
                bez konieczności modyfikacji motocykla.
              </div>
            </details>
            <details className="group border-t border-neutral-100">
              <summary className="flex items-center justify-between py-5 cursor-pointer list-none">
                <span className="text-sm font-bold uppercase tracking-widest">Instrukcja montażu</span>
                <span className="transition group-open:rotate-180">
                  <ChevronDown className="w-4 h-4 text-neutral-400" />
                </span>
              </summary>
              <div className="pb-5">
                <a href="#" className="flex items-center gap-3 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors group/link">
                  <FileText className="w-5 h-5 text-neutral-400 group-hover/link:text-black transition-colors" strokeWidth={1.5} />
                  <div>
                    <div className="text-sm font-medium text-black">Pobierz instrukcję PDF</div>
                    <div className="text-xs text-neutral-500">Rozmiar: 1.2 MB</div>
                  </div>
                </a>
              </div>
            </details>
            <details className="group border-t border-neutral-100">
              <summary className="flex items-center justify-between py-5 cursor-pointer list-none">
                <span className="text-sm font-bold uppercase tracking-widest">Wysyłka i zwroty</span>
                <span className="transition group-open:rotate-180">
                  <ChevronDown className="w-4 h-4 text-neutral-400" />
                </span>
              </summary>
              <div className="pb-5 text-sm text-neutral-500 space-y-2">
                <p>Wysyłka kurierem DPD w ciągu 24h od zaksięgowania wpłaty.</p>
                <p>Masz 14 dni na zwrot nieużywanego produktu bez podania przyczyny.</p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-24 pt-16 border-t border-neutral-100">
          <h2 className="text-xl font-bold mb-8">Produkty powiązane</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct, idx) => (
              <div 
                key={`${relatedProduct.name}-${idx}`} 
                className="group cursor-pointer"
                onClick={() => {
                  if (onProductSelect) {
                    onProductSelect(relatedProduct);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                <div className="aspect-[4/5] bg-neutral-50 rounded-xl mb-4 overflow-hidden relative border border-neutral-100">
                  <div className="absolute inset-0 flex items-center justify-center text-neutral-300 group-hover:scale-105 transition-transform duration-700 ease-out">
                    <span className="text-xs uppercase tracking-widest opacity-50">Foto</span>
                  </div>
                </div>
                <h3 className="font-medium text-sm leading-snug group-hover:text-neutral-600 transition-colors line-clamp-2">
                  {relatedProduct.name}
                </h3>
                <p className="text-sm font-semibold mt-2">{relatedProduct.price || 299} PLN</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
