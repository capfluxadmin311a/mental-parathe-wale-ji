import React from 'react';

const COLORS = ['#f59e0b', '#10b981', '#ea580c', '#18181b', '#fbbf24', '#059669'];

export default function ConfettiBurst() {
  const pieces = Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: `${(i * 3.7) % 100}%`,
    delay: `${(i % 7) * 0.08}s`,
    color: COLORS[i % COLORS.length],
    size: i % 2 === 0 ? 'w-2.5 h-2.5' : 'w-2 h-3.5',
  }));

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden z-20">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.left,
            animationDelay: p.delay,
            backgroundColor: p.color,
          }}
          className={`absolute top-0 rounded-sm confetti-piece ${p.size}`}
        />
      ))}
    </div>
  );
}
