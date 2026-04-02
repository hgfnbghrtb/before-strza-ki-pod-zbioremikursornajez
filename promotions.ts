export type DiscountType = 'percentage' | 'amount' | 'fixed_price';

export interface BasePromotion {
  id: string;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: 'active' | 'inactive' | 'scheduled';
  priority: number;
  combinable: boolean;
  exclusions?: string[];
}

export interface ProductPromotion extends BasePromotion {
  type: 'product';
  discountType: DiscountType;
  discountValue: number;
  productNames?: string[]; // if empty, applies to all
  categories?: string[];
}

export interface CartPromotion extends BasePromotion {
  type: 'cart';
  conditionType: 'min_quantity' | 'min_amount' | 'specific_products' | 'specific_categories';
  conditionValue: number | string[];
  discountType: DiscountType | 'second_cheaper' | 'x_for_y';
  discountValue: number;
  targetValue?: number;
  messageTemplate?: string;
}

export interface BundlePromotion extends BasePromotion {
  type: 'bundle';
  productNames: string[];
  priceType: 'manual' | 'percentage_discount';
  priceValue: number;
}

export interface CouponPromotion extends BasePromotion {
  type: 'coupon';
  code: string;
  scope: 'cart' | 'products' | 'categories';
  scopeValues?: string[];
  discountType: DiscountType | 'free_shipping';
  discountValue: number;
  usageLimit?: number;
  usageCount?: number;
}

export type Promotion = ProductPromotion | CartPromotion | BundlePromotion | CouponPromotion;

export const MOCK_PROMOTIONS: Promotion[] = [
  {
    id: 'promo-1',
    name: 'Wiosenna wyprzedaż',
    type: 'product',
    status: 'active',
    priority: 10,
    combinable: true,
    discountType: 'percentage',
    discountValue: 15,
    productNames: ['Osłona silnika KTM EXC 300', 'Osłona tarczy hamulcowej przód KTM'],
  },
  {
    id: 'cart-1',
    name: 'Kup 2 osłony, druga 50% taniej',
    type: 'cart',
    status: 'active',
    priority: 20,
    combinable: false,
    conditionType: 'min_quantity',
    conditionValue: 2,
    discountType: 'second_cheaper',
    discountValue: 50,
    messageTemplate: 'Dodaj jeszcze {missing} produkt, aby uzyskać 50% rabatu na drugi, tańszy produkt!',
  },
  {
    id: 'coupon-1',
    name: 'Kod powitalny',
    type: 'coupon',
    code: 'START10',
    scope: 'cart',
    status: 'active',
    priority: 100,
    combinable: false,
    discountType: 'percentage',
    discountValue: 10,
  }
];

export function getProductDiscount(productName: string): ProductPromotion | null {
  const activeProductPromos = MOCK_PROMOTIONS.filter(
    p => p.type === 'product' && p.status === 'active'
  ) as ProductPromotion[];

  activeProductPromos.sort((a, b) => b.priority - a.priority);

  for (const promo of activeProductPromos) {
    if (!promo.productNames || promo.productNames.includes(productName)) {
      return promo;
    }
  }
  return null;
}

export function calculateDiscountedPrice(basePrice: number, promo: ProductPromotion | null): number {
  if (!promo) return basePrice;
  if (promo.discountType === 'percentage') {
    return basePrice * (1 - promo.discountValue / 100);
  }
  if (promo.discountType === 'amount') {
    return Math.max(0, basePrice - promo.discountValue);
  }
  if (promo.discountType === 'fixed_price') {
    return promo.discountValue;
  }
  return basePrice;
}
