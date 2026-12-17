import React, { useState } from 'react';
import { Sun, Zap, Moon, Activity, Sparkles } from 'lucide-react';

const TIMELINE = [
  {
    hour: '8:00 AM',
    label: 'Morning Kickoff',
    withoutScore: 58,
    withScore: 86,
    withoutText: 'Sluggish wake-up, reaching for sugary chai or coffee.',
    withText: '2 capsules of Multi-Vitamin Gold ignite cellular energy & calm focus.',
    productTip: 'Multi-Vitamin Gold',
  },
  {
    hour: '12:30 PM',
    label: 'Midday Peak',
    withoutScore: 72,
    withScore: 94,
    withoutText: 'Brief caffeine spike followed by restlessness and brain fog.',
    withText: 'KSM-66 Ashwagandha + B-Complex keep cortisol balanced and clarity razor-sharp.',
    productTip: 'Multi-Vitamin + Gut Shield',
  },
  {
    hour: '4:00 PM',
    label: 'The Afternoon Slump',
    withoutScore: 32,
    withScore: 96,
    withoutText: 'Heavy energy crash, yawning at your desk, zero workout motivation.',
    withText: '1 scoop Thunder Energy Booster (Shilajit + L-Theanine) powers clean 8-hr stamina.',
    productTip: 'Thunder Energy Booster',
  },
  {
    hour: '7:30 PM',
    label: 'Gym / Hustle Finish',
    withoutScore: 38,
    withScore: 91,
    withoutText: 'Fatigue sets in early; slow muscle and mental recovery.',
    withText: 'Electrolytes + Ginseng sustain peak output with zero jitters or heart racing.',
    productTip: 'Thunder Energy Booster',
  },
  {
    hour: '10:30 PM',
    label: 'Deep Recovery & Defense',
    withoutScore: 48,
    withScore: 92,
    withoutText: 'Bloating, poor digestion, and restless sleep.',
    withText: 'Immunity & Gut Shield (15B CFU Probiotics + Curcumin) restores gut & overnight immunity.',
    productTip: 'Immunity & Gut Shield',
  },
];

export default function InteractiveEnergySlider() {
  const [step, setStep] = useState(2);
  const current = TIMELINE[step];

  return (
    <section className="py-14 sm:py-20 bg-zinc-50/70 border-y border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
              <Activity className="w-3.5 h-3.5 text-amber-600" /> Interactive 24-Hour Curve
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950">
              Feel the <span className="gold-gradient-text">Zero-Crash Difference</span>
            </h2>
          </div>
          <p className="text-sm text-zinc-600 max-w-md">
            Slide through the day to compare an ordinary caffeine-driven routine against the
            Mental Parathe Wale Ji daily stack.
          </p>
        </div>

        {/* Interactive Slider Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-zinc-200 shadow-lg space-y-7">
          {/* Time Pills */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 no-scrollbar">
            {TIMELINE.map((t, idx) => (
              <button
                key={t.hour}
                onClick={() => setStep(idx)}
                className={`px-3.5 sm:px-5 py-2.5 rounded-2xl text-xs font-extrabold transition shrink-0 ${
                  step === idx
                    ? 'bg-zinc-950 text-amber-300 shadow-md'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                {t.hour}
              </button>
            ))}
          </div>

          {/* Range Slider */}
          <div className="px-1">
            <input
              type="range"
              min={0}
              max={TIMELINE.length - 1}
              step={1}
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-zinc-200 rounded-lg"
            />
          </div>

          {/* Comparison Bars */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                  Without MPWJ
                </span>
                <span className="text-2xl font-extrabold text-zinc-500">
                  {current.withoutScore}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-zinc-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-zinc-400 transition-all duration-500"
                  style={{ width: `${current.withoutScore}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                {current.withoutText}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/70 border-2 border-amber-400 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  With MPWJ Stack
                </span>
                <span className="text-2xl font-extrabold text-emerald-700">
                  {current.withScore}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-amber-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${current.withScore}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm text-zinc-900 font-medium leading-relaxed">
                {current.withText}
              </p>
              <span className="inline-block px-2.5 py-1 rounded-lg bg-zinc-950 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                Powered by: {current.productTip}
              </span>
            </div>
          </div>
        </div>

        {/* Visual Morning / Afternoon / Night Routine Guide */}
        <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              icon: Sun,
              time: 'MORNING • 8:30 AM',
              title: 'Multi-Vitamin Gold',
              desc: '2 veg capsules after breakfast to lock in 28 daily micronutrients & Ashwagandha calm.',
              accent: 'bg-amber-50 text-amber-600 border-amber-200',
            },
            {
              icon: Zap,
              time: 'PRE-WORKOUT / 3 PM',
              title: 'Thunder Energy Booster',
              desc: '1 scoop in chilled water for 8-hour zero-crash stamina powered by Shilajit & electrolytes.',
              accent: 'bg-orange-50 text-orange-600 border-orange-200',
            },
            {
              icon: Moon,
              time: 'AFTER MEALS • NIGHT',
              title: 'Immunity & Gut Shield',
              desc: '2 capsules daily to nourish gut microbiome with 15B probiotics, Giloy & Curcumin.',
              accent: 'bg-emerald-50 text-emerald-600 border-emerald-200',
            },
          ].map((r, i) => {
            const Icon = r.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200 shadow-sm hover:border-amber-300 transition"
              >
                <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center mb-4 ${r.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-[11px] font-extrabold tracking-widest uppercase text-zinc-400">
                  {r.time}
                </p>
                <h3 className="text-lg font-extrabold text-zinc-950 mt-1">{r.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1.5 leading-relaxed">{r.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
