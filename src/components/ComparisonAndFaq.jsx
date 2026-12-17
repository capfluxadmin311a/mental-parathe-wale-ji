import React, { useState } from 'react';
import { Check, X, ChevronDown, ShieldCheck, HelpCircle } from 'lucide-react';

const COMPARISON_ROWS = [
  { feature: '100% RDA Clinical Dosages + Ayurvedic Synergy', mpwj: true, others: false },
  { feature: 'KSM-66 Ashwagandha & Purified Himalayan Shilajit', mpwj: true, others: false },
  { feature: 'Zero Added Sugar, Zero Synthetic Dyes or Fillers', mpwj: true, others: false },
  { feature: 'Third-Party Batch Lab Testing (FSSAI & GMP)', mpwj: true, others: 'Rarely' },
  { feature: 'Zero-Crash Sustained Energy (L-Theanine Paired)', mpwj: true, others: false },
  { feature: 'Direct Founder Support & Verified Review Replies', mpwj: true, others: false },
];

const FAQS = [
  {
    q: 'Can I take Multi-Vitamin Gold, Thunder Energy Booster, and Immunity Shield together?',
    a: 'Yes! All three formulas are specifically engineered to complement each other without overlapping dosages. Take Multi-Vitamin after breakfast, Thunder Energy pre-workout or at 3 PM, and Immunity & Gut Shield after lunch/dinner.',
  },
  {
    q: 'Are Mental Parathe Wale Ji products 100% vegetarian and lab-tested?',
    a: '100% vegetarian, FSSAI certified, manufactured in GMP-certified Indian facilities, and third-party tested for heavy metals and label accuracy in every single batch.',
  },
  {
    q: 'How fast is shipping and is Cash on Delivery (COD) available?',
    a: 'Orders dispatch within 24 hours and typically deliver in 2–4 business days across India. Both UPI/Card and COD are available at checkout, with FREE express shipping above ₹999.',
  },
  {
    q: 'Will Thunder Energy Booster give me jitters or ruin my sleep?',
    a: 'Not at all. We pair natural caffeine with 200mg L-Theanine and purified Shilajit so you get smooth, calm, laser-sharp stamina for up to 8 hours with zero crash or jitters.',
  },
];

export default function ComparisonAndFaq() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* COMPARISON TABLE */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
              <ShieldCheck className="w-3.5 h-3.5" /> Unmatched Standard
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950">
              Why <span className="gold-gradient-text">Mental Parathe Wale Ji</span> Wins
            </h2>
          </div>

          <div className="glass-card rounded-3xl overflow-hidden bg-white max-w-4xl mx-auto">
            <div className="grid grid-cols-12 bg-zinc-50 border-b border-zinc-200 px-4 sm:px-6 py-4 text-xs font-extrabold uppercase tracking-wider">
              <div className="col-span-6 sm:col-span-7 text-zinc-500">Quality Benchmark</div>
              <div className="col-span-3 sm:col-span-3 text-center text-amber-700">MPWJ</div>
              <div className="col-span-3 sm:col-span-2 text-center text-zinc-400">Others</div>
            </div>
            {COMPARISON_ROWS.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 items-center px-4 sm:px-6 py-3.5 sm:py-4 border-b last:border-b-0 border-zinc-100 hover:bg-amber-50/30 transition"
              >
                <div className="col-span-6 sm:col-span-7 text-xs sm:text-sm font-bold text-zinc-900 pr-2">
                  {row.feature}
                </div>
                <div className="col-span-3 sm:col-span-3 flex justify-center">
                  <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </span>
                </div>
                <div className="col-span-3 sm:col-span-2 flex justify-center">
                  {row.others === false ? (
                    <span className="w-7 h-7 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center">
                      <X className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-zinc-400">{row.others}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* INTERACTIVE FAQ ACCORDION */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
              <HelpCircle className="w-3.5 h-3.5 text-amber-600" /> Quick Answers
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-zinc-950">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={i}
                  className={`rounded-2xl border transition ${
                    open
                      ? 'bg-amber-50/40 border-amber-300 shadow-sm'
                      : 'bg-white border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4"
                  >
                    <span className="text-sm sm:text-base font-extrabold text-zinc-950">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-300 ${
                        open ? 'rotate-180 text-amber-600' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
