import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      // Mock sending message
      setMessage('');
    }
  };

  const handleQuickAction = (action: string) => {
    if (action === 'Zobacz produkty') {
      window.dispatchEvent(new CustomEvent('navigate', { detail: 'shop' }));
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Default State Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-black text-white px-4 py-3 rounded-full shadow-lg hover:bg-neutral-800 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">Pomoc</span>
        </button>
      )}

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 z-50 flex flex-col bg-white sm:w-80 sm:h-[450px] sm:rounded-2xl sm:shadow-2xl sm:border sm:border-neutral-200 overflow-hidden animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-8 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-100 bg-black text-white">
            <h3 className="font-medium">Pomoc / Asystent</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 p-4 overflow-y-auto bg-neutral-50 flex flex-col gap-4">
            <div className="bg-white p-3 rounded-2xl rounded-tl-sm shadow-sm border border-neutral-100 self-start max-w-[85%]">
              <p className="text-sm text-neutral-800">W czym mogę pomóc?</p>
            </div>
            
            <div className="flex flex-col gap-2 mt-2">
              <button 
                onClick={() => handleQuickAction('Znajdź osłonę')}
                className="text-sm bg-white border border-neutral-200 text-neutral-700 py-2 px-4 rounded-full hover:bg-neutral-100 hover:border-neutral-300 transition-colors self-start text-left"
              >
                Znajdź osłonę
              </button>
              <button 
                onClick={() => handleQuickAction('Wybierz motocykl')}
                className="text-sm bg-white border border-neutral-200 text-neutral-700 py-2 px-4 rounded-full hover:bg-neutral-100 hover:border-neutral-300 transition-colors self-start text-left"
              >
                Wybierz motocykl
              </button>
              <button 
                onClick={() => handleQuickAction('Zobacz produkty')}
                className="text-sm bg-white border border-neutral-200 text-neutral-700 py-2 px-4 rounded-full hover:bg-neutral-100 hover:border-neutral-300 transition-colors self-start text-left"
              >
                Zobacz produkty
              </button>
            </div>
          </div>

          {/* Footer / Input */}
          <div className="p-3 border-t border-neutral-100 bg-white">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Napisz wiadomość…"
                className="flex-1 bg-neutral-100 border-transparent focus:bg-white focus:border-black focus:ring-0 rounded-full px-4 py-2 text-sm transition-colors outline-none"
              />
              <button
                type="submit"
                disabled={!message.trim()}
                className="p-2 bg-black text-white rounded-full hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
