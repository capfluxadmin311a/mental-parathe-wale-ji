import React, { useState } from 'react';
import { Check, Sparkles, ShoppingBag, Layers } from 'lucide-react';
import { formatINR } from '../lib/api';

export default function BundleBuilder({ products, bundleDiscountPercent = 18, onAddBundle }) {
  const activeProducts = products.filter((p) => p.active !== false);
  const [selectedIds, setSelectedIds] = useState(() =>
    activeProducts.slice(0, 3).map((p) => p.id)
  );

  const toggleProduct = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const chosen = activeProducts.filter((p) => selectedIds.includes(p.id));
  const rawTotal = chosen.reduce((sum, p) => sum + p.price, 0);
  const qualifies = chosen.length >= 2;
  const savings = qualifies ? Math.round((rawTotal * bundleDiscountPercent) / 100) : 0;
  const finalTotal = rawTotal - savings;

  if (activeProducts.length < 2) return null;

  return (
    <section id="bundles" className="py-14 sm:py-20 relative bg-zinc-50/70 border-y border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl sm:rounded-[2rem] p-5 sm:p-10 lg:p-12 border border-amber-200 shadow-xl shadow-amber-900/5 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
                <Layers className="w-3.5 h-3.5" /> Combo & Save {bundleDiscountPercent}%
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-zinc-950">
                Build Your <span className="gold-gradient-text">Ultimate Power Stack</span>
              </h2>
              <p className="text-zinc-600 text-sm sm:text-base mt-2 max-w-xl">
                Pick any 2 or more Mental Parathe Wale Ji essentials to unlock an automatic{' '}
                <strong className="text-amber-700">{bundleDiscountPercent}% Bundle Discount</strong>{' '}
                plus priority dispatch.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-50 border border-zinc-200 rounded-2xl p-4">
              <div>
                <p className="text-xs text-zinc-500 font-semibold">Your Stack Total</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-zinc-950">
                    {formatINR(finalTotal)}
                  </span>
                  {savings > 0 && (
                    <span className="text-sm text-zinc-400 line-through">
                      {formatINR(rawTotal)}
                    </span>
                  )}
                </div>
                {savings > 0 ? (
                  <p className="text-xs font-bold text-emerald-600">
                    You save {formatINR(savings)}!
                  </p>
                ) : (
                  <p className="text-xs text-amber-700 font-semibold">
                    Select at least 2 products
                  </p>
                )}
              </div>
              <button
                disabled={!qualifies}
                onClick={() => onAddBundle(chosen, bundleDiscountPercent)}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs sm:text-sm transition disabled:opacity-35 flex items-center justify-center gap-2 shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                Add Stack
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {activeProducts.map((p) => {
              const isSelected = selectedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => toggleProduct(p.id)}
                  className={`text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 active:scale-[0.99] ${
                    isSelected
                      ? 'bg-amber-50/70 border-amber-500 shadow-md shadow-amber-500/10'
                      : 'bg-white border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-zinc-950 truncate">{p.name}</p>
                    <p className="text-xs text-zinc-500 truncate mt-0.5">{p.servings}</p>
                    <p className="text-sm font-extrabold text-amber-700 mt-1">
                      {formatINR(p.price)}
                    </p>
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 transition ${
                      isSelected
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : 'border-zinc-300 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-600">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              Pro Tip: You can also apply launch coupon codes like{' '}
              <strong className="text-zinc-950">MENTAL20</strong> in your cart!
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
