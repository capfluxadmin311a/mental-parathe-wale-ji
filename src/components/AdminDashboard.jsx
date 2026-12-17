import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Percent,
  MessageSquare,
  Film,
  Settings,
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  X,
  Star,
  Send,
  TrendingUp,
  AlertTriangle,
  Eye,
  EyeOff,
  Save,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  Packed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Shipped: 'bg-purple-50 text-purple-800 border-purple-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export default function AdminDashboard({ store, refreshStore, onExit, notify }) {
  const [tab, setTab] = useState('overview');
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [orderFilter, setOrderFilter] = useState('All');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [reviewFilter, setReviewFilter] = useState('all');

  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: 15,
    minOrder: 500,
    maxDiscount: 400,
    description: '',
    expiresAt: '2027-06-30',
  });

  const [storyForm, setStoryForm] = useState({
    title: '',
    badge: 'NEW DROP',
    caption: '',
    image: '/images/hero-banner.jpg',
    productId: store.products[0]?.id || '',
  });

  const [settingsForm, setSettingsForm] = useState(store.settings);

  // ---- ANALYTICS ----
  const validOrders = store.orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + (o.total || 0), 0);
  const avgOrderValue = validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0;
  const pendingOrders = store.orders.filter((o) => o.status === 'Pending').length;
  const unrepliedReviews = store.reviews.filter((r) => !r.reply?.text).length;
  const lowStockProducts = store.products.filter((p) => p.stock < 20);

  const productSalesMap = {};
  for (const order of validOrders) {
    for (const item of order.items || []) {
      const key = item.productId || item.name;
      if (!productSalesMap[key]) {
        productSalesMap[key] = { name: item.name, units: 0, revenue: 0 };
      }
      productSalesMap[key].units += item.quantity || 1;
      productSalesMap[key].revenue += (item.price || 0) * (item.quantity || 1);
    }
  }
  const topProducts = Object.values(productSalesMap).sort((a, b) => b.revenue - a.revenue);
  const maxProdRev = Math.max(1, ...topProducts.map((p) => p.revenue));

  // ---- HANDLERS ----
  const handleFileUpload = async (file, onUrl) => {
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await api.uploadImage(file);
      onUrl(url);
      notify('Image uploaded successfully!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const openNewProduct = () => {
    setEditingProduct({
      isNew: true,
      name: '',
      subtitle: '',
      category: 'Daily Vitality',
      badge: 'NEW LAUNCH',
      accentColor: '#f59e0b',
      price: 799,
      compareAtPrice: 1199,
      stock: 50,
      servings: '60 Veg Capsules',
      image: '/images/multivitamin.jpg',
      description: '',
      howToUse: 'Take 2 capsules daily after meals with water.',
      highlightsText: '100% Vegetarian & Lab Tested\nZero Artificial Fillers',
      active: true,
    });
  };

  const openEditProduct = (p) => {
    setEditingProduct({
      ...p,
      isNew: false,
      highlightsText: (p.highlights || []).join('\n'),
    });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...editingProduct,
      highlights: (editingProduct.highlightsText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    delete payload.isNew;
    delete payload.highlightsText;

    try {
      if (editingProduct.isNew) {
        await api.createProduct(payload);
        notify('Product created and live on storefront!');
      } else {
        await api.updateProduct(editingProduct.id, payload);
        notify('Product updated live!');
      }
      setEditingProduct(null);
      await refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product from the store?')) return;
    await api.deleteProduct(id);
    notify('Product deleted.');
    await refreshStore();
  };

  const updateOrderStatus = async (id, status) => {
    await api.updateOrderStatus(id, status);
    notify(`Order ${id} marked as ${status}`);
    await refreshStore();
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    try {
      await api.createCoupon(couponForm);
      setCouponForm({
        code: '',
        type: 'percent',
        value: 15,
        minOrder: 500,
        maxDiscount: 400,
        description: '',
        expiresAt: '2027-06-30',
      });
      notify('Discount coupon launched!');
      await refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleCoupon = async (c) => {
    await api.updateCoupon(c.id, { active: !c.active });
    notify(`Coupon ${c.code} ${!c.active ? 'activated' : 'paused'}`);
    await refreshStore();
  };

  const deleteCoupon = async (id) => {
    await api.deleteCoupon(id);
    notify('Coupon removed.');
    await refreshStore();
  };

  const sendReply = async (revId) => {
    const text = (replyDrafts[revId] ?? '').trim();
    if (!text) return;
    await api.replyToReview(revId, text);
    setReplyDrafts((prev) => ({ ...prev, [revId]: '' }));
    notify('Official reply published on storefront!');
    await refreshStore();
  };

  const toggleReviewStatus = async (rev) => {
    const next = rev.status === 'approved' ? 'hidden' : 'approved';
    await api.updateReview(rev.id, { status: next });
    notify(`Review ${next === 'approved' ? 'published' : 'hidden'}`);
    await refreshStore();
  };

  const deleteReview = async (id) => {
    await api.deleteReview(id);
    notify('Review deleted.');
    await refreshStore();
  };

  const createStory = async (e) => {
    e.preventDefault();
    if (!storyForm.title.trim()) return;
    await api.createStory(storyForm);
    setStoryForm({
      title: '',
      badge: 'NEW DROP',
      caption: '',
      image: '/images/hero-banner.jpg',
      productId: store.products[0]?.id || '',
    });
    notify('Story published live to storefront!');
    await refreshStore();
  };

  const toggleStory = async (s) => {
    await api.updateStory(s.id, { active: !s.active });
    await refreshStore();
  };

  const deleteStory = async (id) => {
    await api.deleteStory(id);
    notify('Story removed.');
    await refreshStore();
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    await api.updateSettings(settingsForm);
    notify('Store settings updated live!');
    await refreshStore();
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, badge: store.products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: pendingOrders || null },
    { id: 'offers', label: 'Offers', icon: Percent },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare, badge: unrepliedReviews || null },
    { id: 'stories', label: 'Stories', icon: Film, badge: store.stories.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const filteredOrders =
    orderFilter === 'All'
      ? store.orders
      : store.orders.filter((o) => o.status === orderFilter);

  const filteredReviews = store.reviews.filter((r) => {
    if (reviewFilter === 'unreplied') return !r.reply?.text;
    if (reviewFilter === 'hidden') return r.status !== 'approved';
    return true;
  });

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col lg:flex-row overflow-x-hidden">
      {/* Crisp White Sidebar / Sticky Mobile Topbar */}
      <aside className="sticky top-0 z-30 lg:static lg:w-[270px] lg:min-w-[270px] bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 p-4 sm:p-5 flex flex-col">
        <div className="flex items-center justify-between lg:block mb-3 lg:mb-6 gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-amber-600">
              Command Center
            </p>
            <h1 className="text-base sm:text-lg font-extrabold text-zinc-950 truncate">
              Mental Parathe Wale Ji
            </h1>
          </div>
          <button
            onClick={onExit}
            className="lg:mt-4 lg:w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-xs font-bold text-amber-300 transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar -mx-1 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition shrink-0 ${
                  active
                    ? 'bg-zinc-950 text-white shadow-sm'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : ''}`} />
                  {item.label}
                </span>
                {item.badge ? (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      active
                        ? 'bg-amber-400 text-zinc-950'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto pt-6 border-t border-zinc-200 text-[11px] text-zinc-500">
          All edits sync instantly with the live customer storefront.
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 lg:overflow-y-auto lg:max-h-screen">
        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6 sm:space-y-8 max-w-6xl">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                Business Control Overview
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Live revenue, orders, inventory health, and customer pulse.
              </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-5">
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-sm">
                <p className="text-xs text-zinc-500 font-semibold">Total Revenue</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1.5">
                  {formatINR(totalRevenue)}
                </p>
                <p className="text-[11px] sm:text-xs text-emerald-700 mt-2 flex items-center gap-1 font-bold">
                  <TrendingUp className="w-3.5 h-3.5" /> {validOrders.length} orders
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-sm">
                <p className="text-xs text-zinc-500 font-semibold">Avg. Order Value</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1.5">
                  {formatINR(avgOrderValue)}
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-500 mt-2">
                  {pendingOrders} pending dispatch
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-sm">
                <p className="text-xs text-zinc-500 font-semibold">Active Products</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1.5">
                  {store.products.length}
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-500 mt-2">
                  {lowStockProducts.length > 0 ? (
                    <span className="text-amber-700 font-semibold inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> {lowStockProducts.length} low
                    </span>
                  ) : (
                    'All stock healthy'
                  )}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-sm">
                <p className="text-xs text-zinc-500 font-semibold">Customer Reviews</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1.5">
                  {store.reviews.length}
                </p>
                <p className="text-[11px] sm:text-xs text-amber-700 mt-2 font-bold">
                  {unrepliedReviews} awaiting reply
                </p>
              </div>
            </div>

            {/* Product Revenue + Recent Orders */}
            <div className="grid lg:grid-cols-12 gap-5 sm:gap-6">
              <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-sm space-y-5">
                <h3 className="text-base font-extrabold text-zinc-950">
                  Revenue by Product
                </h3>
                <div className="space-y-4">
                  {topProducts.map((tp, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs gap-2">
                        <span className="font-bold text-zinc-800 truncate">{tp.name}</span>
                        <span className="font-extrabold text-amber-700 shrink-0">
                          {formatINR(tp.revenue)} ({tp.units})
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                          style={{ width: `${(tp.revenue / maxProdRev) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {!topProducts.length && (
                    <p className="text-xs text-zinc-400">No sales recorded yet.</p>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-extrabold text-zinc-950">Recent Orders</h3>
                  <button
                    onClick={() => setTab('orders')}
                    className="text-xs font-bold text-amber-700 hover:underline"
                  >
                    Manage all →
                  </button>
                </div>
                <div className="space-y-3">
                  {store.orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-zinc-950 truncate">
                          {o.id} • {o.customerName}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {o.items?.length || 0} item(s) • {o.paymentMethod}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-zinc-950">
                          {formatINR(o.total)}
                        </p>
                        <span
                          className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            STATUS_BADGE[o.status] || ''
                          }`}
                        >
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                  Products & Inventory Studio
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                  Upload product photos, change pricing, manage stock, or launch new items.
                </p>
              </div>
              <button
                onClick={openNewProduct}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs sm:text-sm transition"
              >
                <Plus className="w-4 h-4" /> Add New Product
              </button>
            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
              {store.products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl overflow-hidden flex flex-col border border-zinc-200 shadow-sm"
                >
                  <div className="relative h-52 bg-zinc-950">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow ${
                        p.active !== false
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-700 text-zinc-200'
                      }`}
                    >
                      {p.active !== false ? 'LIVE' : 'HIDDEN'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-[11px] font-extrabold uppercase text-amber-600">
                      {p.category}
                    </p>
                    <h3 className="text-base font-extrabold text-zinc-950 mt-0.5">{p.name}</h3>
                    <div className="flex items-center justify-between mt-3 text-sm">
                      <div>
                        <span className="font-extrabold text-zinc-950">
                          {formatINR(p.price)}
                        </span>{' '}
                        <span className="text-xs text-zinc-400 line-through">
                          {formatINR(p.compareAtPrice)}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          p.stock < 15 ? 'text-amber-600' : 'text-emerald-700'
                        }`}
                      >
                        Stock: {p.stock}
                      </span>
                    </div>
                    <div className="mt-5 pt-4 border-t border-zinc-100 flex gap-2">
                      <button
                        onClick={() => openEditProduct(p)}
                        className="flex-1 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-900 flex items-center justify-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="px-3.5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Product Editor Modal */}
            {editingProduct && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
                <form
                  onSubmit={saveProduct}
                  className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-8 border border-zinc-200 space-y-4 max-h-[92dvh] overflow-y-auto shadow-2xl"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-extrabold text-zinc-950">
                      {editingProduct.isNew ? 'Launch New Product' : 'Edit Product'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="p-2 rounded-full bg-zinc-100 text-zinc-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Image Upload + Preview */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                    <img
                      src={editingProduct.image}
                      alt="Preview"
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-zinc-200"
                    />
                    <div className="flex-1 min-w-0 space-y-2">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs cursor-pointer hover:bg-zinc-800">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImg ? 'Uploading...' : 'Upload Product Photo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e.target.files?.[0], (url) =>
                              setEditingProduct((prev) => ({ ...prev, image: url }))
                            )
                          }
                        />
                      </label>
                      <input
                        value={editingProduct.image}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, image: e.target.value })
                        }
                        placeholder="Or paste image URL"
                        className="w-full rounded-lg bg-white border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Product Name *
                      </label>
                      <input
                        required
                        value={editingProduct.name}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, name: e.target.value })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Category
                      </label>
                      <input
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, category: e.target.value })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Subtitle / Tagline
                    </label>
                    <input
                      value={editingProduct.subtitle}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, subtitle: e.target.value })
                      }
                      className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, price: e.target.value })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        MRP (₹)
                      </label>
                      <input
                        type="number"
                        value={editingProduct.compareAtPrice}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            compareAtPrice: e.target.value,
                          })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Stock
                      </label>
                      <input
                        type="number"
                        value={editingProduct.stock}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, stock: e.target.value })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Badge (e.g. BESTSELLER)
                      </label>
                      <input
                        value={editingProduct.badge}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, badge: e.target.value })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-700 mb-1">
                        Pack Size / Servings
                      </label>
                      <input
                        value={editingProduct.servings}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, servings: e.target.value })
                        }
                        className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.description}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, description: e.target.value })
                      }
                      className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-700 mb-1">
                      Key Highlights (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={editingProduct.highlightsText}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          highlightsText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-xs text-zinc-900 outline-none"
                    />
                  </div>

                  <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.active !== false}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, active: e.target.checked })
                      }
                      className="accent-amber-600"
                    />
                    Visible on Live Storefront
                  </label>

                  <div className="flex justify-end gap-3 pt-3 border-t border-zinc-200">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="px-5 py-2.5 rounded-xl bg-zinc-100 text-xs font-bold text-zinc-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" /> Save Product
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-6 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                  Orders & Dispatch Pipeline
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                  Update fulfillment status in one click — synced live with customer tracking.
                </p>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {['All', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                      orderFilter === st
                        ? 'bg-zinc-950 text-white'
                        : 'bg-white border border-zinc-200 text-zinc-600'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-extrabold text-amber-700">
                        {order.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          STATUS_BADGE[order.status] || ''
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {new Date(order.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-zinc-950">
                      {order.customerName}{' '}
                      <span className="text-zinc-500 font-normal">({order.phone})</span>
                    </p>
                    <p className="text-xs text-zinc-500">{order.address}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(order.items || []).map((it, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 font-medium"
                        >
                          {it.name} × {it.quantity}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-100 shrink-0">
                    <div className="lg:text-right">
                      <p className="text-lg sm:text-xl font-extrabold text-zinc-950">
                        {formatINR(order.total)}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {order.paymentMethod}
                        {order.couponCode ? ` • ${order.couponCode}` : ''}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="rounded-xl bg-zinc-50 border border-zinc-300 px-3 py-2 text-xs font-bold text-zinc-900 outline-none focus:border-amber-500"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
              {!filteredOrders.length && (
                <p className="text-sm text-zinc-500 py-8 text-center">
                  No orders in this status.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: OFFERS */}
        {tab === 'offers' && (
          <div className="space-y-6 sm:space-y-8 max-w-6xl">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                Discounts, Coupons & Flash Offers
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Launch promo codes, pause campaigns, and control automatic bundle discounts.
              </p>
            </div>

            <form
              onSubmit={createCoupon}
              className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-sm space-y-4"
            >
              <h3 className="text-xs font-extrabold text-amber-700 uppercase tracking-wider">
                Create New Discount Code
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  required
                  value={couponForm.code}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                  }
                  placeholder="Code (e.g. DIWALI25)"
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 uppercase outline-none focus:border-amber-500"
                />
                <select
                  value={couponForm.type}
                  onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                >
                  <option value="percent">% Percentage Off</option>
                  <option value="flat">₹ Flat Amount Off</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                  placeholder="Value (e.g. 20)"
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                />
                <input
                  type="number"
                  value={couponForm.minOrder}
                  onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                  placeholder="Min Order (₹)"
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition"
                >
                  + Launch Code
                </button>
              </div>
              <input
                value={couponForm.description}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, description: e.target.value })
                }
                placeholder="Offer description shown to customers..."
                className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-xs text-zinc-900 outline-none"
              />
            </form>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {store.coupons.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-sm font-extrabold text-amber-800 tracking-wider">
                        {c.code}
                      </span>
                      <span
                        className={`text-[11px] font-extrabold ${
                          c.active ? 'text-emerald-700' : 'text-zinc-400'
                        }`}
                      >
                        {c.active ? 'ACTIVE' : 'PAUSED'}
                      </span>
                    </div>
                    <p className="text-lg font-extrabold text-zinc-950">
                      {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} FLAT OFF`}
                    </p>
                    <p className="text-xs text-zinc-600 mt-1">{c.description}</p>
                    <p className="text-[11px] text-zinc-400 mt-2">
                      Min Order: {formatINR(c.minOrder)} • Used {c.usageCount || 0} times
                    </p>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-zinc-100">
                    <button
                      onClick={() => toggleCoupon(c)}
                      className="flex-1 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-900"
                    >
                      {c.active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      onClick={() => deleteCoupon(c.id)}
                      className="px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: REVIEWS & REPLIES */}
        {tab === 'reviews' && (
          <div className="space-y-6 max-w-5xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                  Reviews & Official Replies
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                  Reply directly as Mental Parathe Wale Ji, moderate visibility, and build trust.
                </p>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: `All (${store.reviews.length})` },
                  { id: 'unreplied', label: `Needs Reply (${unrepliedReviews})` },
                  { id: 'hidden', label: 'Hidden' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setReviewFilter(f.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                      reviewFilter === f.id
                        ? 'bg-zinc-950 text-white'
                        : 'bg-white border border-zinc-200 text-zinc-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredReviews.map((rev) => {
                const prodName =
                  store.products.find((p) => p.id === rev.productId)?.name || 'Product';
                return (
                  <div
                    key={rev.id}
                    className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-extrabold text-zinc-950 text-sm">
                            {rev.customerName}
                          </span>
                          <span className="text-xs text-zinc-400">• {rev.location}</span>
                          <span className="text-xs text-amber-700 font-bold">
                            • {prodName}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 mt-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= rev.rating
                                  ? 'fill-amber-500 text-amber-500'
                                  : 'text-zinc-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleReviewStatus(rev)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                            rev.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-zinc-100 text-zinc-600'
                          }`}
                        >
                          {rev.status === 'approved' ? (
                            <>
                              <Eye className="w-3.5 h-3.5" /> Live
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Hidden
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => deleteReview(rev.id)}
                          className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-zinc-950">{rev.title}</p>
                      <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>

                    {rev.reply?.text && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-zinc-800">
                        <span className="font-extrabold text-amber-800">Your Reply: </span>
                        {rev.reply.text}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2 pt-2">
                      <input
                        value={replyDrafts[rev.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                        }
                        placeholder={
                          rev.reply?.text
                            ? 'Update your official reply...'
                            : 'Write an official reply from Mental Parathe Wale Ji...'
                        }
                        className="flex-1 rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-xs text-zinc-900 outline-none focus:border-amber-500"
                      />
                      <button
                        onClick={() => sendReply(rev.id)}
                        className="px-4 py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" /> Reply
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 6: STORIES */}
        {tab === 'stories' && (
          <div className="space-y-6 sm:space-y-8 max-w-6xl">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                Stories Studio
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Publish interactive Instagram-style stories linked directly to your products.
              </p>
            </div>

            <form
              onSubmit={createStory}
              className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-sm space-y-4"
            >
              <h3 className="text-xs font-extrabold text-amber-700 uppercase tracking-wider">
                Publish New Story
              </h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  value={storyForm.title}
                  onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
                  placeholder="Story Title (e.g. Lab Tour)"
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-amber-500"
                />
                <input
                  value={storyForm.badge}
                  onChange={(e) => setStoryForm({ ...storyForm, badge: e.target.value })}
                  placeholder="Badge (e.g. FLASH DROP)"
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                />
                <select
                  value={storyForm.productId}
                  onChange={(e) => setStoryForm({ ...storyForm, productId: e.target.value })}
                  className="rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                >
                  {store.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      Link: {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                value={storyForm.caption}
                onChange={(e) => setStoryForm({ ...storyForm, caption: e.target.value })}
                placeholder="Story caption text..."
                className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2 text-sm text-zinc-900 outline-none"
              />
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-900 cursor-pointer shrink-0">
                  <Upload className="w-4 h-4 text-amber-600" />
                  {uploadingImg ? 'Uploading...' : 'Upload Story Visual'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileUpload(e.target.files?.[0], (url) =>
                        setStoryForm((prev) => ({ ...prev, image: url }))
                      )
                    }
                  />
                </label>
                <input
                  value={storyForm.image}
                  onChange={(e) => setStoryForm({ ...storyForm, image: e.target.value })}
                  placeholder="Or image URL"
                  className="flex-1 rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-xs text-zinc-700 outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs shrink-0"
                >
                  + Publish Story
                </button>
              </div>
            </form>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {store.stories.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl overflow-hidden border border-zinc-200 shadow-sm flex flex-col"
                >
                  <div className="relative h-48">
                    <img
                      src={s.image}
                      alt={s.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-[10px] font-extrabold text-zinc-950 shadow">
                      {s.badge}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-zinc-950">{s.title}</p>
                      <p className="text-xs text-zinc-500 line-clamp-2 mt-1">{s.caption}</p>
                      <p className="text-[11px] text-zinc-400 mt-2">{s.views || 0} views</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleStory(s)}
                        className="flex-1 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-900"
                      >
                        {s.active !== false ? 'Hide' : 'Show'}
                      </button>
                      <button
                        onClick={() => deleteStory(s.id)}
                        className="px-3 py-2 rounded-xl bg-red-50 text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: SETTINGS */}
        {tab === 'settings' && (
          <form onSubmit={saveSettings} className="space-y-6 max-w-3xl">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                Storefront & Brand Controls
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Customize headlines, announcement bar, bundle discount %, and support contacts live.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-sm space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Brand Name
                  </label>
                  <input
                    value={settingsForm.brandName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, brandName: e.target.value })
                    }
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Tagline
                  </label>
                  <input
                    value={settingsForm.tagline}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, tagline: e.target.value })
                    }
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Hero Main Headline
                </label>
                <input
                  value={settingsForm.heroTitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroTitle: e.target.value })
                  }
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1">
                  Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.heroSubtitle}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })
                  }
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-zinc-700 mb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsForm.announcementEnabled}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        announcementEnabled: e.target.checked,
                      })
                    }
                    className="accent-amber-600"
                  />
                  Show Top Announcement Banner
                </label>
                <input
                  value={settingsForm.announcementText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                  }
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.freeShippingThreshold}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        freeShippingThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Bundle Combo Discount (%)
                  </label>
                  <input
                    type="number"
                    value={settingsForm.bundleDiscountPercent}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        bundleDiscountPercent: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    WhatsApp Support Number
                  </label>
                  <input
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1">
                    Support Email
                  </label>
                  <input
                    value={settingsForm.supportEmail}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, supportEmail: e.target.value })
                    }
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition"
              >
                <Check className="w-4 h-4" /> Save & Publish Settings
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
