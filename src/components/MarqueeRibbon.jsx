import React, { useEffect, useState } from 'react';
import { Flame, Sparkles, Clock } from 'lucide-react';

export function FlashSaleStrip({ text }) {
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 27 * 60 + 48);

  useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 4 * 3600 + 27 * 60 + 48));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="bg-zinc-950 text-white py-2 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-bold">
        <span className="inline-flex items-center gap-1.5 text-amber-300 text-center">
          <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{text}</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] text-amber-300 shrink-0">
          <Clock className="w-3 h-3" />
          {hrs}:{mins}:{secs}
        </span>
      </div>
    </div>
  );
}

const ITEMS = [
  'FSSAI & GMP CERTIFIED',
  '100% LAB-TESTED PURITY',
  'ZERO ADDED SUGAR',
  'KSM-66 ASHWAGANDHA',
  'HIMALAYAN SHILAJIT',
  '15B CFU PROBIOTICS',
  'DESI POWER • MODERN SCIENCE',
  'EXPRESS PAN-INDIA DISPATCH',
];

export default function MarqueeRibbon() {
  return (
    <div className="py-3.5 bg-zinc-950 text-white overflow-hidden border-y border-zinc-900 select-none">
      <div className="animate-mpwj-marquee">
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-4 px-5 text-[11px] sm:text-xs font-extrabold tracking-[0.2em] uppercase text-zinc-200 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
