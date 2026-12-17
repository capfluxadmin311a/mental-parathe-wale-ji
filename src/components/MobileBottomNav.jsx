import React from 'react';
import {
  Home,
  ShoppingBag,
  Sparkles,
  PackageSearch,
  Layers,
  MessageCircle,
} from 'lucide-react';

export default function MobileBottomNav({
  cartCount,
  whatsappNumber,
  onOpenCart,
  onOpenTracker,
}) {
  const cleanPhone = (whatsappNumber || '+919876543210').replace(/[^0-9]/g, '');
  const whatsappHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    'Hi Mental Parathe Wale Ji! I want to know more about your wellness products.'
  )}`;

  return (
    <>
      {/* Floating WhatsApp Concierge Pill */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xl shadow-emerald-600/30 transition active:scale-95"
      >
        <MessageCircle className="w-4 h-4 fill-white" />
        <span className="hidden sm:inline">WhatsApp Order</span>
      </a>

      {/* Native App-Style Sticky Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-zinc-200 px-2 py-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
        <div className="grid grid-cols-5 items-center text-[10px] font-bold text-zinc-600">
          <a
            href="#"
            className="flex flex-col items-center justify-center py-1.5 rounded-xl active:bg-zinc-100"
          >
            <Home className="w-5 h-5 mb-0.5 text-zinc-800" />
            <span>Home</span>
          </a>
          <a
            href="#products"
            className="flex flex-col items-center justify-center py-1.5 rounded-xl active:bg-zinc-100"
          >
            <Layers className="w-5 h-5 mb-0.5 text-zinc-800" />
            <span>Shop</span>
          </a>
          <a
            href="#quiz"
            className="flex flex-col items-center justify-center py-1.5 rounded-xl active:bg-zinc-100 text-amber-700"
          >
            <Sparkles className="w-5 h-5 mb-0.5 text-amber-600" />
            <span>Quiz</span>
          </a>
          <button
            onClick={onOpenTracker}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl active:bg-zinc-100"
          >
            <PackageSearch className="w-5 h-5 mb-0.5 text-zinc-800" />
            <span>Track</span>
          </button>
          <button
            onClick={onOpenCart}
            className="relative flex flex-col items-center justify-center py-1.5 rounded-xl active:bg-zinc-100 text-zinc-950"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 mb-0.5 text-zinc-950" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[9px] font-extrabold leading-tight">
                  {cartCount}
                </span>
              )}
            </div>
            <span>Cart</span>
          </button>
        </div>
      </nav>
    </>
  );
}
