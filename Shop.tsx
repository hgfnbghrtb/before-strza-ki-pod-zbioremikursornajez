import React, { useState, useMemo, useEffect } from 'react';
import { TAXONOMY, TaxonomyProduct } from '../taxonomy';
import { ChevronRight, X, Filter, ChevronDown, Check } from 'lucide-react';
import ProductPage from './ProductPage';
import ShowcaseSection from './ShowcaseSection';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';
import { getAllProducts, FlatProduct } from '../lib/products';

export default function Shop() {
  // Extract all products into a flat list
  const allProducts = useMemo(() => getAllProducts(), []);

  // Filter States
  const [activeBrands, setActiveBrands] = useState<string[]>([]);
  const [activeYears, setActiveYears] = useState<string[]>([]);
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  const [activePromo, setActivePromo] = useState<boolean>(false);
  const [activeNew, setActiveNew] = useState<boolean>(false);
  const [activeBundle, setActiveBundle] = useState<boolean>(false);
  const [activeAvailability, setActiveAvailability] = useState<string[]>([]);
  const [activeEngineTypes, setActiveEngineTypes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [preventAutoRedirect, setPreventAutoRedirect] = useState<boolean>(true);
  
  // UI States
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    special: false,
    brand: false,
    year: false,
    category: false,
    status: false,
  });
  const [selectedProduct, setSelectedProduct] = useState<FlatProduct | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const toggleFilter = (setter: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setPreventAutoRedirect(true);
    setter(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  const clearAllFilters = () => {
    setActiveBrands([]);
    setActiveYears([]);
    setActiveCategories([]);
    setActivePromo(false);
    setActiveNew(false);
    setActiveBundle(false);
    setActiveAvailability([]);
    setActiveEngineTypes([]);
    setSearchQuery('');
    setPreventAutoRedirect(true);
  };

  // Filtered Products
  useEffect(() => {
    const handleOpenPromotions = () => {
      clearAllFilters();
      setActivePromo(true);
      setSelectedProduct(null);
      setPreventAutoRedirect(false);
      setExpandedSections({
        special: true,
        brand: false,
        year: false,
        category: false,
        status: false,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const handleOpenNew = () => {
      clearAllFilters();
      setActiveNew(true);
      setSelectedProduct(null);
      setPreventAutoRedirect(false);
      setExpandedSections({
        special: true,
        brand: false,
        year: false,
        category: false,
        status: false,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const handleOpenBundles = () => {
      clearAllFilters();
      setActiveBundle(true);
      setSelectedProduct(null);
      setPreventAutoRedirect(false);
      setExpandedSections({
        special: true,
        brand: false,
        year: false,
        category: false,
        status: false,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSetShopFilters = (e: CustomEvent<any>) => {
      clearAllFilters();
      const { brand, category, year, searchQuery } = e.detail;
      
      if (brand) setActiveBrands([brand]);
      if (category) setActiveCategories([category]);
      if (year) setActiveYears([year]);
      if (searchQuery) setSearchQuery(searchQuery);
      
      // Expand only the relevant sections
      if (!brand && !category && !year && !searchQuery) {
        // Reset to default (all closed as requested: "filtry mają być schowane tak jak w normalnym stanie domyślnym")
        setExpandedSections({
          special: false,
          brand: false,
          year: false,
          category: false,
          status: false,
        });
      } else {
        setExpandedSections({
          special: false,
          brand: !!brand,
          year: !!year,
          category: !!category,
          status: false,
        });
      }
      
      setSelectedProduct(null);
      setPreventAutoRedirect(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('open-promotions', handleOpenPromotions);
    window.addEventListener('open-new', handleOpenNew);
    window.addEventListener('open-bundles', handleOpenBundles);
    window.addEventListener('set-shop-filters', handleSetShopFilters as EventListener);
    
    return () => {
      window.removeEventListener('open-promotions', handleOpenPromotions);
      window.removeEventListener('open-new', handleOpenNew);
      window.removeEventListener('open-bundles', handleOpenBundles);
      window.removeEventListener('set-shop-filters', handleSetShopFilters as EventListener);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return allProducts.filter(p => {
      if (activeBrands.length > 0 && !activeBrands.includes(p.brand)) return false;
      if (activeYears.length > 0 && (!p.year || !activeYears.includes(p.year))) return false;
      if (activeCategories.length > 0 && (!p.category || !activeCategories.includes(p.category))) return false;
      
      const promo = getProductDiscount(p.name);
      const isPromo = p.isPromo || !!promo;
      if (activePromo && !isPromo) return false;
      
      if (activeNew && !p.isNew) return false;
      if (activeBundle && !p.isBundle) return false;
      if (activeAvailability.length > 0 && (!p.availability || !activeAvailability.includes(p.availability))) return false;
      if (activeEngineTypes.length > 0 && (!p.engineType || !activeEngineTypes.includes(p.engineType))) return false;
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [allProducts, activeBrands, activeYears, activeCategories, activePromo, activeNew, activeBundle, activeAvailability, activeEngineTypes, searchQuery]);

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => {
        const priceA = calculateDiscountedPrice(a.price || 299, getProductDiscount(a.name));
        const priceB = calculateDiscountedPrice(b.price || 299, getProductDiscount(b.name));
        return priceA - priceB;
      });
    }
    if (sortBy === 'price_desc') {
      sorted.sort((a, b) => {
        const priceA = calculateDiscountedPrice(a.price || 299, getProductDiscount(a.name));
        const priceB = calculateDiscountedPrice(b.price || 299, getProductDiscount(b.name));
        return priceB - priceA;
      });
    }
    return sorted;
  }, [filteredProducts, sortBy]);

  // Available options for current view (to hide empty filters)
  const availableOptions = useMemo(() => {
    const brands = new Set<string>();
    const years = new Set<string>();
    const categories = new Set<string>();
    
    // We calculate available options based on the CURRENT filtered list, 
    // but to avoid impossible selections, we should calculate it based on a partially filtered list.
    // For simplicity, let's just show all options that exist in the full dataset, 
    // or you can refine it to only show options available in the current brand.
    
    // Let's base it on activeBrands if selected, else all.
    const baseProducts = activeBrands.length > 0 
      ? allProducts.filter(p => activeBrands.includes(p.brand))
      : allProducts;

    baseProducts.forEach(p => {
      brands.add(p.brand);
      if (p.year) years.add(p.year);
      if (p.category) categories.add(p.category);
    });

    return {
      brands: Array.from(brands).sort(),
      years: Array.from(years).sort(),
      categories: Array.from(categories).sort()
    };
  }, [allProducts, activeBrands]);

  // Active Chips
  const activeChips = [
    ...activeBrands.map(b => ({ id: `brand-${b}`, label: b, onRemove: () => toggleFilter(setActiveBrands, b) })),
    ...activeYears.map(y => ({ id: `year-${y}`, label: y, onRemove: () => toggleFilter(setActiveYears, y) })),
    ...activeCategories.map(c => ({ id: `cat-${c}`, label: c, onRemove: () => toggleFilter(setActiveCategories, c) })),
    ...(activePromo ? [{ id: 'promo', label: 'Promocje', onRemove: () => { setPreventAutoRedirect(true); setActivePromo(false); } }] : []),
    ...(activeNew ? [{ id: 'new', label: 'Nowości', onRemove: () => { setPreventAutoRedirect(true); setActiveNew(false); } }] : []),
    ...(activeBundle ? [{ id: 'bundle', label: 'Zestawy', onRemove: () => { setPreventAutoRedirect(true); setActiveBundle(false); } }] : []),
    ...(searchQuery ? [{ id: 'search', label: `Szukaj: ${searchQuery}`, onRemove: () => { setPreventAutoRedirect(true); setSearchQuery(''); } }] : []),
    ...activeAvailability.map(a => ({ id: `avail-${a}`, label: a === 'in_stock' ? 'Dostępne' : a === 'out_of_stock' ? 'Brak na stanie' : 'Preorder', onRemove: () => toggleFilter(setActiveAvailability, a) })),
    ...activeEngineTypes.map(e => ({ id: `eng-${e}`, label: e, onRemove: () => toggleFilter(setActiveEngineTypes, e) })),
  ];

  const handleBackFromProduct = () => {
    setSelectedProduct(null);
    setPreventAutoRedirect(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const singleProductAuto = filteredProducts.length === 1 && filteredProducts[0].availability !== 'out_of_stock';
  const isSingleProduct = selectedProduct !== null || (!preventAutoRedirect && singleProductAuto);
  const productToShow = selectedProduct || (singleProductAuto && !preventAutoRedirect ? filteredProducts[0] : null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Header & Active Filters (Chips) - Only show if not on product page */}
      {!isSingleProduct && (
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Sklep</h1>
            
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <input 
                  type="text" 
                  placeholder="Szukaj produktów..." 
                  value={searchQuery}
                  onChange={(e) => { setPreventAutoRedirect(true); setSearchQuery(e.target.value); }}
                  className="w-full pl-4 pr-10 py-2 bg-neutral-100 border-transparent focus:bg-white focus:border-black focus:ring-0 rounded-lg text-sm transition-colors"
                />
                {searchQuery && (
                  <button onClick={() => { setPreventAutoRedirect(true); setSearchQuery(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button 
                className="md:hidden flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm font-medium shrink-0"
                onClick={() => setIsMobileFiltersOpen(true)}
              >
                <Filter className="w-4 h-4" />
                Filtry
              </button>
            </div>
          </div>
          
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-neutral-500 mr-2">
                <Filter className="w-4 h-4" />
                Aktywne filtry:
              </div>
              
              {activeChips.map(chip => (
                <div key={chip.id} className="flex items-center gap-1.5 bg-neutral-100 border border-neutral-200 px-3 py-1.5 rounded-full text-sm font-medium hover:bg-neutral-200 transition-colors cursor-pointer" onClick={chip.onRemove}>
                  <span className="capitalize">{chip.label}</span>
                  <X className="w-3.5 h-3.5 text-neutral-500" />
                </div>
              ))}
              
              <button onClick={clearAllFilters} className="text-sm text-neutral-500 hover:text-black underline underline-offset-4 ml-2 transition-colors cursor-pointer">
                Wyczyść wszystko
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-12">
        
        {/* Sidebar Filters (Desktop) */}
        {!isSingleProduct && (
          <div className="hidden md:block w-64 shrink-0 space-y-6">
            
            {/* Oferty specjalne */}
            <div className="pb-6 border-b border-neutral-100">
              <button className="flex items-center justify-between w-full mb-4 cursor-pointer" onClick={() => toggleSection('special')}>
                <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-900">Oferty specjalne</h3>
                <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${expandedSections.special ? 'rotate-180' : ''}`} />
              </button>
              {expandedSections.special && (
                <div className="space-y-2">
                  <label className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); setPreventAutoRedirect(true); setActivePromo(!activePromo); }}>
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activePromo ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                      {activePromo && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <span className="text-sm text-neutral-700 group-hover:text-black transition-colors">Promocje</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); setPreventAutoRedirect(true); setActiveNew(!activeNew); }}>
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activeNew ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                      {activeNew && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <span className="text-sm text-neutral-700 group-hover:text-black transition-colors">Nowości</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); setPreventAutoRedirect(true); setActiveBundle(!activeBundle); }}>
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activeBundle ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                      {activeBundle && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                    <span className="text-sm text-neutral-700 group-hover:text-black transition-colors">Zestawy (Bundles)</span>
                  </label>
                </div>
              )}
            </div>

            {/* Brand Filter */}
            {availableOptions.brands.length > 0 && (
              <div className="pb-6 border-b border-neutral-100">
                <button className="flex items-center justify-between w-full mb-4 cursor-pointer" onClick={() => toggleSection('brand')}>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-900">Marka</h3>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${expandedSections.brand ? 'rotate-180' : ''}`} />
                </button>
                {expandedSections.brand && (
                  <div className="space-y-2">
                    {availableOptions.brands.map(brand => (
                      <label key={brand} className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveBrands, brand); }}>
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activeBrands.includes(brand) ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                          {activeBrands.includes(brand) && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <span className="text-sm text-neutral-700 group-hover:text-black transition-colors">{brand}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Year Filter */}
            {availableOptions.years.length > 0 && (
              <div className="pb-6 border-b border-neutral-100">
                <button className="flex items-center justify-between w-full mb-4 cursor-pointer" onClick={() => toggleSection('year')}>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-900">Rocznik / Model</h3>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${expandedSections.year ? 'rotate-180' : ''}`} />
                </button>
                {expandedSections.year && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {availableOptions.years.map(year => (
                      <label key={year} className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveYears, year); }}>
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activeYears.includes(year) ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                          {activeYears.includes(year) && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <span className="text-sm text-neutral-700 group-hover:text-black transition-colors">{year}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Category Filter */}
            {availableOptions.categories.length > 0 && (
              <div className="pb-6 border-b border-neutral-100">
                <button className="flex items-center justify-between w-full mb-4 cursor-pointer" onClick={() => toggleSection('category')}>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-900">Kategoria</h3>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${expandedSections.category ? 'rotate-180' : ''}`} />
                </button>
                {expandedSections.category && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {availableOptions.categories.map(category => (
                      <label key={category} className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveCategories, category); }}>
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activeCategories.includes(category) ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                          {activeCategories.includes(category) && <Check className="w-3.5 h-3.5 text-white" />}
                        </div>
                        <span className="text-sm text-neutral-700 group-hover:text-black transition-colors capitalize">{category}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Availability Filter */}
            <div className="pb-6 border-b border-neutral-100">
              <button className="flex items-center justify-between w-full mb-4 cursor-pointer" onClick={() => toggleSection('status')}>
                <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-900">Dostępność</h3>
                <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${expandedSections.status ? 'rotate-180' : ''}`} />
              </button>
              {expandedSections.status && (
                <div className="space-y-2">
                  {[
                    { id: 'in_stock', label: 'Dostępne' },
                    { id: 'out_of_stock', label: 'Brak na stanie' },
                    { id: 'preorder', label: 'Preorder' }
                  ].map(status => (
                    <label key={status.id} className="flex items-center gap-3 cursor-pointer group" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveAvailability, status.id); }}>
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${activeAvailability.includes(status.id) ? 'bg-black border-black' : 'border-neutral-300 group-hover:border-black'}`}>
                        {activeAvailability.includes(status.id) && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <span className="text-sm text-neutral-700 group-hover:text-black transition-colors">{status.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1">
          {isSingleProduct && productToShow ? (
            <ProductPage 
              product={productToShow} 
              brand={productToShow.brand}
              filter={productToShow.year}
              category={productToShow.category}
              onBack={handleBackFromProduct}
              onProductSelect={setSelectedProduct}
            />
          ) : (
            // Product Grid
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 pb-4 border-b border-neutral-100 gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold">
                    Wszystkie produkty
                  </h2>
                  <span className="text-sm font-medium text-neutral-500 bg-neutral-100 px-3 py-1 rounded-full">{sortedProducts.length} produktów</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-500">Sortuj:</span>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-sm font-medium bg-transparent border-none focus:ring-0 cursor-pointer text-black"
                  >
                    <option value="recommended">Rekomendowane</option>
                    <option value="price_asc">Cena: od najniższej</option>
                    <option value="price_desc">Cena: od najwyższej</option>
                  </select>
                </div>
              </div>

              {sortedProducts.length === 0 ? (
                <div className="text-center py-24 bg-neutral-50 rounded-2xl border border-neutral-100 border-dashed">
                  <p className="text-neutral-500 mb-4">Brak produktów spełniających wybrane kryteria.</p>
                  <button 
                    onClick={clearAllFilters}
                    className="text-sm font-medium text-black underline underline-offset-4 hover:text-neutral-600 transition-colors cursor-pointer"
                  >
                    Wyczyść filtry
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
                  {sortedProducts.map((product, idx) => {
                    const basePrice = product.price || 299;
                    const promo = getProductDiscount(product.name);
                    const discountedPrice = calculateDiscountedPrice(basePrice, promo);
                    const isPromo = product.isPromo || !!promo;

                    return (
                    <div 
                      key={`${product.name}-${idx}`} 
                      className="group cursor-pointer"
                      onClick={() => {
                        setSelectedProduct(product);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <div className="aspect-[4/5] bg-neutral-50 rounded-xl mb-4 overflow-hidden relative border border-neutral-100">
                        {/* Placeholder image */}
                        <div className="absolute inset-0 flex items-center justify-center text-neutral-300 group-hover:scale-105 transition-transform duration-700 ease-out">
                          <span className="text-xs uppercase tracking-widest opacity-50">Foto</span>
                        </div>
                        {/* Badges */}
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
                        {/* Quick add button overlay */}
                        <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                          <button className="w-full bg-white/90 backdrop-blur-sm text-black text-sm font-medium py-2.5 rounded-lg shadow-sm hover:bg-white transition-colors">
                            Szybki podgląd
                          </button>
                        </div>
                      </div>
                      <h3 className="font-medium text-sm leading-snug group-hover:text-neutral-600 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                      <div className="mt-2 flex items-center gap-2">
                        <p className="text-sm font-semibold">{discountedPrice.toFixed(2)} PLN</p>
                        {isPromo && (
                          <p className="text-xs text-neutral-400 line-through">{basePrice.toFixed(2)} PLN</p>
                        )}
                      </div>
                    </div>
                  )})}
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Mobile Filters Overlay */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileFiltersOpen(false)} />
          <div className="relative w-[85%] max-w-sm bg-white h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="flex items-center justify-between p-4 border-b border-neutral-100">
              <h2 className="text-lg font-bold">Filtry</h2>
              <button onClick={() => setIsMobileFiltersOpen(false)} className="p-2 -mr-2 text-neutral-500 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-8">
              {/* Oferty specjalne */}
              <div>
                <button className="flex items-center justify-between w-full mb-4 cursor-pointer" onClick={() => toggleSection('special')}>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500">Oferty specjalne</h3>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${expandedSections.special ? 'rotate-180' : ''}`} />
                </button>
                {expandedSections.special && (
                  <div className="space-y-4">
                    <label className="flex items-center justify-between cursor-pointer group p-3 bg-neutral-50 rounded-xl" onClick={(e) => { e.preventDefault(); setPreventAutoRedirect(true); setActivePromo(!activePromo); }}>
                      <span className="text-sm font-medium">Promocje</span>
                      <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activePromo ? 'bg-black border-black' : 'border-neutral-300 bg-white'}`}>
                        {activePromo && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer group p-3 bg-neutral-50 rounded-xl" onClick={(e) => { e.preventDefault(); setPreventAutoRedirect(true); setActiveNew(!activeNew); }}>
                      <span className="text-sm font-medium">Nowości</span>
                      <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activeNew ? 'bg-black border-black' : 'border-neutral-300 bg-white'}`}>
                        {activeNew && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer group p-3 bg-neutral-50 rounded-xl" onClick={(e) => { e.preventDefault(); setPreventAutoRedirect(true); setActiveBundle(!activeBundle); }}>
                      <span className="text-sm font-medium">Zestawy (Bundles)</span>
                      <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activeBundle ? 'bg-black border-black' : 'border-neutral-300 bg-white'}`}>
                        {activeBundle && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </label>
                  </div>
                )}
              </div>

              {/* Brand Filter */}
              {availableOptions.brands.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-4">Marka</h3>
                  <div className="space-y-2">
                    {availableOptions.brands.map(brand => (
                      <label key={brand} className="flex items-center gap-3 cursor-pointer group py-2" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveBrands, brand); }}>
                        <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activeBrands.includes(brand) ? 'bg-black border-black' : 'border-neutral-300'}`}>
                          {activeBrands.includes(brand) && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <span className="text-base text-neutral-700">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Year Filter */}
              {availableOptions.years.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-4">Rocznik / Model</h3>
                  <div className="space-y-2">
                    {availableOptions.years.map(year => (
                      <label key={year} className="flex items-center gap-3 cursor-pointer group py-2" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveYears, year); }}>
                        <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activeYears.includes(year) ? 'bg-black border-black' : 'border-neutral-300'}`}>
                          {activeYears.includes(year) && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <span className="text-base text-neutral-700">{year}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Category Filter */}
              {availableOptions.categories.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-4">Kategoria</h3>
                  <div className="space-y-2">
                    {availableOptions.categories.map(category => (
                      <label key={category} className="flex items-center gap-3 cursor-pointer group py-2" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveCategories, category); }}>
                        <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activeCategories.includes(category) ? 'bg-black border-black' : 'border-neutral-300'}`}>
                          {activeCategories.includes(category) && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <span className="text-base text-neutral-700 capitalize">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {/* Availability Filter */}
              <div className="pb-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-4">Dostępność</h3>
                <div className="space-y-2">
                  {[
                    { id: 'in_stock', label: 'Dostępne' },
                    { id: 'out_of_stock', label: 'Brak na stanie' },
                    { id: 'preorder', label: 'Preorder' }
                  ].map(status => (
                    <label key={status.id} className="flex items-center gap-3 cursor-pointer group py-2" onClick={(e) => { e.preventDefault(); toggleFilter(setActiveAvailability, status.id); }}>
                      <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${activeAvailability.includes(status.id) ? 'bg-black border-black' : 'border-neutral-300'}`}>
                        {activeAvailability.includes(status.id) && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <span className="text-base text-neutral-700">{status.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-neutral-100 bg-white grid grid-cols-2 gap-3">
              <button 
                onClick={clearAllFilters}
                className="py-3.5 text-sm font-medium text-neutral-600 bg-neutral-100 rounded-xl hover:bg-neutral-200 transition-colors"
              >
                Wyczyść
              </button>
              <button 
                onClick={() => setIsMobileFiltersOpen(false)}
                className="py-3.5 text-sm font-medium text-white bg-black rounded-xl hover:bg-neutral-800 transition-colors"
              >
                Pokaż {sortedProducts.length}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
