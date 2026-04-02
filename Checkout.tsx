import React, { useState, useEffect } from 'react';
import { useCart } from '../CartContext';
import { useAuth } from '../AuthContext';
import { ArrowLeft, CheckCircle2, ShieldCheck, Truck, CreditCard, AlertCircle, Lock, RotateCcw } from 'lucide-react';
import { getProductDiscount, calculateDiscountedPrice } from '../lib/promotions';

type DeliveryMethod = 'dpd' | 'inpost' | 'pickup';
type PaymentMethod = 'p24' | 'paypal' | 'cod';

interface CheckoutFormData {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  street: string;
  building: string;
  city: string;
  zipCode: string;
  isCompany: boolean;
  companyName: string;
  nip: string;
  companyStreet: string;
  companyBuilding: string;
  companyZipCode: string;
  companyCity: string;
  saveDataToAccount: boolean;
}

const DELIVERY_COSTS: Record<DeliveryMethod, number> = {
  dpd: 15.00,
  inpost: 12.00,
  pickup: 0.00,
};

export default function Checkout() {
  const { items, finalPrice, totalDiscount, baseTotalPrice, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState<'checkout' | 'success'>('checkout');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  
  const isB2B = user?.role === 'b2b_pl' || user?.role === 'b2b_eu';
  
  const [formData, setFormData] = useState<CheckoutFormData>({
    email: user?.email || '',
    phone: user?.phone || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    street: user?.address?.street || '',
    building: user?.address?.building || '',
    city: user?.address?.city || '',
    zipCode: user?.address?.zipCode || '',
    isCompany: isB2B,
    companyName: user?.companyData?.companyName || '',
    nip: user?.companyData?.nip || '',
    companyStreet: user?.companyData?.street || '',
    companyBuilding: user?.companyData?.building || '',
    companyZipCode: user?.companyData?.zipCode || '',
    companyCity: user?.companyData?.city || '',
    saveDataToAccount: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData | 'delivery' | 'payment' | 'cart', string>>>({});
  const [orderNumber, setOrderNumber] = useState<string>('');

  // Check for out of stock items
  const outOfStockItems = items.filter(item => item.product.availability === 'out_of_stock');

  const isB2BEU = user?.role === 'b2b_eu';
  const calculateNetPrice = (grossPrice: number) => grossPrice / 1.23;

  const displayBaseTotalPrice = isB2BEU ? calculateNetPrice(baseTotalPrice) : baseTotalPrice;
  const displayTotalDiscount = isB2BEU ? calculateNetPrice(totalDiscount) : totalDiscount;
  const deliveryCost = deliveryMethod ? DELIVERY_COSTS[deliveryMethod] : 0;
  const displayDeliveryCost = isB2BEU ? calculateNetPrice(deliveryCost) : deliveryCost;
  
  const totalToPay = displayBaseTotalPrice - displayTotalDiscount + displayDeliveryCost;
  const vatAmount = isB2BEU ? 0 : totalToPay - (totalToPay / 1.23);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error for this field
    if (errors[name as keyof CheckoutFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors: Partial<Record<keyof CheckoutFormData | 'delivery' | 'payment' | 'cart', string>> = {};

    if (outOfStockItems.length > 0) {
      newErrors.cart = 'Usuń niedostępne produkty z koszyka, aby kontynuować.';
    }

    if (!deliveryMethod) newErrors.delivery = 'Wybierz metodę dostawy.';
    if (!paymentMethod) newErrors.payment = 'Wybierz metodę płatności.';

    if (!formData.email.includes('@')) newErrors.email = 'Podaj poprawny adres email.';
    if (formData.phone.length < 9) newErrors.phone = 'Podaj poprawny numer telefonu.';
    if (!formData.firstName.trim()) newErrors.firstName = 'Imię jest wymagane.';
    if (!formData.lastName.trim()) newErrors.lastName = 'Nazwisko jest wymagane.';
    if (!formData.street.trim()) newErrors.street = 'Ulica jest wymagana.';
    if (!formData.building.trim()) newErrors.building = 'Numer budynku jest wymagany.';
    if (!formData.city.trim()) newErrors.city = 'Miasto jest wymagane.';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'Kod pocztowy jest wymagany.';

    if (formData.isCompany) {
      if (!formData.companyName.trim()) newErrors.companyName = 'Nazwa firmy jest wymagana.';
      if (!formData.nip.trim()) newErrors.nip = 'NIP jest wymagany.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      // Simulate order processing
      const newOrderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderNumber(newOrderNumber);
      setStep('success');
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Scroll to first error
      const firstErrorElement = document.querySelector('.error-message');
      if (firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleBackToShop = () => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
  };

  if (step === 'success') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-bold mb-4">Dziękujemy za zamówienie!</h1>
        <p className="text-neutral-600 mb-8 text-lg">
          Twoje zamówienie zostało przyjęte do realizacji.<br/>
          Numer zamówienia: <span className="font-bold text-black">{orderNumber}</span>
        </p>
        <div className="bg-neutral-50 p-6 rounded-xl mb-8 inline-block text-left">
          <h3 className="font-bold mb-4">Co dalej?</h3>
          <ul className="space-y-3 text-neutral-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
              <span>Wysłaliśmy potwierdzenie na adres email.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
              <span>Poinformujemy Cię o zmianie statusu zamówienia.</span>
            </li>
          </ul>
        </div>
        <div>
          <button 
            onClick={handleBackToShop}
            className="bg-black text-white px-8 py-3 rounded-lg font-medium hover:bg-neutral-800 transition-colors"
          >
            Wróć do sklepu
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Twój koszyk jest pusty</h1>
        <p className="text-neutral-500 mb-8">Dodaj produkty do koszyka, aby złożyć zamówienie.</p>
        <button 
          onClick={handleBackToShop}
          className="bg-black text-white px-8 py-3 rounded-lg font-medium hover:bg-neutral-800 transition-colors"
        >
          Wróć do sklepu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <button 
        onClick={handleBackToShop}
        className="flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-black transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Wróć do zakupów
      </button>

      <h1 className="text-3xl font-bold tracking-tight mb-8">Finalizacja zamówienia</h1>

      {outOfStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-8 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold mb-1">Uwaga! Niedostępne produkty w koszyku</h3>
            <p className="text-sm mb-3">Niektóre produkty z Twojego koszyka są obecnie niedostępne. Usuń je, aby kontynuować zamówienie.</p>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {outOfStockItems.map(item => (
                <li key={item.product.name} className="flex items-center justify-between">
                  <span>{item.product.name}</span>
                  <button 
                    onClick={() => removeItem(item.product.name)}
                    className="text-red-600 hover:underline font-medium ml-4"
                  >
                    Usuń
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-12">
        {/* Left Column - Form */}
        <div className="flex-1 space-y-10">
          
          {/* 1. Delivery */}
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">1</span>
              Sposób dostawy
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { id: 'dpd', name: 'Kurier DPD', price: DELIVERY_COSTS.dpd, time: '1-2 dni robocze' },
                { id: 'inpost', name: 'Paczkomaty InPost', price: DELIVERY_COSTS.inpost, time: '1-2 dni robocze' },
                { id: 'pickup', name: 'Odbiór osobisty', price: DELIVERY_COSTS.pickup, time: 'Gotowe w 2h' },
              ].map((method) => (
                <label 
                  key={method.id}
                  className={`relative flex flex-col p-4 border rounded-xl cursor-pointer transition-all ${
                    deliveryMethod === method.id ? 'border-black bg-neutral-50 ring-1 ring-black' : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="delivery" 
                    value={method.id} 
                    checked={deliveryMethod === method.id}
                    onChange={() => {
                      setDeliveryMethod(method.id as DeliveryMethod);
                      if (errors.delivery) setErrors(prev => ({ ...prev, delivery: undefined }));
                      if (method.id !== 'dpd' && paymentMethod === 'cod') {
                        setPaymentMethod(null);
                      }
                    }}
                    className="sr-only"
                  />
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold">{method.name}</span>
                    {deliveryMethod === method.id && <CheckCircle2 className="w-5 h-5 text-black" />}
                  </div>
                  <span className="text-sm text-neutral-500 mb-3">{method.time}</span>
                  <span className="font-semibold mt-auto">{method.price === 0 ? 'Za darmo' : `${method.price.toFixed(2)} PLN`}</span>
                </label>
              ))}
            </div>
            {errors.delivery && <p className="text-red-500 text-sm mt-2 error-message">{errors.delivery}</p>}
          </section>

          {/* 2. Payment */}
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">2</span>
              Metoda płatności
            </h2>
            <div className="space-y-3">
              {[
                { id: 'p24', name: 'Przelewy24 (Blik, Karta, Szybki przelew)', icon: CreditCard },
                { id: 'paypal', name: 'PayPal', icon: ShieldCheck },
                { id: 'cod', name: 'Za pobraniem (tylko Kurier DPD)', icon: Truck, disabled: deliveryMethod !== 'dpd' },
              ].map((method) => (
                <label 
                  key={method.id}
                  className={`flex items-center p-4 border rounded-xl cursor-pointer transition-all ${
                    paymentMethod === method.id ? 'border-black bg-neutral-50 ring-1 ring-black' : 'border-neutral-200 hover:border-neutral-300'
                  } ${method.disabled ? 'opacity-50 cursor-not-allowed bg-neutral-50' : ''}`}
                >
                  <input 
                    type="radio" 
                    name="payment" 
                    value={method.id} 
                    checked={paymentMethod === method.id}
                    onChange={() => {
                      setPaymentMethod(method.id as PaymentMethod);
                      if (errors.payment) setErrors(prev => ({ ...prev, payment: undefined }));
                    }}
                    disabled={method.disabled}
                    className="w-4 h-4 text-black focus:ring-black border-gray-300"
                  />
                  <method.icon className="w-6 h-6 ml-4 mr-3 text-neutral-600" />
                  <span className="font-medium">{method.name}</span>
                </label>
              ))}
            </div>
            {errors.payment && <p className="text-red-500 text-sm mt-2 error-message">{errors.payment}</p>}
          </section>

          {/* 3. Customer Data */}
          <section>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-sm">3</span>
              Dane zamawiającego
            </h2>
            
            <div className="bg-neutral-50 p-6 rounded-xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Imię *</label>
                  <input 
                    type="text" name="firstName" value={formData.firstName} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.firstName ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.firstName && <p className="text-red-500 text-xs mt-1 error-message">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Nazwisko *</label>
                  <input 
                    type="text" name="lastName" value={formData.lastName} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.lastName ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1 error-message">{errors.lastName}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Email *</label>
                  <input 
                    type="email" name="email" value={formData.email} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.email ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1 error-message">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Telefon *</label>
                  <input 
                    type="tel" name="phone" value={formData.phone} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.phone ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.phone && <p className="text-red-500 text-xs mt-1 error-message">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Ulica *</label>
                  <input 
                    type="text" name="street" value={formData.street} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.street ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.street && <p className="text-red-500 text-xs mt-1 error-message">{errors.street}</p>}
                </div>
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Nr budynku/lokalu *</label>
                  <input 
                    type="text" name="building" value={formData.building} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.building ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.building && <p className="text-red-500 text-xs mt-1 error-message">{errors.building}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Kod pocztowy *</label>
                  <input 
                    type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} placeholder="00-000"
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.zipCode ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.zipCode && <p className="text-red-500 text-xs mt-1 error-message">{errors.zipCode}</p>}
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Miasto *</label>
                  <input 
                    type="text" name="city" value={formData.city} onChange={handleInputChange}
                    className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.city ? 'border-red-500' : 'border-neutral-300'}`}
                  />
                  {errors.city && <p className="text-red-500 text-xs mt-1 error-message">{errors.city}</p>}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="isCompany" 
                    checked={formData.isCompany} 
                    onChange={handleInputChange}
                    className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black"
                  />
                  <span className="font-medium">Zamawiam jako firma (chcę otrzymać fakturę VAT)</span>
                </label>
              </div>

              {formData.isCompany && (
                <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Nazwa firmy *</label>
                      <input 
                        type="text" name="companyName" value={formData.companyName} onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.companyName ? 'border-red-500' : 'border-neutral-300'}`}
                      />
                      {errors.companyName && <p className="text-red-500 text-xs mt-1 error-message">{errors.companyName}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">NIP *</label>
                      <input 
                        type="text" name="nip" value={formData.nip} onChange={handleInputChange}
                        className={`w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all ${errors.nip ? 'border-red-500' : 'border-neutral-300'}`}
                      />
                      {errors.nip && <p className="text-red-500 text-xs mt-1 error-message">{errors.nip}</p>}
                    </div>
                  </div>
                  
                  <div className="pt-2">
                    <h4 className="text-sm font-medium text-neutral-900 mb-3">Adres firmy</h4>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Ulica</label>
                        <input 
                          type="text" name="companyStreet" value={formData.companyStreet} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Nr budynku</label>
                        <input 
                          type="text" name="companyBuilding" value={formData.companyBuilding} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-1">
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Kod pocztowy</label>
                        <input 
                          type="text" name="companyZipCode" value={formData.companyZipCode} onChange={handleInputChange} placeholder="00-000"
                          className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Miasto</label>
                        <input 
                          type="text" name="companyCity" value={formData.companyCity} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-neutral-500 mt-2">Jeśli zostawisz puste, użyjemy adresu dostawy.</p>
                  </div>
                </div>
              )}
            </div>
          </section>

        </div>

        {/* Right Column - Summary */}
        <div className="w-full lg:w-[400px] shrink-0">
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 sticky top-[100px] shadow-sm">
            <h2 className="text-xl font-bold mb-6">Podsumowanie zamówienia</h2>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {items.map((item, idx) => {
                const basePrice = item.product.price || 299;
                const promo = getProductDiscount(item.product.name);
                const discountedPrice = calculateDiscountedPrice(basePrice, promo);
                const isPromo = item.product.isPromo || !!promo;
                
                const displayItemPrice = isB2BEU ? calculateNetPrice(discountedPrice) : discountedPrice;
                const displayItemBasePrice = isB2BEU ? calculateNetPrice(basePrice) : basePrice;

                return (
                  <div key={`${item.product.name}-${idx}`} className="flex gap-4">
                    <div className="w-16 h-16 bg-neutral-100 rounded-lg shrink-0 flex items-center justify-center overflow-hidden">
                      {item.product.image ? (
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs text-neutral-400">Brak foto</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-neutral-900 line-clamp-2 leading-snug">{item.product.name}</h4>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-xs text-neutral-500">Ilość: {item.quantity}</p>
                        <button 
                          type="button"
                          onClick={() => removeItem(item.product.name)}
                          className="text-xs text-red-500 hover:text-red-700 underline underline-offset-2"
                        >
                          Usuń
                        </button>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold">{(displayItemPrice * item.quantity).toFixed(2)} PLN</p>
                      {isPromo && (
                        <p className="text-xs text-neutral-400 line-through">{(displayItemBasePrice * item.quantity).toFixed(2)} PLN</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 py-4 border-t border-neutral-100 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>Wartość produktów {isB2BEU && '(netto)'}</span>
                <span>{displayBaseTotalPrice.toFixed(2)} PLN</span>
              </div>
              {displayTotalDiscount > 0 && (
                <div className="flex justify-between text-red-600 font-medium">
                  <span>Rabat</span>
                  <span>-{displayTotalDiscount.toFixed(2)} PLN</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Dostawa {isB2BEU && '(netto)'}</span>
                <span>{deliveryMethod ? (displayDeliveryCost === 0 ? 'Za darmo' : `${displayDeliveryCost.toFixed(2)} PLN`) : 'Do wyliczenia'}</span>
              </div>
            </div>

            <div className="py-4 border-t border-neutral-200 flex justify-between items-end mb-6">
              <span className="text-base font-medium">Do zapłaty</span>
              <div className="text-right">
                <span className="text-2xl font-bold block">{totalToPay.toFixed(2)} PLN</span>
                <span className="text-xs text-neutral-500">
                  {isB2BEU ? 'VAT 0% (Wewnątrzwspólnotowa dostawa)' : `W tym VAT: ${vatAmount.toFixed(2)} PLN`}
                </span>
              </div>
            </div>

            <button 
              type="submit"
              disabled={outOfStockItems.length > 0}
              className={`w-full py-4 rounded-xl text-base font-bold flex items-center justify-center gap-2 transition-all ${
                outOfStockItems.length > 0 
                  ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed' 
                  : 'bg-black text-white hover:bg-neutral-800 hover:shadow-lg hover:scale-[1.02]'
              }`}
            >
              <Lock className="w-4 h-4" />
              Zamawiam i płacę
            </button>

            {errors.cart && <p className="text-red-500 text-sm mt-3 text-center">{errors.cart}</p>}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-neutral-400">
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-[10px] uppercase tracking-wider font-medium">Bezpieczne płatności</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Lock className="w-5 h-5" />
                <span className="text-[10px] uppercase tracking-wider font-medium">Szyfrowanie SSL</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-5 h-5" />
                <span className="text-[10px] uppercase tracking-wider font-medium">Zwrot do 14 dni</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
