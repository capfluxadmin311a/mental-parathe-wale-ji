import React, { useState } from 'react';
import {
  Star,
  MessageSquareHeart,
  BadgeCheck,
  Send,
  X,
  CornerDownRight,
} from 'lucide-react';
import { api } from '../lib/api';

export default function ReviewsSection({ reviews, products, onReviewAdded, notify }) {
  const approvedReviews = reviews.filter((r) => r.status === 'approved');
  const [filterProduct, setFilterProduct] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    productId: products[0]?.id || '',
    customerName: '',
    location: '',
    rating: 5,
    title: '',
    comment: '',
  });

  const filtered =
    filterProduct === 'all'
      ? approvedReviews
      : approvedReviews.filter((r) => r.productId === filterProduct);

  const avgRating = approvedReviews.length
    ? (
        approvedReviews.reduce((acc, r) => acc + r.rating, 0) / approvedReviews.length
      ).toFixed(1)
    : '5.0';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.comment.trim()) return;
    setSubmitting(true);
    try {
      const created = await api.createReview({
        ...form,
        productId: form.productId || products[0]?.id,
      });
      onReviewAdded(created);
      setShowModal(false);
      setForm({
        productId: products[0]?.id || '',
        customerName: '',
        location: '',
        rating: 5,
        title: '',
        comment: '',
      });
      notify('Thank you! Your verified review is now live.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getProductName = (id) =>
    products.find((p) => p.id === id)?.name.replace(/^MPWJ\s+/i, '') || 'Wellness Product';

  return (
    <section id="reviews" className="py-14 sm:py-20 relative bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 sm:gap-10 mb-10 sm:mb-12 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
              <MessageSquareHeart className="w-3.5 h-3.5 text-amber-600" /> Real Voices • Real Results
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-zinc-950">
              Loved by <span className="gold-gradient-text">Hustlers Nationwide</span>
            </h2>
            <p className="text-zinc-600 mt-2.5 text-sm sm:text-base max-w-xl">
              Every review is verified and personally read by the Mental Parathe Wale Ji team —
              complete with direct founder replies.
            </p>
          </div>

          <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-extrabold text-zinc-950">
                  {avgRating}
                </span>
                <span className="text-sm text-zinc-500">/ 5.0</span>
              </div>
              <div className="flex items-center gap-1 my-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <p className="text-xs text-zinc-500">
                Based on {approvedReviews.length} verified reviews
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs sm:text-sm transition shadow-md shrink-0"
            >
              Write a Review
            </button>
          </div>
        </div>

        {/* Product Filter Pills (scrollable on mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-7 no-scrollbar -mx-1 px-1">
          <button
            onClick={() => setFilterProduct('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              filterProduct === 'all'
                ? 'bg-zinc-950 text-white'
                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >
            All Products ({approvedReviews.length})
          </button>
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => setFilterProduct(p.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                filterProduct === p.id
                  ? 'bg-zinc-950 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {p.name.replace(/^MPWJ\s+/i, '')}
            </button>
          ))}
        </div>

        {/* Reviews Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-amber-300 transition bg-white"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= rev.rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-zinc-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 truncate max-w-[155px]">
                    {getProductName(rev.productId)}
                  </span>
                </div>

                <h4 className="text-base font-extrabold text-zinc-950 mb-1.5">{rev.title}</h4>
                <p className="text-sm text-zinc-600 leading-relaxed">{rev.comment}</p>
              </div>

              <div className="space-y-3">
                {/* Official Owner Reply */}
                {rev.reply?.text && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-800 mb-1">
                      <CornerDownRight className="w-3.5 h-3.5" />
                      {rev.reply.author || 'Mental Parathe Wale Ji Team'}
                    </div>
                    <p className="text-xs text-zinc-800 leading-relaxed">
                      {rev.reply.text}
                    </p>
                  </div>
                )}

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-zinc-950 text-amber-300 font-extrabold flex items-center justify-center shrink-0">
                      {rev.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-zinc-950 flex items-center gap-1 truncate">
                        {rev.customerName}
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate">
                        {rev.location || 'India'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] text-zinc-400 shrink-0">
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Write a Review Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-8 border border-zinc-200 shadow-2xl max-h-[92dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-xl font-extrabold text-zinc-950">Share Your Experience</h3>
                <p className="text-xs text-zinc-500">
                  Help fellow customers pick their perfect stack
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Select Product
                </label>
                <select
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Your Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setForm({ ...form, rating: star })}
                      className="p-2 rounded-xl bg-zinc-100 hover:bg-amber-50 transition"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= form.rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-zinc-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="e.g. Rahul Verma"
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                    City
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Delhi"
                    className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Review Headline *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Sum up your experience in one line"
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">
                  Your Review *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="How did it feel? Energy, taste, results..."
                  className="w-full rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-amber-500 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Publishing...' : 'Submit Verified Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
