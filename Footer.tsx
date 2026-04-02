import React from 'react';
import { Instagram, Facebook, Youtube, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-gray-200 pt-12 pb-8">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Kontakt */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-900">Kontakt</h4>
            <ul className="flex flex-col gap-3 text-sm text-gray-500">
              <li>
                <a href="tel:+48123456789" className="hover:text-gray-900 transition-colors">
                  +48 123 456 789
                </a>
              </li>
              <li>
                <a href="mailto:kontakt@artafon.com" className="hover:text-gray-900 transition-colors">
                  kontakt@artafon.com
                </a>
              </li>
              <li className="mt-1">
                ul. Motocyklowa 12<br />
                00-001 Warszawa
              </li>
              <li className="mt-1">
                <a 
                  href="https://maps.google.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-1.5 text-gray-900 hover:text-gray-600 transition-colors"
                >
                  <MapPin size={14} strokeWidth={2} />
                  <span className="underline underline-offset-4">Zobacz na mapie</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Informacje */}
          <div className="flex flex-col gap-4">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-900">Informacje</h4>
            <ul className="flex flex-col gap-3 text-sm text-gray-500">
              <li><a href="#" className="hover:text-gray-900 transition-colors">Dostawa</a></li>
              <li><a href="#" className="hover:text-gray-900 transition-colors">Metody płatności</a></li>
              <li><a href="#" className="hover:text-gray-900 transition-colors">Regulamin</a></li>
              <li><a href="#" className="hover:text-gray-900 transition-colors">Zwroty</a></li>
              <li><a href="#" className="hover:text-gray-900 transition-colors">Polityka prywatności</a></li>
            </ul>
          </div>
          
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} ARTAFON. Wszelkie prawa zastrzeżone.
          </p>
          
          <div className="flex items-center gap-5">
            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-gray-400 hover:text-gray-900 transition-colors flex items-center" 
              aria-label="Allegro"
            >
              <span className="text-[13px] font-bold tracking-wide lowercase">allegro</span>
            </a>
            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-gray-400 hover:text-gray-900 transition-colors" 
              aria-label="Instagram"
            >
              <Instagram size={18} strokeWidth={1.5} />
            </a>
            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-gray-400 hover:text-gray-900 transition-colors" 
              aria-label="Facebook"
            >
              <Facebook size={18} strokeWidth={1.5} />
            </a>
            <a 
              href="#" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-gray-400 hover:text-gray-900 transition-colors" 
              aria-label="YouTube"
            >
              <Youtube size={18} strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
