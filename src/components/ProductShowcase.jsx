import React, { useState } from 'react';
import {
  Star,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Zap,
  FlaskConical,
  ArrowUpRight,
  Search,
  Heart,
  MapPin,
  RefreshCw,
  Scale,
  FileText,
} from 'lucide-react';
import { formatINR } from '../lib/api';
import Interactive360Viewer from './Interactive360Viewer';

const HOTSPOT_COORDS = [
  { top: '26%', left: '28%' },
  { top: '52%', left: '70%' },
  { top: '68%', left: '34%' },
];

export default function ProductShowcase({
  products,
  onAddToCart,
  onBuyNow,
  wishlistIds = [],
  onToggleWishlist,
  onOpenCompare,
}) {
  const activeProducts = products.filter((p) => p.active !== false);
  const [spotlightId, setSpotlightId] = useState(activeProducts[0]?.id || '');
  const [activeHotspot, setActiveHotspot] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [showNutritionBack, setShowNutritionBack] = useState(false);
  const [purchaseMode, setPurchaseMode] = useState('once'); // 'once' | 'sub'
  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const checkPinCode = (e) => {
    e.preventDefault();
    const cleaned = pinCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setPinResult({ ok: false, msg: 'Please enter a valid 6-digit Indian PIN code.' });
      return;
    }
    const deliveryDate = new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    setPinResult({
      ok: true,
      msg: `Express Delivery to ${cleaned} by ${deliveryDate} • FREE COD Available`,
    });
  };

  const spotlight =
    activeProducts.find((p) => p.id === spotlightId) || activeProducts[0];

  const categories = ['All', ...Array.from(new Set(activeProducts.map((p) => p.category)))];

  const filteredProducts = activeProducts.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.subtitle || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const openModal = (product) => {
    setSelectedProduct(product);
    setModalQty(1);
    setShowNutritionBack(false);
  };

  const effectivePrice = (basePrice) =>
    purchaseMode === 'sub' ? Math.round(basePrice * 0.85) : basePrice;

  const addWithPlan = (prod, qty, goCheckout = false) => {
    const finalProd =
      purchaseMode === 'sub'
        ? {
            ...prod,
            name: `${prod.name} (Monthly Refill -15%)`,
            price: effectivePrice(prod.price),
          }
        : prod;
    if (goCheckout) onBuyNow(finalProd, qty);
    else onAddToCart(finalProd, qty);
  };

  if (!activeProducts.length) return null;

  const spotlightIngredients = (spotlight?.ingredients || []).slice(0, 3);

  return (
    <section id="products" className="py-14 sm:py-20 relative bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Interactive 3D Product Stage
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-950">
              Crafted to <span className="gold-gradient-text">Outperform.</span>
            </h2>
          </div>
          <p className="text-zinc-600 max-w-md text-sm sm:text-base leading-relaxed">
            Drag to <strong className="text-zinc-900">rotate 360°</strong>, scroll mouse wheel to{' '}
            <strong className="text-zinc-900">zoom in/out</strong>, or tap any glowing{' '}
            <strong className="text-zinc-900">+ hotspot</strong> to inspect ingredients.
          </p>
        </div>

        {/* INTERACTIVE SPOTLIGHT STAGE WITH 3D TILT + INGREDIENT HOTSPOTS */}
        {spotlight && (
          <div className="glass-card rounded-3xl sm:rounded-[2rem] p-5 sm:p-8 lg:p-10 mb-12 sm:mb-16 relative overflow-hidden bg-white">
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-[110px] opacity-15 transition-colors duration-700"
              style={{ backgroundColor: spotlight.accentColor || '#f59e0b' }}
            />

            {/* Switcher Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 sm:mb-8 no-scrollbar relative z-10 -mx-1 px-1">
              {activeProducts.map((p) => {
                const isActive = p.id === spotlight.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSpotlightId(p.id);
                      setActiveHotspot(0);
                    }}
                    className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shrink-0 ${
                      isActive
                        ? 'bg-zinc-950 text-white shadow-md'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: p.accentColor || '#f59e0b' }}
                    />
                    {p.name.replace(/^MPWJ\s+/i, '')}
                  </button>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-12 gap-7 sm:gap-10 items-center relative z-10">
              {/* Left: 360° Rotatable & Mouse-Zoomable Bottle + Ingredient Hotspots */}
              <div className="lg:col-span-5">
                <Interactive360Viewer
                  key={spotlight.id}
                  src={spotlight.image}
                  alt={spotlight.name}
                  className="rounded-2xl sm:rounded-3xl border border-zinc-200 aspect-[4/4] sm:aspect-[4/5] shadow-2xl"
                >
                  {/* Top Badges */}
                  <div className="absolute top-3.5 left-3.5 flex flex-col gap-2 z-10 pointer-events-none">
                    {spotlight.badge && (
                      <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-zinc-950 text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase shadow">
                        {spotlight.badge}
                      </span>
                    )}
                    {spotlight.compareAtPrice > spotlight.price && (
                      <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[10px] sm:text-[11px] font-extrabold w-fit shadow">
                        SAVE{' '}
                        {Math.round(
                          ((spotlight.compareAtPrice - spotlight.price) /
                            spotlight.compareAtPrice) *
                            100
                        )}
                        %
                      </span>
                    )}
                  </div>

                  {/* Interactive Ingredient Hotspots */}
                  {spotlightIngredients.map((ing, idx) => {
                    const pos = HOTSPOT_COORDS[idx] || HOTSPOT_COORDS[0];
                    const open = activeHotspot === idx;
                    return (
                      <div
                        key={idx}
                        style={{ top: pos.top, left: pos.left }}
                        className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveHotspot(open ? null : idx)}
                          aria-label={`Inspect ${ing.name}`}
                          className="relative w-8 h-8 rounded-full bg-white text-zinc-950 shadow-xl border-2 border-amber-400 flex items-center justify-center hover:scale-110 transition"
                        >
                          <span className="absolute inset-0 rounded-full bg-amber-400 hotspot-ring" />
                          <Plus
                            className={`w-4 h-4 relative z-10 transition-transform ${
                              open ? 'rotate-45 text-amber-600' : ''
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}

                  {/* Active Hotspot Callout Pill */}
                  {activeHotspot !== null && spotlightIngredients[activeHotspot] && (
                    <div className="absolute bottom-28 left-3.5 right-3.5 z-20 p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-amber-200 shadow-xl flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600">
                          Active Hotspot • {spotlightIngredients[activeHotspot].amount}
                        </p>
                        <p className="text-xs sm:text-sm font-extrabold text-zinc-950 truncate">
                          {spotlightIngredients[activeHotspot].name}
                        </p>
                        <p className="text-[11px] text-zinc-600 truncate">
                          {spotlightIngredients[activeHotspot].benefit}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveHotspot(null)}
                        className="p-1.5 rounded-full bg-zinc-100 text-zinc-600 shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Bottom Rating & Stock */}
                  <div className="absolute bottom-3 left-3 right-3 z-10 p-2.5 sm:p-3 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
                      <span className="text-xs sm:text-sm font-extrabold text-zinc-950">
                        {spotlight.rating || 4.9}
                      </span>
                      <span className="text-[11px] text-zinc-500 truncate">
                        ({spotlight.reviewCount || 0} reviews)
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                      {spotlight.stock > 0 ? `${spotlight.stock} in stock` : 'Sold Out'}
                    </span>
                  </div>
                </Interactive360Viewer>
              </div>

              {/* Right: Clinical Breakdown */}
              <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                <div>
                  <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] text-amber-600 mb-1.5">
                    {spotlight.category} • {spotlight.servings}
                  </p>
                  <h3 className="text-2xl sm:text-4xl font-extrabold text-zinc-950 mb-2.5">
                    {spotlight.name}
                  </h3>
                  <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
                    {spotlight.description}
                  </p>
                </div>

                {/* Ingredients Grid */}
                {spotlight.ingredients?.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-zinc-500 mb-2.5">
                      <FlaskConical className="w-4 h-4 text-amber-600" />
                      Active Power Matrix
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2.5 sm:gap-3">
                      {spotlight.ingredients.map((ing, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveHotspot(i < 3 ? i : 0)}
                          className={`text-left p-3 sm:p-3.5 rounded-2xl border transition ${
                            activeHotspot === i
                              ? 'bg-amber-50 border-amber-400 shadow-sm'
                              : 'bg-zinc-50 border-zinc-200/90 hover:border-amber-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs sm:text-sm font-bold text-zinc-900">
                              {ing.name}
                            </span>
                            <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg shrink-0">
                              {ing.amount}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500">{ing.benefit}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Highlights */}
                {spotlight.highlights?.length > 0 && (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {spotlight.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Subscribe & Save Toggle + PIN Delivery Check */}
                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
                      Choose Purchase Plan
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPurchaseMode('once')}
                        className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border transition ${
                          purchaseMode === 'once'
                            ? 'bg-zinc-950 text-white border-zinc-950'
                            : 'bg-white text-zinc-700 border-zinc-200'
                        }`}
                      >
                        One-Time ({formatINR(spotlight.price)})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPurchaseMode('sub')}
                        className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border transition flex items-center justify-center gap-1 ${
                          purchaseMode === 'sub'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-emerald-700 border-emerald-200'
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" /> Save 15%
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={checkPinCode}
                    className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1.5"
                  >
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-600" /> Check Delivery Date
                    </p>
                    <div className="flex gap-1.5">
                      <input
                        maxLength={6}
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        placeholder="Enter 6-digit PIN"
                        className="flex-1 min-w-0 rounded-lg bg-white border border-zinc-300 px-2.5 py-1.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-zinc-950 text-amber-300 text-[11px] font-extrabold shrink-0"
                      >
                        Check
                      </button>
                    </div>
                    {pinResult && (
                      <p
                        className={`text-[10px] font-bold ${
                          pinResult.ok ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {pinResult.msg}
                      </p>
                    )}
                  </form>
                </div>

                {/* Price & Actions */}
                <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-extrabold text-zinc-950">
                        {formatINR(effectivePrice(spotlight.price))}
                      </span>
                      {spotlight.compareAtPrice > effectivePrice(spotlight.price) && (
                        <span className="text-base sm:text-lg text-zinc-400 line-through">
                          {formatINR(spotlight.compareAtPrice)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {purchaseMode === 'sub'
                        ? 'Monthly Auto-Refill • Pause or cancel anytime'
                        : 'Inclusive of all taxes • Ships within 24 hrs'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
                    {onToggleWishlist && (
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(spotlight.id)}
                        title="Save to Wishlist"
                        className="hidden sm:inline-flex p-3.5 rounded-2xl bg-zinc-100 hover:bg-rose-50 border border-zinc-200 transition"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            wishlistIds.includes(spotlight.id)
                              ? 'fill-rose-500 text-rose-500'
                              : 'text-zinc-600'
                          }`}
                        />
                      </button>
                    )}
                    <button
                      disabled={spotlight.stock <= 0}
                      onClick={() => addWithPlan(spotlight, 1, false)}
                      className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-900 font-bold text-xs sm:text-sm transition active:scale-95 disabled:opacity-40"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Cart
                    </button>
                    <button
                      disabled={spotlight.stock <= 0}
                      onClick={() => addWithPlan(spotlight, 1, true)}
                      className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs sm:text-sm transition shadow-lg active:scale-95 disabled:opacity-40"
                    >
                      <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* QUICK-FILTER SEARCH BAR & CATEGORY PILLS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-zinc-950 text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onOpenCompare && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-extrabold transition shrink-0"
              >
                <Scale className="w-3.5 h-3.5 text-amber-600" /> Compare
              </button>
            )}
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs sm:text-sm text-zinc-900 outline-none focus:border-amber-500"
              />
            </div>
          </div>
        </div>

        {/* COMPLETE PRODUCT LINEUP CARDS */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredProducts.map((product) => {
            const discountPct =
              product.compareAtPrice > product.price
                ? Math.round(
                    ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
                  )
                : 0;

            return (
              <div
                key={product.id}
                className="group glass-card rounded-3xl overflow-hidden flex flex-col hover:border-amber-400 transition-all duration-300 hover:-translate-y-1.5 bg-white"
              >
                <div
                  className="relative aspect-[4/4] overflow-hidden bg-zinc-950 cursor-pointer"
                  onClick={() => openModal(product)}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    {product.badge ? (
                      <span className="px-3 py-1 rounded-full bg-white/95 text-[10px] font-extrabold tracking-widest text-zinc-950 uppercase shadow">
                        {product.badge}
                      </span>
                    ) : (
                      <span />
                    )}
                    {discountPct > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shadow">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3.5 right-3.5 flex items-center gap-2">
                    {onToggleWishlist && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(product.id);
                        }}
                        className="p-2.5 rounded-xl bg-white/95 text-zinc-900 shadow-md hover:bg-rose-50 transition"
                        title="Save to Wishlist"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            wishlistIds.includes(product.id)
                              ? 'fill-rose-500 text-rose-500'
                              : ''
                          }`}
                        />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(product);
                      }}
                      className="p-2.5 rounded-xl bg-white/95 text-zinc-950 shadow-md group-hover:bg-amber-400 transition"
                      title="Inspect details"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-2">
                    <span className="font-extrabold uppercase tracking-wider text-amber-600">
                      {product.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-900 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {product.rating || 4.9}
                    </span>
                  </div>

                  <h3
                    onClick={() => openModal(product)}
                    className="text-lg sm:text-xl font-extrabold text-zinc-950 mb-1.5 cursor-pointer group-hover:text-amber-700 transition"
                  >
                    {product.name}
                  </h3>
                  <p className="text-xs text-zinc-500 mb-4 line-clamp-2">
                    {product.subtitle}
                  </p>

                  <div className="mt-auto pt-4 border-t border-zinc-200/80 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-zinc-950">
                          {formatINR(product.price)}
                        </span>
                        {product.compareAtPrice > product.price && (
                          <span className="text-xs text-zinc-400 line-through">
                            {formatINR(product.compareAtPrice)}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-500">{product.servings}</span>
                    </div>

                    <button
                      disabled={product.stock <= 0}
                      onClick={() => onAddToCart(product, 1)}
                      className="px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs transition active:scale-95 flex items-center gap-1.5 disabled:opacity-40 shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {product.stock > 0 ? 'Add' : 'Out'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PRODUCT DEEP-DIVE MODAL WITH ZOOM TOGGLE */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-4xl w-full overflow-hidden max-h-[92dvh] flex flex-col md:grid md:grid-cols-2 border border-zinc-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {!showNutritionBack ? (
              <Interactive360Viewer
                key={selectedProduct.id}
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="h-64 sm:h-80 md:h-auto shrink-0"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedProduct(null);
                  }}
                  className="md:hidden absolute top-3 left-3 z-30 p-2 rounded-full bg-white/95 text-zinc-900 shadow"
                >
                  <X className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowNutritionBack(true);
                  }}
                  className="absolute bottom-3 left-3 z-30 px-3 py-1.5 rounded-xl bg-white/95 text-zinc-950 text-[11px] font-extrabold shadow inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-600" /> Flip to Nutrition Label
                </button>
              </Interactive360Viewer>
            ) : (
              <div className="bg-zinc-50 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-200">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700">
                      FSSAI Supplement Facts
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNutritionBack(false)}
                      className="px-3 py-1 rounded-lg bg-zinc-950 text-amber-300 text-[11px] font-extrabold"
                    >
                      ← Back to 360° Bottle
                    </button>
                  </div>
                  <div className="border-2 border-zinc-950 rounded-xl p-4 bg-white space-y-2 text-xs">
                    <div className="border-b-4 border-zinc-950 pb-2">
                      <p className="text-lg font-extrabold text-zinc-950">Nutrition Facts</p>
                      <p className="text-[11px] text-zinc-600">{selectedProduct.servings}</p>
                    </div>
                    <div className="flex justify-between font-bold border-b border-zinc-200 py-1">
                      <span>Added Sugar</span>
                      <span>0g (0% RDA)</span>
                    </div>
                    {(selectedProduct.ingredients || []).map((ing, i) => (
                      <div key={i} className="flex justify-between border-b border-zinc-100 py-1">
                        <span className="font-semibold text-zinc-900">{ing.name}</span>
                        <span className="font-extrabold text-zinc-950">{ing.amount}</span>
                      </div>
                    ))}
                    <p className="text-[10px] text-zinc-500 pt-2">
                      100% Vegetarian • GMP Certified • Third-Party Lab Tested • Zero Synthetic Fillers
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="p-5 sm:p-8 flex flex-col overflow-y-auto">
              <div className="flex items-start justify-between gap-4 mb-1.5">
                <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
                  {selectedProduct.category}
                </span>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="hidden md:flex p-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mb-1.5">
                {selectedProduct.name}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 mb-4">
                {selectedProduct.subtitle}
              </p>

              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                  {formatINR(selectedProduct.price)}
                </span>
                {selectedProduct.compareAtPrice > selectedProduct.price && (
                  <span className="text-sm sm:text-base text-zinc-400 line-through">
                    {formatINR(selectedProduct.compareAtPrice)}
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> Lab Certified
                </span>
              </div>

              <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                {selectedProduct.description}
              </p>

              {selectedProduct.howToUse && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 mb-4">
                  <p className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider mb-1">
                    How to Use
                  </p>
                  <p className="text-xs text-zinc-800">{selectedProduct.howToUse}</p>
                </div>
              )}

              {selectedProduct.ingredients?.length > 0 && (
                <div className="space-y-2 mb-5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                    Key Ingredients
                  </p>
                  {selectedProduct.ingredients.map((ing, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-zinc-100"
                    >
                      <span className="font-semibold text-zinc-900">{ing.name}</span>
                      <span className="text-amber-700 font-bold">{ing.amount}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-auto pt-4 border-t border-zinc-200 flex items-center gap-3">
                <div className="flex items-center rounded-xl bg-zinc-100 border border-zinc-200">
                  <button
                    onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-zinc-700 hover:text-zinc-950"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-extrabold text-zinc-950">{modalQty}</span>
                  <button
                    onClick={() => setModalQty((q) => q + 1)}
                    className="p-2.5 text-zinc-700 hover:text-zinc-950"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    onAddToCart(selectedProduct, modalQty);
                    setSelectedProduct(null);
                  }}
                  className="flex-1 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs sm:text-sm transition"
                >
                  Add to Cart • {formatINR(selectedProduct.price * modalQty)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
