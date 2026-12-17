import React, { useState } from 'react';
import {
  Calendar,
  ShieldCheck,
  Award,
  Search,
  X,
  CheckCircle2,
  Quote,
  FileCheck2,
} from 'lucide-react';

const MILESTONES = [
  {
    week: 'Week 1',
    title: 'Clean Lift & Lighter Digestion',
    metric: '+40% Morning Alertness',
    desc: 'Electrolytes, B-Complex & Shilajit replace sluggish mornings with smooth, crash-free focus while probiotics begin soothing gut flora.',
  },
  {
    week: 'Week 2',
    title: 'Zero Afternoon Slumps',
    metric: '8-Hr Sustained Stamina',
    desc: 'Your body adapts to KSM-66 Ashwagandha and L-Theanine—4 PM brain fog disappears and evening workouts feel noticeably stronger.',
  },
  {
    week: 'Week 4',
    title: 'Deep Immunity & Recovery',
    metric: '100% RDA Micronutrients',
    desc: 'Vitamin D3+K2, Chelated Zinc, Curcumin & Giloy build resilient seasonal immunity, faster post-gym recovery, and deeper sleep quality.',
  },
  {
    week: 'Week 8+',
    title: 'Peak Daily Vitality',
    metric: 'Unstoppable Consistency',
    desc: 'Balanced cortisol, glowing skin/hair nutrition, rock-solid gut health, and steady all-day performance become your new baseline.',
  },
];

const VERIFIED_BATCHES = {
  'MPWJ-2026-A1': {
    product: 'MPWJ Daily Multi-Vitamin Gold',
    mfg: 'Nov 2026',
    exp: 'Oct 2028',
    lab: 'Eurofins Analytical Labs India',
    heavyMetals: 'PASS (Below Detectable Limit)',
    microbial: 'PASS (100% Clean)',
    potency: '101.2% Label Claim Verified',
    fssai: '10021011000842',
  },
  'MPWJ-2026-E2': {
    product: 'MPWJ Thunder Energy Booster',
    mfg: 'Dec 2026',
    exp: 'Nov 2028',
    lab: 'NABL Accredited Clinical Lab',
    heavyMetals: 'PASS (Fulvic Acid >60% Verified)',
    microbial: 'PASS (100% Clean)',
    potency: '100.8% Label Claim Verified',
    fssai: '10021011000842',
  },
  'MPWJ-2026-I3': {
    product: 'MPWJ Immunity & Gut Shield',
    mfg: 'Dec 2026',
    exp: 'Nov 2028',
    lab: 'TUV SUD South Asia Lab',
    heavyMetals: 'PASS (95% Curcuminoids Verified)',
    microbial: 'PASS (15B CFU Viable)',
    potency: '102.0% Label Claim Verified',
    fssai: '10021011000842',
  },
};

