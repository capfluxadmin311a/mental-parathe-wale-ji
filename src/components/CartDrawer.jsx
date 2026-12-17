import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Tag,
  Truck,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import ConfettiBurst from './ConfettiBurst';

export default function CartDrawer({
  open,
  onClose,
  cart,
  setCart,
  coupons,
  freeShippingThreshold = 999,
  onOrderPlaced,
  notify,
}) {
  const [step, setStep] = useState('cart'); // cart | checkout | success
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [customer, setCustomer] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    paymentMethod: 'UPI',
  });

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const activeDiscount = Math.min(subtotal, couponDiscount);
  const afterDiscount = Math.max(0, subtotal - activeDiscount);
  const shipping = afterDiscount === 0 || afterDiscount >= freeShippingThreshold ? 0 : 79;
  const total = afterDiscount + shipping;
  const shippingGap = Math.max(0, freeShippingThreshold - afterDiscount);

  const updateQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const applyCoupon = async (codeOverride) => {
    const code = (codeOverride || couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponError('');
    try {
      const res = await api.validateCoupon(code, subtotal);
      setAppliedCoupon(res.coupon);
      setCouponDiscount(res.discount);
      setCouponInput(code);
      notify(`Coupon ${code} applied! Saved ${formatINR(res.discount)}`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponDiscount(0);
      setCouponError(err.message);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cart.length) return;
    setPlacing(true);
    try {
      const order = await api.createOrder({
        ...customer,
        items: cart,
        subtotal,
        discount: activeDiscount,
        couponCode: appliedCoupon?.code || null,
        shipping,
        total,
      });
      setConfirmedOrder(order);
      onOrderPlaced(order);
      setCart([]);
      setAppliedCoupon(null);
      setCouponDiscount(0);
      setCouponInput('');
      setStep('success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    setConfirmedOrder(null);
    onClose();
  };

  const activePublicCoupons = coupons.filter((c) => c.active).slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={resetAndClose}
    >
      <div
        className="relative w-full max-w-md bg-white border-l border-zinc-200 h-[100dvh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <h3 className="text-base sm:text-lg font-extrabold text-zinc-950">
              {step === 'cart'
                ? `Your Stack (${cart.reduce((a, b) => a + b.quantity, 0)})`
                : step === 'checkout'
                ? 'Express Checkout'
                : 'Order Confirmed!'}
            </h3>
          </div>
          <button
            onClick={resetAndClose}
            className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {step === 'cart' && cart.length > 0 && (
          <div className="px-4 sm:px-5 py-3 bg-zinc-50 border-b border-zinc-200/80">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="flex items-center gap-1.5 text-zinc-700 font-semibold">
                <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {shippingGap === 0
                  ? 'You unlocked FREE Express Shipping!'
                  : `Add ${formatINR(shippingGap)} more for FREE Shipping`}
              </span>
              <span className="text-emerald-700 font-extrabold">
                {Math.min(100, Math.round((afterDiscount / freeShippingThreshold) * 100))}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                style={{
                  width: `${Math.min(100, (afterDiscount / freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-100 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-zinc-400" />
                  </div>
                  <p className="text-base font-extrabold text-zinc-900">Your cart is empty</p>
                  <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                    Explore Multi-Vitamin Gold, Thunder Energy Booster, and Immunity Shield to
                    start building your vitality stack.
                  </p>
                </div>
              ) : (
                <>
                  {cart.map((item) => (
                    <div
                      key={item.productId}
                      className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center gap-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-zinc-950 truncate">{item.name}</p>
                        <p className="text-xs font-extrabold text-amber-700 mt-0.5">
                          {formatINR(item.price)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="inline-flex items-center rounded-lg bg-white border border-zinc-300">
                            <button
                              onClick={() => updateQty(item.productId, -1)}
                              className="p-1.5 text-zinc-600 hover:text-zinc-950"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-extrabold text-zinc-950">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQty(item.productId, 1)}
                              className="p-1.5 text-zinc-600 hover:text-zinc-950"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() => updateQty(item.productId, -item.quantity)}
                            className="p-1.5 text-zinc-400 hover:text-red-600 transition ml-auto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Box */}
                  <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-zinc-800">
                      <Tag className="w-3.5 h-3.5 text-amber-600" /> Apply Discount Code
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter code (e.g. MENTAL20)"
                        className="flex-1 min-w-0 rounded-xl bg-white border border-zinc-300 px-3 py-2 text-xs text-zinc-900 uppercase outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => applyCoupon()}
                        className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-xs font-bold text-amber-300 transition shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-[11px] text-red-600 font-semibold">{couponError}</p>
                    )}
                    {appliedCoupon && (
                      <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                        <span>
                          <strong>{appliedCoupon.code}</strong> applied (-
                          {formatINR(activeDiscount)})
                        </span>
                        <button
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponDiscount(0);
                            setCouponInput('');
                          }}
                          className="text-zinc-500 hover:text-zinc-900 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                    {activePublicCoupons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activePublicCoupons.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => applyCoupon(c.code)}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[10px] font-extrabold text-amber-800 hover:bg-amber-100 transition"
                          >
                            {c.code}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={customer.customerName}
                  onChange={(e) => setCustomer({ ...customer, customerName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="+91 98765..."
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="you@email.com"
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Delivery Address & PIN Code *
                </label>
                <textarea
                  required
                  rows={3}
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="House/Flat no, Street, City, State - PIN"
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Card', 'COD'].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setCustomer({ ...customer, paymentMethod: m })}
                      className={`py-2.5 rounded-xl text-xs font-extrabold border-2 transition ${
                        customer.paymentMethod === m
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-bold text-zinc-600 hover:text-zinc-950 underline"
              >
                ← Back to cart
              </button>
            </form>
          )}

          {step === 'success' && confirmedOrder && (
            <div className="relative py-10 text-center space-y-4 overflow-hidden">
              <ConfettiBurst />
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-600" />
              </div>
              <h4 className="text-2xl font-extrabold text-zinc-950">Order Placed!</h4>
              <p className="text-sm text-zinc-600">
                Thank you, <strong className="text-zinc-950">{confirmedOrder.customerName}</strong>!
                Your Mental Parathe Wale Ji order is confirmed and live in our dispatch system.
              </p>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 inline-block">
                <p className="text-[11px] uppercase tracking-widest text-amber-800 font-bold">
                  Order Tracking ID
                </p>
                <p className="text-xl font-extrabold text-zinc-950 mt-0.5">
                  {confirmedOrder.id}
                </p>
              </div>
              <p className="text-xs text-zinc-500">
                Total ({confirmedOrder.paymentMethod}):{' '}
                <strong className="text-zinc-950">{formatINR(confirmedOrder.total)}</strong>
              </p>
              <button
                onClick={resetAndClose}
                className="w-full py-3.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-sm mt-4"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {step !== 'success' && cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-zinc-200 bg-zinc-50 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="text-zinc-950 font-bold">{formatINR(subtotal)}</span>
              </div>
              {activeDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-{formatINR(activeDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span className="text-emerald-700 font-bold">
                  {shipping === 0 ? 'FREE' : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-zinc-950 pt-2 border-t border-zinc-200">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={placing}
                className="w-full py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition disabled:opacity-50"
              >
                {placing ? 'Placing Order...' : `Confirm Order • ${formatINR(total)}`}
              </button>
            )}
            <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              100% Authentic • Secure Checkout • Easy Returns
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
