import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, ShoppingBag, Flame, Eye } from 'lucide-react';
import { formatINR } from '../lib/api';

const REEL_DATA = [
  {
    id: 'reel-1',
    productId: 'prod-multivitamin',
    tag: 'MORNING RITUAL',
    title: 'Why 80% of Indians miss daily B12 & D3',
    views: '42.8K',
    image: '/images/multivitamin.jpg',
    duration: '0:18',
  },
  {
    id: 'reel-2',
    productId: 'prod-energy-booster',
    tag: 'PRE-WORKOUT',
    title: 'Zero-crash Shilajit energy in 15 mins flat',
    views: '68.4K',
    image: '/images/energy-booster.jpg',
    duration: '0:24',
  },
  {
    id: 'reel-3',
    productId: 'prod-immunity-shield',
    tag: 'GUT SCIENCE',
    title: '15 Billion Probiotics + Organic Giloy Shield',
    views: '31.2K',
    image: '/images/immunity-shield.jpg',
    duration: '0:21',
  },
  {
    id: 'reel-4',
    productId: 'prod-multivitamin',
    tag: 'UNBOXING',
    title: 'Inside the Luxury MPWJ Trio Power Box',
    views: '89.1K',
    image: '/images/hero-banner.jpg',
    duration: '0:15',
  },
];

export default function ShoppableReels({ products, onShopProduct }) {
  const [playingId, setPlayingId] = useState('reel-2');
  const [muted, setMuted] = useState(true);

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
              <Flame className="w-3.5 h-3.5 text-amber-600" /> Watch & Shop Reels
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950">
              See It <span className="gold-gradient-text">In Action</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500">
            Swipe through short drops and tap any product card to add directly to cart.
          </p>
        </div>

        <div className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto pb-3 no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0">
          {REEL_DATA.map((reel) => {
            const isPlaying = playingId === reel.id;
            const product = products.find((p) => p.id === reel.productId) || products[0];
            return (
              <div
                key={reel.id}
                onClick={() => setPlayingId(isPlaying ? null : reel.id)}
                className="relative w-[240px] sm:w-[260px] lg:w-auto aspect-[9/15] rounded-3xl overflow-hidden bg-zinc-950 shrink-0 cursor-pointer group shadow-lg border border-zinc-200"
              >
                <img
                  src={reel.image}
                  alt={reel.title}
                  className={`w-full h-full object-cover transition-transform duration-700 ${
                    isPlaying ? 'animate-reel-zoom' : 'group-hover:scale-105'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/90" />

                {/* Top bar */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-white/95 text-zinc-950 text-[10px] font-extrabold tracking-wider">
                    {reel.tag}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold inline-flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {reel.views}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMuted((m) => !m);
                      }}
                      className="p-1.5 rounded-full bg-black/60 text-white"
                    >
                      {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Center Play/Pause indicator */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div
                    className={`w-12 h-12 rounded-full bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center text-white transition-opacity ${
                      isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                    }`}
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-white" />
                    ) : (
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    )}
                  </div>
                </div>

                {/* Bottom Caption & Shoppable Pill */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 space-y-2.5">
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug drop-shadow">
                    {reel.title}
                  </p>
                  {product && (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onShopProduct(product);
                      }}
                      className="p-2.5 rounded-2xl bg-white/95 backdrop-blur-md flex items-center justify-between gap-2 shadow-lg hover:bg-amber-50 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-extrabold text-zinc-950 truncate">
                          {product.name.replace(/^MPWJ\s+/i, '')}
                        </p>
                        <p className="text-[11px] font-extrabold text-amber-700">
                          {formatINR(product.price)}
                        </p>
                      </div>
                      <span className="p-2 rounded-xl bg-zinc-950 text-amber-300 shrink-0">
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
