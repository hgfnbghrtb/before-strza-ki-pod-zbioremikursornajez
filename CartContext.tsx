import React, { createContext, useContext, useState, ReactNode } from 'react';
import { TaxonomyProduct } from './taxonomy';
import { getProductDiscount, calculateDiscountedPrice, MOCK_PROMOTIONS, CouponPromotion, CartPromotion } from './lib/promotions';

export interface CartItem {
  product: TaxonomyProduct;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: TaxonomyProduct, quantity: number) => void;
  removeItem: (productName: string) => void;
  updateQuantity: (productName: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  baseTotalPrice: number;
  totalDiscount: number;
  finalPrice: number;
  cartMessages: string[];
  appliedCoupon: CouponPromotion | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponPromotion | null>(null);

  const addItem = (product: TaxonomyProduct, quantity: number) => {
    setItems(prev => {
      const existing = prev.find(item => item.product.name === product.name);
      if (existing) {
        return prev.map(item => 
          item.product.name === product.name 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeItem = (productName: string) => {
    setItems(prev => prev.filter(item => item.product.name !== productName));
  };

  const updateQuantity = (productName: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productName);
      return;
    }
    setItems(prev => prev.map(item => 
      item.product.name === productName 
        ? { ...item, quantity }
        : item
    ));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string) => {
    const coupon = MOCK_PROMOTIONS.find(p => p.type === 'coupon' && p.status === 'active' && p.code === code) as CouponPromotion;
    if (coupon) {
      setAppliedCoupon(coupon);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  
  // Calculate prices and discounts
  let baseTotalPrice = 0;
  let totalDiscount = 0;
  let finalPrice = 0;
  const cartMessages: string[] = [];

  // 1. Product level discounts
  const itemsWithPrices = items.map(item => {
    const basePrice = item.product.price || 299;
    const promo = getProductDiscount(item.product.name);
    const discountedPrice = calculateDiscountedPrice(basePrice, promo);
    const itemTotal = discountedPrice * item.quantity;
    const itemBaseTotal = basePrice * item.quantity;
    
    baseTotalPrice += itemBaseTotal;
    totalDiscount += (itemBaseTotal - itemTotal);
    
    return { ...item, basePrice, discountedPrice, itemTotal };
  });

  finalPrice = baseTotalPrice - totalDiscount;

  // 2. Cart level discounts
  const cartPromos = MOCK_PROMOTIONS.filter(p => p.type === 'cart' && p.status === 'active') as CartPromotion[];
  cartPromos.sort((a, b) => b.priority - a.priority);

  for (const promo of cartPromos) {
    if (promo.conditionType === 'min_quantity') {
      const minQty = promo.conditionValue as number;
      if (totalItems >= minQty) {
        if (promo.discountType === 'second_cheaper') {
          const allUnits = itemsWithPrices.flatMap(item => Array(item.quantity).fill(item.discountedPrice));
          allUnits.sort((a, b) => a - b);
          
          const pairs = Math.floor(allUnits.length / 2);
          let cartPromoDiscount = 0;
          for (let i = 0; i < pairs; i++) {
            cartPromoDiscount += allUnits[i] * (promo.discountValue / 100);
          }
          totalDiscount += cartPromoDiscount;
          finalPrice -= cartPromoDiscount;
          cartMessages.push(`Zastosowano promocję: ${promo.name}`);
        }
      } else {
        if (promo.messageTemplate) {
          const missing = minQty - totalItems;
          cartMessages.push(promo.messageTemplate.replace('{missing}', missing.toString()));
        }
      }
    }
  }

  // 3. Coupon
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      const couponDiscount = finalPrice * (appliedCoupon.discountValue / 100);
      totalDiscount += couponDiscount;
      finalPrice -= couponDiscount;
    } else if (appliedCoupon.discountType === 'amount') {
      const couponDiscount = Math.min(finalPrice, appliedCoupon.discountValue);
      totalDiscount += couponDiscount;
      finalPrice -= couponDiscount;
    }
  }

  return (
    <CartContext.Provider value={{ 
      items, addItem, removeItem, updateQuantity, clearCart, 
      totalItems, totalPrice: baseTotalPrice, baseTotalPrice, totalDiscount, finalPrice,
      cartMessages, appliedCoupon, applyCoupon, removeCoupon
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
