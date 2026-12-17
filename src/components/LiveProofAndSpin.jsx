import React, { useState, useEffect } from 'react';
import { X, Gift, Sparkles, CheckCircle2, ShoppingBag, Tag } from 'lucide-react';

const LIVE_ORDERS = [
  { name: 'Aarav S.', city: 'Delhi', product: 'MPWJ Daily Multi-Vitamin Gold', ago: '2 mins ago', img: '/images/multivitamin.jpg' },
  { name: 'Priya N.', city: 'Bengaluru', product: 'MPWJ Thunder Energy Booster', ago: '5 mins ago', img: '/images/energy-booster.jpg' },
  { name: 'Rohan K.', city: 'Mumbai', product: 'The Complete Trio Stack', ago: '8 mins ago', img: '/images/hero-banner.jpg' },
  { name: 'Simran G.', city: 'Chandigarh', product: 'MPWJ Immunity & Gut Shield', ago: '11 mins ago', img: '/images/immunity-shield.jpg' },
  { name: 'Vikram M.', city: 'Jaipur', product: 'MPWJ Thunder Energy Booster', ago: '14 mins ago', img: '/images/energy-booster.jpg' },
];

const WHEEL_PRIZES = [
  { label: '20% OFF', code: 'MENTAL20', color: '#09090b', text: '#fbbf24' },
  { label: '10% OFF', code: 'FIRST10', color: '#f59e0b', text: '#09090b' },
  { label: '₹150 OFF', code: 'FLAT150', color: '#059669', text: '#ffffff' },
  { label: '20% OFF', code: 'MENTAL20', color: '#27272a', text: '#fcd34d' },
  { label: '10% OFF', code: 'FIRST10', color: '#ea580c', text: '#ffffff' },
  { label: '₹150 OFF', code: 'FLAT150', color: '#18181b', text: '#34d399' },
];

