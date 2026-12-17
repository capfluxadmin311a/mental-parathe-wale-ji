import React, { useState } from 'react';
import { X, Search, PackageCheck, Truck, CheckCircle2, Clock } from 'lucide-react';
import { api, formatINR } from '../lib/api';

const STAGES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

export default function OrderTrackerModal({ open, onClose }) {
  const [query, setQuery] = useState('MPWJ-1042');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.getOrder(query.trim());
      setOrder(data);
    } catch {
      setOrder(null);
      setError('No order found with that ID. Try MPWJ-1041, MPWJ-1042, or your recent Order ID.');
    } finally {
      setLoading(false);
    }
  };

  const stageIdx = order ? STAGES.indexOf(order.status) : -1;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-8 border border-zinc-200 shadow-2xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-xl font-extrabold text-zinc-950">Track Your Order</h3>
            <p className="text-xs text-zinc-500">
              Real-time status synced directly with our dispatch hub
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleTrack} className="flex gap-2 mb-5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order ID (e.g. MPWJ-1042)"
            className="flex-1 min-w-0 rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 uppercase outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 sm:px-5 py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-sm flex items-center gap-1.5 shrink-0"
          >
            <Search className="w-4 h-4" />
            Track
          </button>
        </form>

        {error && <p className="text-xs text-red-600 font-semibold mb-4">{error}</p>}

        {order && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-zinc-500">Order {order.id}</p>
                <p className="text-sm font-extrabold text-zinc-950 truncate">
                  {order.customerName}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-xs font-extrabold text-amber-900 shrink-0">
                {order.status}
              </span>
            </div>

            {order.status !== 'Cancelled' ? (
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {STAGES.map((stage, i) => {
                  const done = i <= stageIdx;
                  return (
                    <div key={stage} className="text-center">
                      <div
                        className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center mb-1.5 border ${
                          done
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-zinc-100 border-zinc-200 text-zinc-400'
                        }`}
                      >
                        {i === 4 ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : i === 3 ? (
                          <Truck className="w-4 h-4" />
                        ) : i === 2 ? (
                          <PackageCheck className="w-4 h-4" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                      </div>
                      <p
                        className={`text-[10px] font-bold ${
                          done ? 'text-zinc-950' : 'text-zinc-400'
                        }`}
                      >
                        {stage}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-red-600 font-semibold text-center py-2">
                This order was cancelled.
              </p>
            )}

            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2 text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-2 text-zinc-700">
                  <span className="truncate">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-bold text-zinc-950 shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-zinc-200 flex justify-between font-extrabold text-sm text-zinc-950">
                <span>Total ({order.paymentMethod})</span>
                <span className="text-amber-700">{formatINR(order.total)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
