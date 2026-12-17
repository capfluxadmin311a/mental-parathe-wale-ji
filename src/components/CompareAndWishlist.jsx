import React, { useState } from 'react';
import { X, ShoppingBag, Heart, Scale, Star, Trash2 } from 'lucide-react';
import { formatINR } from '../lib/api';

export function CompareModal({ open, onClose, products, onAddToCart }) {
  const active = products.filter((p) => p.active !== false);
  const [leftId, setLeftId] = useState(active[0]?.id || '');
  const [rightId, setRightId] = useState(active[1]?.id || active[0]?.id || '');

  if (!open || active.length < 2) return null;

  const p1 = active.find((p) => p.id === leftId) || active[0];
  const p2 = active.find((p) => p.id === rightId) || active[1];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-3xl w-full p-5 sm:p-7 border border-zinc-200 shadow-2xl max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg sm:text-xl font-extrabold text-zinc-950">
              Compare Products Side-by-Side
            </h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-zinc-100 text-zinc-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 mb-5">
          {[
            { val: p1.id, set: setLeftId, prod: p1 },
            { val: p2.id, set: setRightId, prod: p2 },
          ].map((col, idx) => (
            <div key={idx} className="space-y-3">
              <select
                value={col.val}
                onChange={(e) => col.set(e.target.value)}
                className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3 py-2 text-xs font-bold text-zinc-900 outline-none"
              >
                {active.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.replace(/^MPWJ\s+/i, '')}
                  </option>
                ))}
              </select>
              <div className="rounded-2xl overflow-hidden bg-zinc-950 aspect-[4/4]">
                <img src={col.prod.image} alt={col.prod.name} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-2 text-xs">
                <p className="text-sm font-extrabold text-zinc-950">{col.prod.name}</p>
                <p className="text-lg font-extrabold text-amber-700">
                  {formatINR(col.prod.price)}{' '}
                  <span className="text-[11px] font-normal text-zinc-400">
                    (~₹{Math.round(col.prod.price / 30)}/day)
                  </span>
                </p>
                <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1">
                  <p><span className="text-zinc-500">Goal:</span> <strong>{col.prod.category}</strong></p>
                  <p><span className="text-zinc-500">Pack:</span> <strong>{col.prod.servings}</strong></p>
                  <p className="flex items-center gap-1">
                    <span className="text-zinc-500">Rating:</span>
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <strong>{col.prod.rating || 4.9}</strong>
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-extrabold uppercase text-zinc-400">Key Actives</p>
                  {(col.prod.ingredients || []).slice(0, 3).map((ing, i) => (
                    <p key={i} className="text-[11px] text-zinc-700">
                      • <strong>{ing.name}</strong> ({ing.amount})
                    </p>
                  ))}
                </div>
                <button
                  onClick={() => {
                    onAddToCart(col.prod, 1);
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WishlistDrawer({ open, onClose, wishlistIds, products, onToggleWishlist, onAddToCart }) {
  if (!open) return null;
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white border-l border-zinc-200 h-[100dvh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            <h3 className="text-lg font-extrabold text-zinc-950">Saved Wishlist ({saved.length})</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-zinc-100 text-zinc-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {!saved.length ? (
            <div className="text-center py-16">
              <Heart className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-zinc-900">No saved products yet</p>
              <p className="text-xs text-zinc-500 mt-1">
                Tap the heart icon on any product to save it for later.
              </p>
            </div>
          ) : (
            saved.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center gap-3"
              >
                <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-extrabold text-zinc-950 truncate">{p.name}</p>
                  <p className="text-xs font-extrabold text-amber-700 mt-0.5">{formatINR(p.price)}</p>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => {
                        onAddToCart(p, 1);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-zinc-950 text-amber-300 text-[11px] font-extrabold"
                    >
                      Move to Cart
                    </button>
                    <button
                      onClick={() => onToggleWishlist(p.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
