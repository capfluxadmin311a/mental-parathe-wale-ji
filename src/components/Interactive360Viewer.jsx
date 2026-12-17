import React, { useState, useRef, useEffect } from 'react';
import { RotateCw, ZoomIn, ZoomOut, RotateCcw, MoveHorizontal } from 'lucide-react';

export default function Interactive360Viewer({
  src,
  alt,
  className = '',
  children,
}) {
  const [angle, setAngle] = useState(0); // 0 to 360 degrees
  const [zoom, setZoom] = useState(1); // 1 to 3
  const [autoSpin, setAutoSpin] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const containerRef = useRef(null);
  const startXRef = useRef(0);
  const startAngleRef = useRef(0);

  // Auto-spin 360 loop
  useEffect(() => {
    if (!autoSpin) return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngle((prev) => (prev + dt * 45) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin]);

  // Attach non-passive wheel listener so mouse wheel zooms image cleanly without scrolling page
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const ox = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
      const oy = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
      setOrigin({ x: ox, y: oy });
      setZoom((prev) => {
        const delta = e.deltaY < 0 ? 0.2 : -0.2;
        return Number(Math.min(3, Math.max(1, prev + delta)).toFixed(2));
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (e) => {
    // Ignore clicks on buttons/inputs inside overlay
    if (e.target.closest('button, input')) return;
    setAutoSpin(false);
    setDragging(true);
    startXRef.current = e.clientX;
    startAngleRef.current = angle;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - startXRef.current;
    const next = (startAngleRef.current + dx * 0.75) % 360;
    setAngle(next < 0 ? next + 360 : next);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const resetView = () => {
    setAutoSpin(false);
    setAngle(0);
    setZoom(1);
    setOrigin({ x: 50, y: 50 });
  };

  const displayAngle = Math.round(((angle % 360) + 360) % 360);
  // Subtle dynamic lighting sheen that shifts with rotation angle
  const sheenPos = ((displayAngle / 360) * 140 - 20).toFixed(1);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ perspective: '1100px', touchAction: 'pan-y' }}
      className={`relative overflow-hidden select-none bg-zinc-950 ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${className}`}
    >
      {/* 3D Rotatable & Zoomable Image Stage */}
      <div
        className="w-full h-full flex items-center justify-center transition-transform duration-75"
        style={{
          transformOrigin: `${origin.x}% ${origin.y}%`,
          transform: `scale(${zoom}) rotateY(${angle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
        {/* Dynamic Studio Specular Sheen during 360 rotation */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
          style={{
            background: `linear-gradient(110deg, transparent ${Number(sheenPos) - 18}%, rgba(255,255,255,0.85) ${sheenPos}%, transparent ${Number(sheenPos) + 18}%)`,
          }}
        />
      </div>

      {/* Top-Right 360° & Mouse Zoom Controls */}
      <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-zinc-200">
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          title="Auto Rotate 360°"
          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 transition ${
            autoSpin
              ? 'bg-zinc-950 text-amber-300'
              : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
          }`}
        >
          <RotateCw className={`w-3.5 h-3.5 ${autoSpin ? 'animate-spin' : ''}`} />
          360°
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Number(Math.min(3, z + 0.35).toFixed(2)))}
          title="Zoom In (or scroll mouse wheel up)"
          className="p-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Number(Math.max(1, z - 0.35).toFixed(2)))}
          title="Zoom Out (or scroll mouse wheel down)"
          className="p-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 transition"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        {(displayAngle !== 0 || zoom > 1 || autoSpin) && (
          <button
            type="button"
            onClick={resetView}
            title="Reset 360° & Zoom"
            className="p-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Interactive 360° Slider + Status Bar */}
      <div className="absolute bottom-14 sm:bottom-16 left-3 right-3 z-20 px-3 py-2 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 flex items-center gap-2.5">
        <MoveHorizontal className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <input
          type="range"
          min={0}
          max={360}
          value={displayAngle}
          onChange={(e) => {
            setAutoSpin(false);
            setAngle(Number(e.target.value));
          }}
          aria-label="Rotate 360 degrees"
          className="flex-1 accent-amber-400 h-1.5 cursor-pointer"
        />
        <span className="text-[10px] font-extrabold text-amber-300 font-mono w-9 text-right shrink-0">
          {displayAngle}°
        </span>
        <span className="text-[10px] font-extrabold text-white bg-white/15 px-1.5 py-0.5 rounded-md font-mono shrink-0">
          {zoom.toFixed(1)}x
        </span>
      </div>

      {/* Extra overlays (badges, hotspots, rating bar) */}
      {children}
    </div>
  );
}