export default function TransformationAndStory() {
  const [activeWeek, setActiveWeek] = useState(0);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchInput, setBatchInput] = useState('MPWJ-2026-A1');
  const [batchResult, setBatchResult] = useState(VERIFIED_BATCHES['MPWJ-2026-A1']);
  const [batchError, setBatchError] = useState('');

  const handleVerifyBatch = (e) => {
    e.preventDefault();
    const key = batchInput.trim().toUpperCase();
    if (VERIFIED_BATCHES[key]) {
      setBatchResult(VERIFIED_BATCHES[key]);
      setBatchError('');
    } else {
      setBatchResult(null);
      setBatchError('Batch not found. Try MPWJ-2026-A1, MPWJ-2026-E2, or MPWJ-2026-I3.');
    }
  };

  const current = MILESTONES[activeWeek];

  return (
    <section className="py-14 sm:py-20 bg-zinc-50/70 border-y border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
        {/* 30-DAY TRANSFORMATION TIMELINE */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
                <Calendar className="w-3.5 h-3.5 text-amber-600" /> What To Expect
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950">
                Your <span className="gold-gradient-text">30-Day Vitality Journey</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 max-w-md">
              Real nutrition compounds every week. Tap each milestone to see how your body
              responds with daily consistency.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-8 border border-zinc-200 shadow-sm space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {MILESTONES.map((m, idx) => (
                <button
                  key={m.week}
                  onClick={() => setActiveWeek(idx)}
                  className={`p-3.5 rounded-2xl text-left border transition ${
                    activeWeek === idx
                      ? 'bg-zinc-950 text-white border-zinc-950 shadow-md'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-amber-300'
                  }`}
                >
                  <p
                    className={`text-[10px] font-extrabold uppercase tracking-widest ${
                      activeWeek === idx ? 'text-amber-400' : 'text-zinc-400'
                    }`}
                  >
                    Milestone {idx + 1}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold mt-0.5">{m.week}</p>
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-zinc-950 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
                  {current.metric}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-950">
                  {current.week}: {current.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{current.desc}</p>
              </div>
              <div className="shrink-0 flex items-center gap-2 text-xs font-extrabold text-emerald-700 bg-white px-4 py-2.5 rounded-xl border border-emerald-200 shadow-sm">
                <CheckCircle2 className="w-4 h-4" /> Clinically Formulated
              </div>
            </div>
          </div>
        </div>

        {/* FOUNDER'S STORY & LAB PURITY VERIFIER BANNER */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-zinc-200 shadow-lg grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold uppercase tracking-widest">
              <Award className="w-3.5 h-3.5" /> The Founder’s Promise
            </span>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-zinc-950 leading-tight">
              Built on Honest Indian Heritage. <span className="gold-gradient-text">Backed by Lab Proof.</span>
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              <strong>Mental Parathe Wale Ji</strong> started with a simple obsession: never
              compromise on quality, purity, or boldness. We brought that exact same integrity
              into daily nutrition—cutting out cheap fillers, artificial sugar, and fake claims
              so every scoop and capsule delivers real, measurable strength.
            </p>
            <div className="p-4 rounded-2xl bg-zinc-50 border-l-4 border-amber-500 flex gap-3">
              <Quote className="w-6 h-6 text-amber-500 shrink-0" />
              <p className="text-xs sm:text-sm font-semibold text-zinc-800 italic">
                “If I wouldn’t give a bottle to my own family every morning, it will never carry
                the Mental Parathe Wale Ji name.”
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-zinc-950 text-white rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-amber-400/15 border border-amber-400/30">
                <FileCheck2 className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400">
                  100% Transparency
                </p>
                <h4 className="text-lg font-extrabold text-white">Verify Your Batch Lab Report</h4>
              </div>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Every Mental Parathe Wale Ji batch is third-party lab tested for heavy metals,
              microbial safety, and 100% potency. Enter the batch code printed on your bottle to
              inspect its report.
            </p>
            <button
              onClick={() => setBatchModalOpen(true)}
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs sm:text-sm transition flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" /> Check Batch Certificate
            </button>
          </div>
        </div>
      </div>

      {/* BATCH VERIFIER MODAL */}
      {batchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setBatchModalOpen(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-7 border border-zinc-200 shadow-2xl max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-extrabold text-zinc-950">Batch Authenticity &amp; Lab Report</h3>
                <p className="text-xs text-zinc-500">NABL &amp; FSSAI Verified Purity Registry</p>
              </div>
              <button
                onClick={() => setBatchModalOpen(false)}
                className="p-2 rounded-full bg-zinc-100 text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleVerifyBatch} className="flex gap-2 mb-3">
              <input
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value.toUpperCase())}
                placeholder="e.g. MPWJ-2026-A1"
                className="flex-1 rounded-xl bg-zinc-50 border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 uppercase outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-zinc-950 text-amber-300 font-extrabold text-xs inline-flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" /> Verify
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5 mb-5">
              {Object.keys(VERIFIED_BATCHES).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setBatchInput(code);
                    setBatchResult(VERIFIED_BATCHES[code]);
                    setBatchError('');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[10px] font-extrabold text-amber-800"
                >
                  {code}
                </button>
              ))}
            </div>

            {batchError && <p className="text-xs text-red-600 font-semibold mb-3">{batchError}</p>}

            {batchResult && (
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  100% Authentic &amp; Lab Passed
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-200/70">
                  <div><span className="text-zinc-500 block">Product</span><strong className="text-zinc-950">{batchResult.product}</strong></div>
                  <div><span className="text-zinc-500 block">Testing Lab</span><strong className="text-zinc-950">{batchResult.lab}</strong></div>
                  <div><span className="text-zinc-500 block">Heavy Metals</span><strong className="text-emerald-700">{batchResult.heavyMetals}</strong></div>
                  <div><span className="text-zinc-500 block">Microbial Safety</span><strong className="text-emerald-700">{batchResult.microbial}</strong></div>
                  <div><span className="text-zinc-500 block">Potency Assay</span><strong className="text-zinc-950">{batchResult.potency}</strong></div>
                  <div><span className="text-zinc-500 block">FSSAI Reg.</span><strong className="text-zinc-950">{batchResult.fssai}</strong></div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
