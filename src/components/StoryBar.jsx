import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Eye, ShoppingBag, Sparkles } from 'lucide-react';
import { api } from '../lib/api';

export default function StoryBar({ stories, products, onShopProduct }) {
  const activeStories = stories.filter((s) => s.active !== false);
  const [openIndex, setOpenIndex] = useState(null);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);

  const currentStory = openIndex !== null ? activeStories[openIndex] : null;
  const linkedProduct = currentStory
    ? products.find((p) => p.id === currentStory.productId)
    : null;

  useEffect(() => {
    if (openIndex === null || paused) return;
    setProgress(0);
    const story = activeStories[openIndex];
    if (story) {
      api.viewStory(story.id).catch(() => {});
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (openIndex < activeStories.length - 1) {
            setOpenIndex((idx) => idx + 1);
          } else {
            setOpenIndex(null);
          }
          return 0;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [openIndex, paused, activeStories.length]);

  if (!activeStories.length) return null;

  return (
    <section className="relative py-7 sm:py-8 border-y border-zinc-200/80 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-zinc-800">
              Live Brand Stories & Drops
            </h2>
          </div>
          <span className="text-[11px] sm:text-xs text-zinc-500">Tap to view</span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {activeStories.map((story, idx) => (
            <button
              key={story.id}
              onClick={() => setOpenIndex(idx)}
              className="group flex flex-col items-center gap-2 shrink-0 focus:outline-none active:scale-95 transition"
            >
              <div className="relative p-[3px] rounded-full story-ring transition-transform duration-300 group-hover:scale-105 shadow-md">
                <div className="w-[74px] h-[74px] sm:w-24 sm:h-24 rounded-full p-[3px] bg-white overflow-hidden">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="w-full h-full object-cover rounded-full transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-zinc-950 border border-white text-[9px] font-bold tracking-wider text-amber-300 whitespace-nowrap shadow">
                  {story.badge}
                </span>
              </div>
              <span className="text-xs font-semibold text-zinc-700 group-hover:text-amber-700 transition-colors max-w-[84px] sm:max-w-[96px] truncate">
                {story.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Mobile-First Interactive Story Viewer */}
      {currentStory && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center sm:p-4">
          <div
            className="relative w-full h-[100dvh] sm:max-w-md sm:h-[84vh] sm:max-h-[760px] sm:rounded-3xl overflow-hidden bg-zinc-950 sm:border sm:border-white/15 shadow-2xl flex flex-col"
            onMouseDown={() => setPaused(true)}
            onMouseUp={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
            onTouchEnd={() => setPaused(false)}
          >
            <img
              src={currentStory.image}
              alt={currentStory.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/95" />

            {/* Progress Bars */}
            <div className="relative z-10 p-4 pt-5">
              <div className="flex gap-1.5 mb-4">
                {activeStories.map((s, i) => (
                  <div key={s.id} className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-100"
                      style={{
                        width:
                          i < openIndex ? '100%' : i === openIndex ? `${progress}%` : '0%',
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full story-ring p-[2px] shrink-0">
                    <img
                      src={currentStory.image}
                      alt=""
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white truncate">
                        {currentStory.title}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-[10px] font-bold text-amber-300 shrink-0">
                        {currentStory.badge}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                      <Eye className="w-3 h-3" />
                      <span>{(currentStory.views || 0).toLocaleString('en-IN')} views</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setOpenIndex(null)}
                  className="p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tap Navigation Zones */}
            <div className="relative z-10 flex-1 flex">
              <button
                aria-label="Previous story"
                className="w-1/3 h-full flex items-center justify-start pl-3 opacity-0 sm:hover:opacity-100 transition"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenIndex((idx) => (idx > 0 ? idx - 1 : 0));
                }}
              >
                <span className="p-2 rounded-full bg-black/50 text-white">
                  <ChevronLeft className="w-5 h-5" />
                </span>
              </button>
              <div className="w-1/3 h-full" />
              <button
                aria-label="Next story"
                className="w-1/3 h-full flex items-center justify-end pr-3 opacity-0 sm:hover:opacity-100 transition"
                onClick={(e) => {
                  e.stopPropagation();
                  if (openIndex < activeStories.length - 1) {
                    setOpenIndex((idx) => idx + 1);
                  } else {
                    setOpenIndex(null);
                  }
                }}
              >
                <span className="p-2 rounded-full bg-black/50 text-white">
                  <ChevronRight className="w-5 h-5" />
                </span>
              </button>
            </div>

            {/* Bottom Caption + Shop CTA */}
            <div className="relative z-10 p-5 sm:p-6 space-y-4">
              <p className="text-sm sm:text-base font-medium text-white leading-relaxed drop-shadow">
                {currentStory.caption}
              </p>

              {linkedProduct && (
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/95 backdrop-blur-md shadow-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={linkedProduct.image}
                      alt={linkedProduct.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-zinc-950 truncate">
                        {linkedProduct.name}
                      </p>
                      <p className="text-xs font-bold text-amber-600">
                        ₹{linkedProduct.price}{' '}
                        <span className="line-through text-zinc-400 font-normal">
                          ₹{linkedProduct.compareAtPrice}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onShopProduct(linkedProduct);
                      setOpenIndex(null);
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs hover:bg-zinc-800 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Shop
                  </button>
                </div>
              )}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-300">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Hold screen to pause
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
