import React, { useState, useRef, useEffect } from 'react';
import { Search, Globe, User, ShoppingCart, ChevronRight, ArrowLeft, CheckCircle2, Minus, Plus, X } from 'lucide-react';
import { TAXONOMY } from '../taxonomy';
import { useCart } from '../CartContext';
import { useAuth, MOCK_USERS, UserRole } from '../AuthContext';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';

const BRANDS = [
  { name: 'KTM', color: '#FF6600' },
  { name: 'Husqvarna', color: '#002B5E' },
  { name: 'Beta', color: '#E31B23' },
  { name: 'Gas Gas', color: '#CC0000' },
  { name: 'Sherco', color: '#0000FF' },
  { name: 'Rieju', color: '#009933' },
  { name: 'Yamaha', color: '#0033CC' },
  { name: 'BMW', color: '#0066B2' },
  { name: 'Husaberg', color: '#003399' },
  { name: 'Honda', color: '#FF0000' },
  { name: 'Kawasaki', color: '#66FF00' },
];

const CATEGORIES = ['Wszystkie', 'brake disc guards', 'diffuser guards', 'fan sets', 'radiator guards', 'skid plates', 'other'];

type NavLevel = 'root' | 'brand' | 'filter' | 'category';

interface NavState {
  level: NavLevel;
  brand?: string;
  filter?: string;
  category?: string;
}

