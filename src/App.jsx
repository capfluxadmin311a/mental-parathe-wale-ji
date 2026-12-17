import React, { useState, useEffect, useCallback } from 'react';
import {
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
  Award,
  LayoutDashboard,
  PackageSearch,
  Zap,
  ArrowRight,
  Star,
  CheckCircle2,
  Phone,
  Mail,
  Menu,
  X,
  Heart,
  Languages,
} from 'lucide-react';
import { api, formatINR } from './lib/api';
import { FlashSaleStrip } from './components/MarqueeRibbon';
import { Reveal, AnimatedNumber } from './components/Reveal';
import StoryBar from './components/StoryBar';
import ProductShowcase from './components/ProductShowcase';
import InteractiveEnergySlider from './components/InteractiveEnergySlider';
import TransformationAndStory from './components/TransformationAndStory';
import StackQuiz from './components/StackQuiz';
import ShoppableReels from './components/ShoppableReels';
import BundleBuilder from './components/BundleBuilder';
import ComparisonAndFaq from './components/ComparisonAndFaq';
import ReviewsSection from './components/ReviewsSection';
import CartDrawer from './components/CartDrawer';
import OrderTrackerModal from './components/OrderTrackerModal';
import MobileBottomNav from './components/MobileBottomNav';
import LiveProofAndSpin from './components/LiveProofAndSpin';
import { CompareModal, WishlistDrawer } from './components/CompareAndWishlist';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('store'); // 'store' | 'admin'
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mpwj_wishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [lang, setLang] = useState('en'); // 'en' | 'hi'
  const [showQuickBuy, setShowQuickBuy] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const onScroll = () => setShowQuickBuy(window.scrollY > 560);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleWishlist = (productId) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      localStorage.setItem('mpwj_wishlist', JSON.stringify(next));
      notify(exists ? 'Removed from Wishlist' : 'Saved to Wishlist!');
      return next;
    });
  };

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const data = await api.getStore();
      setStore(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const addToCart = (product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: qty,
        },
      ];
    });
    notify(`Added ${product.name} to your cart!`);
  };

  const buyNow = (product, qty = 1) => {
    addToCart(product, qty);
    setCartOpen(true);
  };

  const addBundleToCart = (chosenProducts, discountPct) => {
    setCart((prev) => {
      const next = [...prev];
      for (const p of chosenProducts) {
        const discountedPrice = Math.round(p.price * (1 - discountPct / 100));
        const idx = next.findIndex((i) => i.productId === p.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({
            productId: p.id,
            name: `${p.name} (Stack -${discountPct}%)`,
            price: discountedPrice,
            image: p.image,
            quantity: 1,
          });
        }
      }
      return next;
    });
    notify(`Power Stack added with ${discountPct}% savings!`);
    setCartOpen(true);
  };

  if (loading || !store) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 animate-pulse shadow-lg" />
        <p className="text-xs sm:text-sm font-bold tracking-widest uppercase text-amber-700 text-center">
          Loading Mental Parathe Wale Ji...
        </p>
      </div>
    );
  }

  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  if (view === 'admin') {
    return (
      <>
        <AdminDashboard
          store={store}
          refreshStore={refreshStore}
          onExit={() => setView('store')}
          notify={notify}
        />
        {toast && (
          <div
            className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[60] px-5 py-3.5 rounded-2xl text-xs font-bold shadow-2xl border flex items-center gap-2 ${
              toast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-zinc-900 border-zinc-800 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{toast.message}</span>
          </div>
        )}
      </>
    );
  }

  const { settings } = store;

  return (
    <div className="min-h-screen bg-white text-zinc-900 mesh-bg pb-16 md:pb-0">
      {/* ALWAYS-FROZEN TOP HEADER (Announcement + Navbar) */}
      <div className="fixed top-0 left-0 right-0 z-50 shadow-sm">
        {settings.announcementEnabled && <FlashSaleStrip text={settings.announcementText} />}

        <header className="bg-white/95 backdrop-blur-xl border-b border-zinc-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 -ml-1 rounded-xl text-zinc-700 hover:bg-zinc-100 active:scale-95 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <a href="#" className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center font-display font-extrabold text-white text-base sm:text-lg shadow-md shadow-amber-500/25 shrink-0">
                M
              </div>
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-extrabold tracking-tight text-zinc-950 leading-none truncate">
                  {settings.brandName}
                </span>
                <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] text-amber-600 mt-0.5 truncate">
                  {settings.tagline}
                </span>
              </div>
            </a>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-widest text-zinc-600">
            <a href="#products" className="hover:text-amber-600 transition">
              Products
            </a>
            <a href="#quiz" className="hover:text-amber-600 transition">
              Stack Quiz
            </a>
            <a href="#bundles" className="hover:text-amber-600 transition">
              Combos
            </a>
            <a href="#reviews" className="hover:text-amber-600 transition">
              Reviews
            </a>
            <button
              onClick={() => setTrackerOpen(true)}
              className="hover:text-amber-600 transition inline-flex items-center gap-1.5"
            >
              <PackageSearch className="w-3.5 h-3.5" /> Track
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
              title="Switch English / Hindi"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-[11px] font-extrabold text-zinc-800 transition"
            >
              <Languages className="w-3.5 h-3.5 text-amber-600" />
              <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
            </button>

            <button
              onClick={() => setWishlistOpen(true)}
              title="Saved Wishlist"
              className="relative p-2 sm:p-2.5 rounded-xl bg-zinc-100 hover:bg-rose-50 border border-zinc-200 text-zinc-800 transition"
            >
              <Heart
                className={`w-4 h-4 ${
                  wishlistIds.length > 0 ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setView('admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-xs font-bold text-zinc-800 transition"
              title="Open Full Business Control Dashboard"
            >
              <LayoutDashboard className="w-4 h-4 text-amber-600" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold text-xs transition shadow-md active:scale-95"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-zinc-200 px-4 py-4 space-y-2 shadow-lg">
            <a
              href="#products"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-zinc-800 hover:bg-zinc-100"
            >
              Shop Products
            </a>
            <a
              href="#quiz"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-zinc-800 hover:bg-zinc-100"
            >
              30-Sec Stack Quiz
            </a>
            <a
              href="#bundles"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-zinc-800 hover:bg-zinc-100"
            >
              Build Combo & Save {settings.bundleDiscountPercent}%
            </a>
            <a
              href="#reviews"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-bold text-zinc-800 hover:bg-zinc-100"
            >
              Customer Reviews
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setTrackerOpen(true);
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold text-zinc-800 hover:bg-zinc-100 flex items-center gap-2"
            >
              <PackageSearch className="w-4 h-4 text-amber-600" /> Track Your Order
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setView('admin');
              }}
              className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold text-amber-700 bg-amber-50 flex items-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4" /> Open Business Dashboard
            </button>
          </div>
        )}
      </header>
      </div>

      {/* Spacer for always-frozen fixed header */}
      <div className={settings.announcementEnabled ? 'h-[100px] sm:h-[104px]' : 'h-[64px]'} />

      {/* CINEMATIC WHITE-EDITORIAL HERO SECTION */}
      <section className="relative pt-8 pb-14 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-7 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-[0.14em] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                {settings.heroBadge}
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-950 leading-[1.08]">
                {lang === 'hi' ? (
                  <>
                    अपनी ऊर्जा को दें <span className="gold-gradient-text">नई ताकत</span>
                  </>
                ) : (
                  <>
                    {settings.heroTitle.split(' ').slice(0, -2).join(' ')}{' '}
                    <span className="gold-gradient-text">
                      {settings.heroTitle.split(' ').slice(-2).join(' ')}
                    </span>
                  </>
                )}
              </h1>

              <p className="text-zinc-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl">
                {lang === 'hi'
                  ? 'मेंटल पराठे वाले जी द्वारा निर्मित 100% लैब-टेस्टेड आयुर्वेदिक और क्लिनिकल न्यूट्रिशन — बिना किसी शुगर या मिलावट के, रोज़ाना दमदार स्टैमिना और इम्युनिटी के लिए।'
                  : settings.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <a
                  href="#products"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold text-sm transition shadow-xl shadow-zinc-900/15 active:scale-95"
                >
                  {lang === 'hi' ? 'प्रोडक्ट्स देखें' : 'Explore Flagship Trio'}{' '}
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </a>
                <a
                  href="#quiz"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-bold text-sm transition active:scale-95"
                >
                  <Zap className="w-4 h-4 text-amber-600" />
                  {lang === 'hi' ? '30 सेकंड स्टैक क्विज़' : 'Take 30s Stack Quiz'}
                </a>
              </div>

              {/* Animated Trust Counters */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-5 border-t border-zinc-200 max-w-lg">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-zinc-950">
                    <AnimatedNumber target={50} suffix="K+" />
                  </p>
                  <p className="text-[11px] sm:text-xs text-zinc-500">Bottles Delivered</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-amber-600 flex items-center gap-1">
                    <AnimatedNumber target={4.9} decimals={1} />{' '}
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  </p>
                  <p className="text-[11px] sm:text-xs text-zinc-500">Verified Rating</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">
                    <AnimatedNumber target={100} suffix="%" />
                  </p>
                  <p className="text-[11px] sm:text-xs text-zinc-500">Lab-Tested Purity</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Showcase */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl sm:rounded-[2.2rem] overflow-hidden border border-zinc-200 shadow-2xl shadow-zinc-900/10">
                <img
                  src="/images/hero-banner.jpg"
                  alt="Mental Parathe Wale Ji Flagship Wellness Trio"
                  className="w-full h-[270px] sm:h-[420px] lg:h-[480px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 p-3.5 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-white/60 shadow-lg flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-amber-600">
                      The Complete Wellness Trio
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-zinc-950 truncate">
                      Multi-Vitamin • Thunder Energy • Immunity Shield
                    </p>
                  </div>
                  <a
                    href="#bundles"
                    className="shrink-0 px-3.5 py-2 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs hover:bg-zinc-800 transition"
                  >
                    Save {settings.bundleDiscountPercent}%
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE STORIES STRIP */}
      <StoryBar
        stories={store.stories}
        products={store.products}
        onShopProduct={(prod) => buyNow(prod, 1)}
      />

      {/* TRUST PILLARS */}
      <section className="py-6 border-b border-zinc-200/80 bg-zinc-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: ShieldCheck, title: 'FSSAI & GMP Certified', sub: 'Batch-wise third-party tested' },
            { icon: Zap, title: 'Zero Sugar • Zero Fillers', sub: 'Pure bioavailable actives' },
            { icon: Truck, title: 'Express Pan-India Delivery', sub: `Free above ₹${settings.freeShippingThreshold}` },
            { icon: Award, title: 'Direct Founder Support', sub: 'Real replies on every review' },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-zinc-200/80 shadow-sm"
              >
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-zinc-900">{item.title}</p>
                  <p className="text-[11px] text-zinc-500">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FLAGSHIP 3D PRODUCT SHOWCASE WITH HOTSPOTS, PIN CHECK, SUBSCRIBE & SAVE */}
      <Reveal>
        <ProductShowcase
          products={store.products}
          onAddToCart={addToCart}
          onBuyNow={buyNow}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onOpenCompare={() => setCompareOpen(true)}
        />
      </Reveal>

      {/* 24-HOUR ENERGY CURVE SLIDER & ROUTINE GUIDE */}
      <Reveal>
        <InteractiveEnergySlider />
      </Reveal>

      {/* 30-DAY TRANSFORMATION TIMELINE, FOUNDER STORY & BATCH LAB VERIFIER */}
      <Reveal>
        <TransformationAndStory />
      </Reveal>

      {/* 30-SECOND PERSONALIZED STACK QUIZ */}
      <Reveal>
        <StackQuiz
          products={store.products}
          bundleDiscountPercent={settings.bundleDiscountPercent}
          onAddBundle={addBundleToCart}
          onAddToCart={addToCart}
        />
      </Reveal>

      {/* SHOPPABLE VERTICAL REELS STRIP */}
      <Reveal>
        <ShoppableReels
          products={store.products}
          onShopProduct={(prod) => buyNow(prod, 1)}
        />
      </Reveal>

      {/* INTERACTIVE BUNDLE BUILDER */}
      <Reveal>
        <BundleBuilder
          products={store.products}
          bundleDiscountPercent={settings.bundleDiscountPercent}
          onAddBundle={addBundleToCart}
        />
      </Reveal>

      {/* MPWJ VS OTHERS COMPARISON + FAQ ACCORDION */}
      <Reveal>
        <ComparisonAndFaq />
      </Reveal>

      {/* VERIFIED REVIEWS & OWNER REPLIES */}
      <Reveal>
        <ReviewsSection
          reviews={store.reviews}
          products={store.products}
          onReviewAdded={() => refreshStore()}
          notify={notify}
        />
      </Reveal>

      {/* CLEAN WHITE FOOTER */}
      <footer className="border-t border-zinc-200 bg-zinc-50 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
          <div className="sm:col-span-2 space-y-3">
            <h3 className="text-xl font-extrabold text-zinc-950">{settings.brandName}</h3>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              {settings.tagline}
            </p>
            <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
              Reinventing daily Indian nutrition with clinical-grade vitamins, Himalayan
              energy boosters, and Ayurvedic immunity formulas.
            </p>
          </div>
          <div className="space-y-2.5 text-sm">
            <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 mb-3">
              Quick Links
            </p>
            <a href="#products" className="block text-zinc-700 hover:text-amber-600 font-medium">
              Shop Products
            </a>
            <a href="#quiz" className="block text-zinc-700 hover:text-amber-600 font-medium">
              Find Your Stack Quiz
            </a>
            <a href="#bundles" className="block text-zinc-700 hover:text-amber-600 font-medium">
              Build Power Stack
            </a>
            <button
              onClick={() => setTrackerOpen(true)}
              className="block text-zinc-700 hover:text-amber-600 font-medium"
            >
              Track Your Order
            </button>
            <button
              onClick={() => setView('admin')}
              className="block text-amber-700 font-bold hover:underline"
            >
              Business Control Dashboard →
            </button>
          </div>
          <div className="space-y-2.5 text-sm">
            <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 mb-3">
              Direct Concierge
            </p>
            <p className="flex items-center gap-2 text-zinc-700">
              <Phone className="w-4 h-4 text-amber-600 shrink-0" /> {settings.whatsappNumber}
            </p>
            <p className="flex items-center gap-2 text-zinc-700 break-all">
              <Mail className="w-4 h-4 text-amber-600 shrink-0" /> {settings.supportEmail}
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-zinc-200 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <p>Crafted for unstoppable vitality.</p>
        </div>
      </footer>

      {/* STICKY FLOATING QUICK-BUY BAR ON DESKTOP SCROLL */}
      {showQuickBuy && store.products[0] && (
        <div className="hidden lg:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-white/95 backdrop-blur-xl border border-zinc-200 rounded-full px-4 py-2 shadow-2xl items-center gap-4">
          <img
            src={store.products[0].image}
            alt=""
            className="w-9 h-9 rounded-full object-cover"
          />
          <div>
            <p className="text-xs font-extrabold text-zinc-950 leading-none">
              {store.products[0].name}
            </p>
            <p className="text-[11px] font-bold text-amber-700 mt-0.5">
              {formatINR(store.products[0].price)} • Free Express Shipping
            </p>
          </div>
          <button
            onClick={() => buyNow(store.products[0], 1)}
            className="px-4 py-2 rounded-full bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs transition"
          >
            Quick Buy
          </button>
        </div>
      )}

      {/* LIVE SOCIAL PROOF, SPIN-TO-WIN WHEEL & EXIT-INTENT OFFER */}
      <LiveProofAndSpin notify={notify} />

      {/* NATIVE MOBILE BOTTOM BAR & FLOATING WHATSAPP */}
      <MobileBottomNav
        cartCount={cartCount}
        whatsappNumber={settings.whatsappNumber}
        onOpenCart={() => setCartOpen(true)}
        onOpenTracker={() => setTrackerOpen(true)}
      />

      {/* MODALS & DRAWERS */}
      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        products={store.products}
        onAddToCart={addToCart}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlistIds}
        products={store.products}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
      />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        coupons={store.coupons}
        freeShippingThreshold={settings.freeShippingThreshold}
        onOrderPlaced={() => refreshStore()}
        notify={notify}
      />

      <OrderTrackerModal open={trackerOpen} onClose={() => setTrackerOpen(false)} />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-[60] px-5 py-3.5 rounded-2xl text-xs font-bold shadow-2xl border flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-zinc-950 border-zinc-800 text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
