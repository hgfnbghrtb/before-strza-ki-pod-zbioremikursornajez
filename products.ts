import { TAXONOMY, TaxonomyProduct } from '../taxonomy';

export interface FlatProduct extends TaxonomyProduct {
  brand: string;
  year: string | null;
  category: string | null;
}

export function getAllProducts(): FlatProduct[] {
  const list: FlatProduct[] = [];
  Object.values(TAXONOMY).forEach(brand => {
    brand.filters?.forEach(f => {
      f.categories?.forEach(c => {
        if (c.products) {
          c.products.forEach(p => list.push({ ...p, brand: brand.name, year: f.name, category: c.name }));
        }
      });
      if (f.products) {
        f.products.forEach(p => list.push({ ...p, brand: brand.name, year: f.name, category: null }));
      }
    });
    brand.categories?.forEach(c => {
      if (c.products) {
        c.products.forEach(p => list.push({ ...p, brand: brand.name, year: null, category: c.name }));
      }
    });
    if (brand.products) {
      brand.products.forEach(p => list.push({ ...p, brand: brand.name, year: null, category: null }));
    }
  });
  
  // Remove duplicates based on name, but keep the first one's metadata
  const uniqueMap = new Map<string, FlatProduct>();
  list.forEach(p => {
    if (!uniqueMap.has(p.name)) {
      uniqueMap.set(p.name, p);
    }
  });
  
  return Array.from(uniqueMap.values());
}
