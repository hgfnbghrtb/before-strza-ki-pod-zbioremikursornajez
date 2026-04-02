import React, { useMemo } from 'react';
import ProductCarousel from './ProductCarousel';
import BundleSection from './BundleSection';
import { getAllProducts } from '../lib/products';
import { getProductDiscount } from '../lib/promotions';

export default function HomeSections() {
  const allProducts = useMemo(() => getAllProducts(), []);

  const newArrivals = useMemo(() => {
    return allProducts.filter(p => p.isNew);
  }, [allProducts]);

  const promotions = useMemo(() => {
    return allProducts.filter(p => p.isPromo || !!getProductDiscount(p.name));
  }, [allProducts]);

  const bundles = useMemo(() => {
    return allProducts.filter(p => p.isBundle);
  }, [allProducts]);

  return (
    <div className="bg-white pb-24">
      <ProductCarousel 
        title="New Arrivals" 
        description="Najnowsze osłony i akcesoria w naszej ofercie."
        products={newArrivals} 
        onTitleClick={() => {
          window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
          setTimeout(() => window.dispatchEvent(new CustomEvent('open-new')), 50);
        }}
      />
      <ProductCarousel 
        title="Promocje" 
        description="Wybrane produkty w obniżonych cenach."
        products={promotions} 
        onTitleClick={() => {
          window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
          setTimeout(() => window.dispatchEvent(new CustomEvent('open-promotions')), 50);
        }}
      />
      <BundleSection 
        title="Zestawy" 
        description="Kompletne rozwiązania w najlepszych cenach."
        bundles={bundles} 
        onTitleClick={() => {
          window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
          setTimeout(() => window.dispatchEvent(new CustomEvent('open-bundles')), 50);
        }}
      />
    </div>
  );
}
