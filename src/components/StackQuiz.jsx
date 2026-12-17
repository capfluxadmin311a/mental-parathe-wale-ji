import React, { useState } from 'react';
import { Sparkles, ArrowRight, RotateCcw, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../lib/api';

const QUESTIONS = [
  {
    id: 'goal',
    title: 'What is your #1 health goal right now?',
    options: [
      { value: 'energy', label: 'All-Day Energy & Stamina', sub: 'Beat afternoon crashes & crush workouts' },
      { value: 'vitality', label: 'Daily Nutrition & Focus', sub: 'Close diet gaps, reduce daily stress' },
      { value: 'immunity', label: 'Strong Immunity & Gut', sub: 'Better digestion & seasonal defense' },
      { value: 'all', label: 'Total Body Upgrade', sub: 'Energy + Daily Vitamins + Immunity' },
    ],
  },
  {
    id: 'lifestyle',
    title: 'How intense is your daily schedule?',
    options: [
      { value: 'hustle', label: '9-to-9 Work / Business', sub: 'High mental load, long screen hours' },
      { value: 'fitness', label: 'Gym / Active Athlete', sub: 'Heavy training, need fast recovery' },
      { value: 'balanced', label: 'Balanced Everyday Wellness', sub: 'Want consistent mood & immunity' },
    ],
  },
  {
    id: 'caffeine',
    title: 'How do you feel by 4:00 PM most days?',
    options: [
      { value: 'crash', label: 'Drained & Sleepy', sub: 'Need clean energy without coffee jitters' },
      { value: 'bloated', label: 'Heavy / Low Digestion', sub: 'Need gut reset & lighter afternoons' },
      { value: 'stressed', label: 'Mentally Foggy', sub: 'Need sharper focus & calm clarity' },
    ],
  },
];

export default function StackQuiz({ products, bundleDiscountPercent = 18, onAddBundle, onAddToCart }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const handleSelect = (qId, val) => {
    const nextAnswers = { ...answers, [qId]: val };
    setAnswers(nextAnswers);
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      setFinished(true);
    }
  };

  const reset = () => {
    setStep(0);
    setAnswers({});
    setFinished(false);
  };

  // Pick personalized products from store
  const getRecommended = () => {
    const mv = products.find((p) => p.id === 'prod-multivitamin') || products[0];
    const eb = products.find((p) => p.id === 'prod-energy-booster') || products[1];
    const im = products.find((p) => p.id === 'prod-immunity-shield') || products[2];
    const valid = (arr) => arr.filter(Boolean);

    if (answers.goal === 'all') {
      return {
        headline: 'The Complete MPWJ Dominance Trio',
        reason:
          'You want full-spectrum performance—uniting daily micronutrients, clean Himalayan Shilajit stamina, and 15B probiotic gut immunity.',
        items: valid([mv, eb, im]),
      };
    }
    if (answers.goal === 'energy' || answers.caffeine === 'crash') {
      return {
        headline: 'Unstoppable Energy & Focus Duo',
        reason:
          'Pairs Thunder Energy Booster with Daily Multi-Vitamin Gold to eliminate 4 PM crashes and keep stamina peaking all day.',
        items: valid([eb, mv]),
      };
    }
    if (answers.goal === 'immunity' || answers.caffeine === 'bloated') {
      return {
        headline: 'Gut Reset & Daily Shield Duo',
        reason:
          'Combines 15B CFU Probiotics + Giloy with 28 daily vitamins for rock-solid immunity and effortless digestion.',
        items: valid([im, mv]),
      };
    }
    return {
      headline: 'Executive Focus & Vitality Stack',
      reason:
        'Built for high-output schedules with KSM-66 Ashwagandha, Vitamin D3+K2, and zero-crash clean energy.',
      items: valid([mv, eb]),
    };
  };

  const rec = getRecommended();
  const rawTotal = rec.items.reduce((s, p) => s + p.price, 0);
  const isCombo = rec.items.length >= 2;
  const finalTotal = isCombo
    ? Math.round(rawTotal * (1 - bundleDiscountPercent / 100))
    : rawTotal;

  return (
    <section id="quiz" className="py-14 sm:py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] sm:text-xs font-extrabold tracking-widest uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> 30-Second Personalizer
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950">
            Find Your <span className="gold-gradient-text">Perfect Wellness Stack</span>
          </h2>
        </div>

        <div className="glass-card rounded-3xl p-5 sm:p-8 lg:p-10 bg-white">
          {!finished ? (
            <div className="space-y-6">
              {/* Progress */}
              <div className="flex items-center justify-between text-xs font-bold text-zinc-500">
                <span>
                  Question {step + 1} of {QUESTIONS.length}
                </span>
                <span className="text-amber-700">
                  {Math.round(((step + 1) / QUESTIONS.length) * 100)}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300"
                  style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-950 pt-1">
                {QUESTIONS[step].title}
              </h3>

              <div className="grid sm:grid-cols-2 gap-3.5">
                {QUESTIONS[step].options.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleSelect(QUESTIONS[step].id, opt.value)}
                    className="group text-left p-4 sm:p-5 rounded-2xl bg-zinc-50 hover:bg-amber-50 border border-zinc-200 hover:border-amber-400 transition active:scale-[0.99] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm sm:text-base font-extrabold text-zinc-950 group-hover:text-amber-800">
                        {opt.label}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">{opt.sub}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
                  <CheckCircle2 className="w-4 h-4" /> Your Personalized Match
                </span>
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-950"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
                </button>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                  {rec.headline}
                </h3>
                <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">{rec.reason}</p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {rec.items.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center gap-3"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-zinc-950 truncate">{p.name}</p>
                      <p className="text-xs font-bold text-amber-700 mt-0.5">
                        {formatINR(p.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-500 font-semibold">
                    {isCombo
                      ? `Includes ${bundleDiscountPercent}% Personalized Stack Discount`
                      : 'Recommended Pick'}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-zinc-950">
                      {formatINR(finalTotal)}
                    </span>
                    {isCombo && (
                      <span className="text-sm text-zinc-400 line-through">
                        {formatINR(rawTotal)}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() =>
                    isCombo
                      ? onAddBundle(rec.items, bundleDiscountPercent)
                      : onAddToCart(rec.items[0], 1)
                  }
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition flex items-center justify-center gap-2 shadow-lg"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add My Personalized Stack
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