export default function Header() {
  const { user, setUser } = useAuth();
  const [activePanel, setActivePanelState] = useState<string | null>(null);
  const activePanelRef = useRef<string | null>(null);

  const setActivePanel = (panel: string | null) => {
    activePanelRef.current = panel;
    setActivePanelState(panel);
  };
  const [navState, setNavState] = useState<NavState>({ level: 'root' });
  const { 
    items, 
    totalItems, 
    totalPrice, 
    updateQuantity, 
    removeItem,
    baseTotalPrice,
    totalDiscount,
    finalPrice,
    cartMessages,
    appliedCoupon,
    applyCoupon,
    removeCoupon
  } = useCart();
  const [couponCode, setCouponCode] = useState('');
  
  // Animation states
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDir, setSlideDir] = useState<'left' | 'right' | 'none'>('none');
  
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);
  const leaveTimeout = useRef<NodeJS.Timeout | null>(null);
  const iconHoverTimeout = useRef<NodeJS.Timeout | null>(null);

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (newState: NavState, direction: 'forward' | 'backward' | 'fade' = 'forward') => {
    if (direction === 'fade') {
      setIsAnimating(true);
      setSlideDir('none');
      setTimeout(() => {
        setNavState(newState);
        setIsAnimating(false);
      }, 150);
      return;
    }

    setIsAnimating(true);
    setSlideDir(direction === 'forward' ? 'left' : 'right');
    
    setTimeout(() => {
      setNavState(newState);
      setSlideDir(direction === 'forward' ? 'right' : 'left');
      
      setTimeout(() => {
        setIsAnimating(false);
        setSlideDir('none');
      }, 30);
    }, 150);
  };

  const handleHoverEnter = (brandName?: string) => {
    if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
    
    const targetState: NavState = brandName ? { level: 'brand', brand: brandName } : { level: 'root' };

    if (activePanel !== 'hover') {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      hoverTimeout.current = setTimeout(() => {
        setActivePanel('hover');
        setNavState(targetState);
        setIsAnimating(false);
        setSlideDir('none');
      }, 150);
    } else {
      if (navState.level === targetState.level && navState.brand === targetState.brand) return;
      
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      hoverTimeout.current = setTimeout(() => {
        navigateTo(targetState, 'fade');
      }, 150);
    }
  };

  const handleHoverLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    if (activePanel === 'hover') {
      leaveTimeout.current = setTimeout(() => {
        closePanel();
      }, 250);
    }
  };

  const handleClickElementEnter = (elementName: string) => {
    if (iconHoverTimeout.current) clearTimeout(iconHoverTimeout.current);
    
    iconHoverTimeout.current = setTimeout(() => {
      const currentPanel = activePanelRef.current;
      if (currentPanel === 'hover') {
        if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
        if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
        closePanel();
      } else if (currentPanel && currentPanel !== elementName && ['search', 'lang', 'account', 'cart'].includes(currentPanel)) {
        setActivePanel(null);
      }
    }, 150);
  };

  const handleClickElementLeave = (elementName: string) => {
    if (iconHoverTimeout.current) clearTimeout(iconHoverTimeout.current);
  };

  const handleLogoEnter = () => {
    if (activePanel === 'hover') {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
      if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
      closePanel();
    } else if (activePanel && ['search', 'lang', 'account', 'cart'].includes(activePanel)) {
      setActivePanel(null);
    }
  }

  const handleIconClick = (panel: string) => {
    if (activePanel === panel) {
      setActivePanel(null);
    } else {
      setActivePanel(panel);
    }
  };

  const closePanel = () => {
    setActivePanel(null);
    setTimeout(() => {
      setNavState({ level: 'root' });
      setIsAnimating(false);
      setSlideDir('none');
    }, 300);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getTransform = () => {
    if (!isAnimating) return 'translate-x-0 opacity-100';
    if (slideDir === 'left') return '-translate-x-8 opacity-0';
    if (slideDir === 'right') return 'translate-x-8 opacity-0';
    return 'translate-y-2 opacity-0'; // fade
  };

  const renderNavContent = () => {
    const commonClasses = `transition-all duration-200 ease-in-out ${getTransform()}`;

    switch (navState.level) {
      case 'root':
        return (
          <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-6 self-start px-6">Sklep</h3>
            <ul className="w-full flex flex-col">
              <li>
                <button 
                  onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: {} })), 50); closePanel(); }} 
                  className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                >
                  Wszystkie produkty
                  <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                </button>
              </li>
              {CATEGORIES.filter(c => c !== 'Wszystkie').map(category => (
                <li key={category}>
                  <button 
                    onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { category } })), 50); closePanel(); }}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {category}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'brand': {
        const brandData = TAXONOMY[navState.brand!];
        if (!brandData) return null;

        // If brand has filters (e.g. KTM, Husqvarna)
        if (brandData.filters && brandData.filters.length > 0) {
          return (
            <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
              <div className="w-full px-6 mb-6 flex flex-col items-start gap-4">
                <button 
                  onClick={() => navigateTo({ level: 'root' }, 'backward')}
                  className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors group"
                >
                  <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Sklep
                </button>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {navState.brand}
                </h3>
              </div>
              <ul className="w-full flex flex-col">
                <li>
                  <button 
                    onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand } })), 50); closePanel(); }}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    Wszystkie produkty {navState.brand}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
                {brandData.filters.map(filter => (
                  <li key={filter.name}>
                    <button 
                      onClick={() => navigateTo({ ...navState, level: 'filter', filter: filter.name }, 'forward')}
                      className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                    >
                      {filter.name}
                      <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        // If brand has categories directly (e.g. Honda, Kawasaki)
        if (brandData.categories && brandData.categories.length > 0) {
          return (
            <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
              <div className="w-full px-6 mb-6 flex flex-col items-start gap-4">
                <button 
                  onClick={() => navigateTo({ level: 'root' }, 'backward')}
                  className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors group"
                >
                  <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Sklep
                </button>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {navState.brand}
                </h3>
              </div>
              <ul className="w-full flex flex-col">
                <li>
                  <button 
                    onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand } })), 50); closePanel(); }}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    Wszystkie produkty {navState.brand}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
                {brandData.categories.map(category => (
                  <li key={category.name}>
                    <button 
                      onClick={() => navigateTo({ ...navState, level: 'category', category: category.name }, 'forward')}
                      className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                    >
                      {category.name}
                      <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        // If brand has products directly (e.g. BMW)
        if (brandData.products && brandData.products.length > 0) {
          return (
            <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
              <div className="w-full px-6 mb-6 flex flex-col items-start gap-4">
                <button 
                  onClick={() => navigateTo({ level: 'root' }, 'backward')}
                  className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors group"
                >
                  <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> Sklep
                </button>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  {navState.brand}
                </h3>
              </div>
              <ul className="w-full flex flex-col">
                <li>
                  <button 
                    onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand } })), 50); closePanel(); }}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    Wszystkie produkty {navState.brand}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
                {brandData.products.map(product => (
                  <li key={product.name}>
                    <button 
                      onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand, searchQuery: product.name } })), 50); closePanel(); }}
                      className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                    >
                      {product.name}
                      <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        return null;
      }

      case 'filter': {
        const brandData = TAXONOMY[navState.brand!];
        const filterData = brandData?.filters?.find(f => f.name === navState.filter);
        if (!filterData) return null;

        return (
          <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
            <div className="w-full px-6 mb-6 flex flex-col items-start gap-4">
              <button 
                onClick={() => navigateTo({ level: 'brand', brand: navState.brand }, 'backward')}
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors group"
              >
                <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> {navState.brand}
              </button>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                {navState.brand} {navState.filter}
              </h3>
            </div>
            <ul className="w-full flex flex-col">
              <li>
                <button 
                  onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand, year: navState.filter } })), 50); closePanel(); }}
                  className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                >
                  Wszystkie produkty {navState.filter}
                  <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                </button>
              </li>
              {filterData.categories?.map(category => (
                <li key={category.name}>
                  <button 
                    onClick={() => navigateTo({ ...navState, level: 'category', category: category.name }, 'forward')}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {category.name}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
              {filterData.products?.map(product => (
                <li key={product.name}>
                  <button 
                    onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand, searchQuery: product.name } })), 50); closePanel(); }}
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {product.name}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      }

      case 'category': {
        const brandData = TAXONOMY[navState.brand!];
        let products: { name: string }[] = [];
        let backState: NavState = { level: 'root' };
        let backLabel = 'Sklep';

        if (navState.filter) {
          const filterData = brandData?.filters?.find(f => f.name === navState.filter);
          const catData = filterData?.categories?.find(c => c.name === navState.category);
          if (catData) products = catData.products;
          backState = { level: 'filter', brand: navState.brand, filter: navState.filter };
          backLabel = `${navState.brand} ${navState.filter}`;
        } else {
          const catData = brandData?.categories?.find(c => c.name === navState.category);
          if (catData) products = catData.products;
          backState = { level: 'brand', brand: navState.brand };
          backLabel = navState.brand || 'Sklep';
        }

        return (
          <div className={`flex flex-col items-center max-w-2xl mx-auto w-full ${commonClasses}`}>
            <div className="w-full px-6 mb-6 flex flex-col items-start gap-4">
              <button 
                onClick={() => navigateTo(backState, 'backward')}
                className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors group"
              >
                <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" /> {backLabel}
              </button>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                {navState.category}
              </h3>
            </div>
            <ul className="w-full flex flex-col">
              <li>
                <button 
                  onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand, year: navState.filter, category: navState.category } })), 50); closePanel(); }}
                  className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                >
                  Wszystkie produkty {navState.category}
                  <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                </button>
              </li>
              {products.map(product => (
                <li key={product.name}>
                  <button 
                    onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: navState.brand, year: navState.filter, category: navState.category, searchQuery: product.name } })), 50); closePanel(); }} 
                    className="w-full flex items-center justify-between px-6 py-4 text-xl font-medium text-gray-900 hover:bg-gray-50 rounded-sm transition-colors group"
                  >
                    {product.name}
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-900 transition-colors" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      }

      default:
        return null;
    }
  };

  const renderClickPanelContent = (panel: string) => {
    switch (panel) {
      case 'search':
        return (
          <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Czego szukasz?"
                className="w-full px-4 py-4 pl-12 bg-white border border-gray-300 rounded-sm text-lg transition-colors duration-150 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 cursor-text"
                autoFocus={activePanel === 'search'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const query = e.currentTarget.value;
                    window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
                    setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { searchQuery: query } })), 50);
                    closePanel();
                  }
                }}
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            </div>
            <div className="flex flex-col gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">Popularne wyszukiwania</span>
              <div className="flex gap-4">
                <button onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { searchQuery: 'KTM EXC 300' } })), 50); closePanel(); }} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-150 cursor-pointer">KTM EXC 300</button>
                <button onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { searchQuery: 'Osłona silnika' } })), 50); closePanel(); }} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-150 cursor-pointer">Osłona silnika</button>
                <button onClick={() => { window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' })); setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { searchQuery: 'Nowości 2024' } })), 50); closePanel(); }} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-150 cursor-pointer">Nowości 2024</button>
              </div>
            </div>
          </div>
        );
      case 'lang':
        return (
          <div className="w-full max-w-md mx-auto flex flex-col gap-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">Wybierz język / Region</h3>
            <div className="grid grid-cols-2 gap-4">
              <button className="flex items-center justify-between px-4 py-3 border border-gray-900 bg-gray-50 rounded-sm text-sm font-medium text-gray-900">
                Polski (PL)
                <CheckCircle2 size={16} className="text-gray-900" />
              </button>
              <button className="flex items-center justify-between px-4 py-3 border border-gray-200 hover:border-gray-300 rounded-sm text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                English (EN)
              </button>
              <button className="flex items-center justify-between px-4 py-3 border border-gray-200 hover:border-gray-300 rounded-sm text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                Deutsch (DE)
              </button>
              <button className="flex items-center justify-between px-4 py-3 border border-gray-200 hover:border-gray-300 rounded-sm text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                Čeština (CS)
              </button>
            </div>
          </div>
        );
      case 'account':
        return (
          <div className="w-full max-w-md mx-auto flex flex-col gap-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">Twoje konto</h3>
            
            {user ? (
              <div className="space-y-6">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center font-bold">
                      {user.firstName[0]}{user.lastName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{user.firstName} {user.lastName}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><span className="font-medium text-gray-900">Rola:</span> {user.role === 'standard' ? 'Klient detaliczny' : user.role === 'b2b_pl' ? 'Firma (PL)' : 'Firma (UE)'}</p>
                    {user.companyData && (
                      <p><span className="font-medium text-gray-900">Firma:</span> {user.companyData.companyName} (NIP: {user.companyData.nip})</p>
                    )}
                  </div>
                </div>
                
                <button 
                  onClick={() => setUser(null)}
                  className="w-full bg-white border border-gray-300 text-gray-900 px-8 py-3 rounded-sm text-sm font-medium hover:bg-gray-50 transition-all duration-150 cursor-pointer"
                >
                  Wyloguj się
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
                  <h4 className="text-sm font-bold text-blue-900 mb-2">Tryb testowy B2B</h4>
                  <p className="text-xs text-blue-700 mb-4">Wybierz konto, aby przetestować różne scenariusze zamówień (w tym VAT 0% dla UE).</p>
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => setUser(MOCK_USERS.standard)}
                      className="text-left px-4 py-2 bg-white rounded border border-blue-200 text-sm font-medium hover:bg-blue-50 transition-colors"
                    >
                      Zaloguj jako: Jan Kowalski (Standard)
                    </button>
                    <button 
                      onClick={() => setUser(MOCK_USERS.b2b_pl)}
                      className="text-left px-4 py-2 bg-white rounded border border-blue-200 text-sm font-medium hover:bg-blue-50 transition-colors"
                    >
                      Zaloguj jako: Firma PL (B2B Polska)
                    </button>
                    <button 
                      onClick={() => setUser(MOCK_USERS.b2b_eu)}
                      className="text-left px-4 py-2 bg-white rounded border border-blue-200 text-sm font-medium hover:bg-blue-50 transition-colors"
                    >
                      Zaloguj jako: Firma UE (B2B Niemcy - VAT 0%)
                    </button>
                  </div>
                </div>

                <div className="space-y-4 opacity-50 pointer-events-none">
                  <div className="space-y-2">
                    <label className="block text-xs font-medium uppercase tracking-widest text-gray-500">Adres e-mail</label>
                    <input 
                      type="email" 
                      placeholder="jan@kowalski.pl"
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-sm text-sm transition-colors duration-150 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 cursor-text"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium uppercase tracking-widest text-gray-500">Hasło</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-sm text-sm transition-colors duration-150 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 cursor-text"
                    />
                  </div>
                  <button className="w-full bg-gray-900 text-white px-8 py-3 rounded-sm text-sm font-medium hover:bg-gray-800 hover:scale-[1.02] hover:shadow-md transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2">
                    Zaloguj się
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      case 'cart':
        return (
          <div className="w-full max-w-md mx-auto flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400">Twój koszyk</h3>
              <span className="text-sm font-medium text-gray-900">{totalItems} produktów</span>
            </div>
            
            {items.length === 0 ? (
              <div className="py-8 flex flex-col items-center justify-center text-center gap-4">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                  <ShoppingCart size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Twój koszyk jest pusty</p>
                  <p className="text-sm text-gray-500 mt-1">Dodaj produkty, aby przejść do kasy.</p>
                </div>
              </div>
            ) : (
              <>
                {cartMessages.length > 0 && (
                  <div className="flex flex-col gap-2 mb-2">
                    {cartMessages.map((msg, idx) => (
                      <div key={idx} className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-2 rounded-md">
                        {msg}
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {items.map((item) => {
                    const basePrice = item.product.price || 299;
                    const promo = getProductDiscount(item.product.name);
                    const discountedPrice = calculateDiscountedPrice(basePrice, promo);
                    const isPromo = item.product.isPromo || !!promo;

                    return (
                    <div key={item.product.name} className="flex gap-4 py-4 border-b border-gray-100 last:border-0">
                      <div className="w-20 h-24 bg-gray-50 rounded-sm flex-shrink-0 flex items-center justify-center">
                        <span className="text-[10px] text-gray-400 uppercase tracking-widest">Foto</span>
                      </div>
                      <div className="flex flex-col flex-1 justify-between py-1">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-sm font-medium text-gray-900 line-clamp-2">{item.product.name}</h4>
                          <button onClick={() => removeItem(item.product.name)} className="text-gray-400 hover:text-gray-900 transition-colors">
                            <X size={16} />
                          </button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-gray-200 rounded-sm">
                            <button onClick={() => updateQuantity(item.product.name, item.quantity - 1)} className="px-2 py-1 text-gray-500 hover:text-gray-900 transition-colors">
                              <Minus size={14} />
                            </button>
                            <span className="text-xs font-medium w-6 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product.name, item.quantity + 1)} className="px-2 py-1 text-gray-500 hover:text-gray-900 transition-colors">
                              <Plus size={14} />
                            </button>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-sm font-bold">{discountedPrice.toFixed(2)} PLN</span>
                            {isPromo && (
                              <span className="text-xs text-neutral-400 line-through">{basePrice.toFixed(2)} PLN</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )})}
                </div>
              </>
            )}
            
            {items.length > 0 && (
              <div className="pt-4 border-t border-gray-100 flex flex-col gap-3 mb-2">
                {/* Coupon Input */}
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Kod rabatowy" 
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 border border-gray-200 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                    disabled={!!appliedCoupon}
                  />
                  {appliedCoupon ? (
                    <button 
                      onClick={() => { removeCoupon(); setCouponCode(''); }}
                      className="bg-red-50 text-red-600 px-4 py-2 rounded-sm text-sm font-medium hover:bg-red-100 transition-colors"
                    >
                      Usuń
                    </button>
                  ) : (
                    <button 
                      onClick={() => applyCoupon(couponCode)}
                      className="bg-gray-100 text-gray-900 px-4 py-2 rounded-sm text-sm font-medium hover:bg-gray-200 transition-colors"
                    >
                      Zastosuj
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 mt-2">
                  <span>Wartość produktów</span>
                  <span>{baseTotalPrice.toFixed(2)} PLN</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex items-center justify-between text-sm text-red-600 font-medium">
                    <span>Rabat</span>
                    <span>-{totalDiscount.toFixed(2)} PLN</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <span className="text-sm font-medium text-gray-900">Do zapłaty</span>
                  <span className="text-lg font-bold">{finalPrice.toFixed(2)} PLN</span>
                </div>
              </div>
            )}
            
            <button 
              onClick={() => {
                if (items.length > 0) {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: 'checkout' }));
                } else {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
                }
                closePanel();
              }}
              className="w-full bg-gray-900 text-white px-8 py-3 rounded-sm text-sm font-medium hover:bg-gray-800 hover:scale-[1.02] hover:shadow-md transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
            >
              {items.length > 0 ? 'Przejdź do kasy' : 'Wróć do sklepu'}
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <header 
        className="fixed top-0 left-0 w-full z-50 transition-colors duration-300 bg-white"
        onMouseLeave={handleHoverLeave}
        onMouseEnter={() => {
          if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
          if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
        }}
      >
        <div className="w-full px-6 h-14 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            className="flex-shrink-0 cursor-pointer w-40 flex items-center h-full"
            onMouseEnter={handleLogoEnter}
            onClick={() => {
              window.dispatchEvent(new CustomEvent('navigate', { detail: 'home' }));
              closePanel();
            }}
          >
            <span className="text-[15px] font-medium tracking-[0.3em] text-gray-900">ARTAFON</span>
          </div>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center justify-center gap-1 flex-1 h-full">
            <div 
              className="flex items-center gap-1 h-full"
            >
              <span 
                className="text-sm font-medium text-gray-900 cursor-pointer hover:bg-black/5 px-3 py-1.5 rounded transition-colors flex items-center"
                onMouseEnter={() => handleHoverEnter()}
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
                  setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: {} })), 50);
                  closePanel();
                }}
              >
                Sklep
              </span>
              
              {BRANDS.map((brand) => (
                <div 
                  key={brand.name} 
                  className="flex items-center cursor-pointer group h-full"
                  onMouseEnter={() => handleHoverEnter(brand.name)}
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
                    setTimeout(() => window.dispatchEvent(new CustomEvent('set-shop-filters', { detail: { brand: brand.name } })), 50);
                    closePanel();
                  }}
                >
                  <span className="text-sm font-medium text-gray-900 group-hover:bg-black/5 px-3 py-1.5 rounded transition-colors flex items-center">
                    {brand.name}
                  </span>
                </div>
              ))}
              <button 
                className="p-2 text-gray-900 hover:bg-black/5 rounded transition-colors cursor-pointer flex items-center"
                onMouseEnter={() => handleClickElementEnter('search')}
                onMouseLeave={() => handleClickElementLeave('search')}
                onClick={() => handleIconClick('search')}
              >
                <Search size={20} strokeWidth={1.5} />
              </button>
            </div>
          </nav>

          {/* Right Nav */}
          <div className="flex items-center justify-end gap-1 flex-shrink-0 w-40 h-full">
            <button 
              className="p-2 text-gray-900 hover:bg-black/5 rounded transition-colors cursor-pointer flex items-center"
              onMouseEnter={() => handleClickElementEnter('lang')}
              onMouseLeave={() => handleClickElementLeave('lang')}
              onClick={() => handleIconClick('lang')}
            >
              <Globe size={20} strokeWidth={1.5} />
            </button>
            <button 
              className="p-2 text-gray-900 hover:bg-black/5 rounded transition-colors cursor-pointer flex items-center"
              onMouseEnter={() => handleClickElementEnter('account')}
              onMouseLeave={() => handleClickElementLeave('account')}
              onClick={() => handleIconClick('account')}
            >
              <User size={20} strokeWidth={1.5} />
            </button>
            <button 
              className="p-2 text-gray-900 hover:bg-black/5 rounded transition-colors cursor-pointer flex items-center relative"
              onMouseEnter={() => handleClickElementEnter('cart')}
              onMouseLeave={() => handleClickElementLeave('cart')}
              onClick={() => handleIconClick('cart')}
            >
              <ShoppingCart size={20} strokeWidth={1.5} />
              {totalItems > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                  {totalItems}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mega Panel (Hover / Drill-down) */}
        <div 
          className={`absolute top-full left-0 w-full bg-white border-b border-gray-100 overflow-hidden transition-all duration-300 ease-in-out origin-top ${
            activePanel === 'hover' ? 'opacity-100 max-h-[700px]' : 'opacity-0 max-h-0 pointer-events-none'
          }`}
        >
          <div className="w-full px-6 py-12 min-h-[400px] flex justify-center">
            {renderNavContent()}
          </div>
        </div>

        {/* Click Panels (Search, Lang, Account, Cart) */}
        {['search', 'lang', 'account', 'cart'].map((panel) => (
          <div 
            key={panel}
            className={`absolute top-full left-0 w-full bg-white border-b border-gray-100 overflow-hidden transition-all duration-300 ease-in-out origin-top ${
              activePanel === panel ? 'opacity-100 max-h-[500px]' : 'opacity-0 max-h-0 pointer-events-none'
            }`}
          >
            <div className="w-full px-6 py-12 flex justify-center items-start">
              {renderClickPanelContent(panel)}
            </div>
          </div>
        ))}
      </header>

      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/5 backdrop-blur-[2px] z-40 transition-all duration-300 ${
          activePanel ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closePanel}
      />
    </>
  );
}
