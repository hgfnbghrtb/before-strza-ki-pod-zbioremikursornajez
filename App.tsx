/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Shop from './components/Shop';
import Checkout from './components/Checkout';
import Hero from './components/Hero';
import HomeSections from './components/HomeSections';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';

export default function App() {
  const [view, setView] = useState<'home' | 'shop' | 'checkout'>('home');

  useEffect(() => {
    const handleNavigate = (e: CustomEvent<string>) => {
      const targetView = e.detail;
      if (targetView === 'home' || targetView === 'shop' || targetView === 'checkout') {
        setView(targetView);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('navigate', handleNavigate as EventListener);
  }, []);

  return (
    <>
      <Header />
      <main>
        {view === 'home' && (
          <>
            <Hero />
            <HomeSections />
          </>
        )}
        {view === 'shop' && (
          <div className="pt-[60px]">
            <Shop />
          </div>
        )}
        {view === 'checkout' && (
          <div className="pt-[60px]">
            <Checkout />
          </div>
        )}
      </main>
      <Newsletter />
      <Footer />
      <ChatWidget />
    </>
  );
}