export default function LiveProofAndSpin({ onApplyPrizeCode, notify }) {
  // Social Proof Toast
  const [proofIdx, setProofIdx] = useState(0);
  const [proofVisible, setProofVisible] = useState(false);
  const [proofDismissed, setProofDismissed] = useState(false);

  // Spin Wheel
  const [wheelOpen, setWheelOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState(null);

  // Exit Intent
  const [exitOpen, setExitOpen] = useState(false);

  useEffect(() => {
    if (proofDismissed) return;
    const initial = setTimeout(() => setProofVisible(true), 6000);
    const cycle = setInterval(() => {
      setProofVisible(false);
      setTimeout(() => {
        setProofIdx((i) => (i + 1) % LIVE_ORDERS.length);
        setProofVisible(true);
      }, 600);
    }, 22000);
    return () => {
      clearTimeout(initial);
      clearInterval(cycle);
    };
  }, [proofDismissed]);

  useEffect(() => {
    const onMouseLeave = (e) => {
      if (e.clientY <= 4 && !sessionStorage.getItem('mpwj_exit_shown')) {
        sessionStorage.setItem('mpwj_exit_shown', '1');
        setExitOpen(true);
      }
    };
    document.addEventListener('mouseleave', onMouseLeave);
    return () => document.removeEventListener('mouseleave', onMouseLeave);
  }, []);

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWonPrize(null);
    const chosenIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const sliceAngle = 360 / WHEEL_PRIZES.length;
    const targetDeg = 360 * 5 + (360 - chosenIdx * sliceAngle - sliceAngle / 2);
    setRotation((prev) => prev + targetDeg);
    setTimeout(() => {
      setSpinning(false);
      setWonPrize(WHEEL_PRIZES[chosenIdx]);
    }, 3600);
  };

  const currentProof = LIVE_ORDERS[proofIdx];

  return (
    <>
      {/* Live Social Proof Toast */}
      {proofVisible && !proofDismissed && (
        <div className="hidden sm:flex fixed bottom-6 left-5 z-40 max-w-xs bg-white/95 backdrop-blur-md border border-zinc-200 rounded-2xl p-3 shadow-2xl items-center gap-3 animate-fade-in">
          <img
            src={currentProof.img}
            alt=""
            className="w-12 h-12 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold text-zinc-950 truncate">
              {currentProof.name} from {currentProof.city}
            </p>
            <p className="text-[11px] text-zinc-600 truncate">
              Ordered <strong>{currentProof.product}</strong>
            </p>
            <p className="text-[10px] text-emerald-700 font-bold mt-0.5">
              ● Verified Purchase • {currentProof.ago}
            </p>
          </div>
          <button
            onClick={() => setProofDismissed(true)}
            className="p-1 rounded-full text-zinc-400 hover:text-zinc-700 self-start"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Spin-to-Win Trigger Pill */}
      <button
        onClick={() => setWheelOpen(true)}
        className="fixed bottom-20 left-4 md:bottom-20 md:right-6 md:left-auto z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-xs shadow-xl border border-amber-400/40 transition active:scale-95"
      >
        <Gift className="w-4 h-4 text-amber-400" />
        <span>Spin &amp; Win</span>
      </button>

      {/* SPIN THE WHEEL MODAL */}
      {wheelOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setWheelOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 border border-zinc-200 shadow-2xl text-center relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setWheelOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Instant Launch Reward
            </span>
            <h3 className="text-2xl font-extrabold text-zinc-950">Spin &amp; Unlock Your Offer</h3>
            <p className="text-xs text-zinc-500 mt-1 mb-5">
              Every spin wins a verified launch discount code!
            </p>

            {/* Pointer + Wheel */}
            <div className="relative w-60 h-60 mx-auto mb-5">
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px] border-t-amber-500 drop-shadow" />
              <div
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning
                    ? 'transform 3.6s cubic-bezier(0.17, 0.67, 0.12, 0.99)'
                    : 'none',
                }}
                className="w-full h-full rounded-full border-4 border-zinc-950 shadow-xl overflow-hidden relative"
              >
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  {WHEEL_PRIZES.map((p, i) => {
                    const angle = (360 / WHEEL_PRIZES.length) * i;
                    const rad1 = ((angle - 90) * Math.PI) / 180;
                    const rad2 = ((angle + 60 - 90) * Math.PI) / 180;
                    const x1 = 100 + 100 * Math.cos(rad1);
                    const y1 = 100 + 100 * Math.sin(rad1);
                    const x2 = 100 + 100 * Math.cos(rad2);
                    const y2 = 100 + 100 * Math.sin(rad2);
                    return (
                      <g key={i}>
                        <path
                          d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                          fill={p.color}
                        />
                        <text
                          x="100"
                          y="38"
                          fill={p.text}
                          fontSize="11"
                          fontWeight="800"
                          textAnchor="middle"
                          transform={`rotate(${angle + 30} 100 100)`}
                        >
                          {p.label}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="100" cy="100" r="18" fill="#ffffff" stroke="#09090b" strokeWidth="4" />
                </svg>
              </div>
            </div>

            {!wonPrize ? (
              <button
                onClick={spinWheel}
                disabled={spinning}
                className="w-full py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm transition disabled:opacity-50"
              >
                {spinning ? 'Spinning...' : 'Spin the Wheel Now'}
              </button>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <p className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> You Won {wonPrize.label}!
                  </p>
                  <p className="text-xl font-extrabold text-zinc-950 tracking-widest mt-0.5">
                    {wonPrize.code}
                  </p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(wonPrize.code).catch(() => {});
                    onApplyPrizeCode?.(wonPrize.code);
                    notify(`Code ${wonPrize.code} copied & ready in your cart!`);
                    setWheelOpen(false);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-zinc-950 text-amber-300 font-extrabold text-sm flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Copy &amp; Use Code
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXIT-INTENT OFFER MODAL */}
      {exitOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setExitOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-7 border border-amber-200 shadow-2xl text-center relative space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setExitOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-zinc-100 text-zinc-600"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
              <Tag className="w-7 h-7 text-amber-600" />
            </div>
            <h3 className="text-2xl font-extrabold text-zinc-950">
              Wait! Don’t Leave Your 20% Off Behind
            </h3>
            <p className="text-sm text-zinc-600">
              Use launch code <strong className="text-zinc-950">MENTAL20</strong> at checkout
              for <strong>20% OFF + FREE Express Shipping</strong> on your first wellness stack.
            </p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText('MENTAL20').catch(() => {});
                notify('MENTAL20 copied! Apply it in your cart.');
                setExitOpen(false);
              }}
              className="w-full py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-amber-300 font-extrabold text-sm"
            >
              Claim 20% Off (MENTAL20)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
