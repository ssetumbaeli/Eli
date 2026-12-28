import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Zap } from 'lucide-react';
import { MENU_ITEMS, formatUgx } from '../data/menu';
import type { MenuItem } from '../types';

interface PhotoTunnelProps {
  onSelectItem: (item: MenuItem) => void;
}

const TUNNEL_ITEMS = MENU_ITEMS.filter((item) =>
  [
    'sub-1',
    'salad-15',
    'rolex-8',
    'milk-shake',
    'sub-4',
    'salad-16',
    'rolex-11',
    'hotdog-boba',
    'sub-5',
    'salad-19',
    'rolex-10',
    'popcorn',
    'sub-7',
    'salad-20',
    'rolex-12',
    'icecream-cone',
  ].includes(item.id)
);

export const PhotoTunnel: React.FC<PhotoTunnelProps> = ({ onSelectItem }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [depth, setDepth] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const spacing = 260;
  const totalDepth = TUNNEL_ITEMS.length * spacing;

  const layouts = useMemo(() => {
    return TUNNEL_ITEMS.map((item, idx) => {
      const angle = (idx * 137.5 * Math.PI) / 180;
      const radiusX = idx % 2 === 0 ? 310 : 250;
      const radiusY = idx % 2 === 0 ? 150 : 180;
      return {
        item,
        x: Math.cos(angle) * radiusX,
        y: Math.sin(angle) * radiusY,
        baseZ: -idx * spacing,
        tiltZ: (idx % 2 === 0 ? -1 : 1) * (2 + (idx % 3)),
      };
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setIsPlaying(false);
      return;
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        setDepth((prev) => (prev + dt * 135 * speed) % totalDepth);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, speed, totalDepth]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.shiftKey) return;
    e.preventDefault();
    setDepth((prev) => (prev + e.deltaY * 1.4 + totalDepth) % totalDepth);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 16, y: -ny * 10 });
  };

  return (
    <section
      id="tunnel"
      className="relative bg-[#08082B] text-[#FFFFFF] py-20 md:py-24 overflow-hidden border-t border-[#FFFFFF]/10"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#F5D600] mb-2">
            Immersive Menu Gallery
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Photo Tunnel
          </h2>
          <p className="mt-2 text-sm text-[#E9E5F0] max-w-xl">
            Move your cursor to steer through our freshly plated dishes. Click any photo to customize and order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 shrink-0 text-xs font-bold">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[#F5D600] hover:text-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 2.4 : 1))}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              speed > 1 ? 'text-[#F5D600]' : 'text-[#E9E5F0] hover:text-[#F5D600]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {speed > 1 ? '2.4x Speed' : 'Fast Cruise'}
          </button>

          <button
            type="button"
            onClick={() => {
              setDepth(0);
              setTilt({ x: 0, y: 0 });
            }}
            className="inline-flex items-center gap-1.5 text-[#E9E5F0] hover:text-[#F5D600] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Full-bleed Open 3D Stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        onWheel={handleWheel}
        className="tunnel-stage relative w-full h-[460px] sm:h-[520px] md:h-[580px] overflow-hidden select-none"
        style={{
          background:
            'radial-gradient(ellipse at center, #650078 0%, #240038 45%, #08082B 82%)',
        }}
      >
        <div
          className="tunnel-world absolute inset-0 flex items-center justify-center"
          style={{
            transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
            transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {layouts.map(({ item, x, y, baseZ, tiltZ }) => {
            let z = ((baseZ + depth) % totalDepth) + 420;
            if (z > 420) z -= totalDepth;
            if (z < -totalDepth + 420) z += totalDepth;

            const normalized = (z - (420 - totalDepth)) / totalDepth;
            const opacity =
              z > 280
                ? Math.max(0, 1 - (z - 280) / 140)
                : z < -2800
                ? Math.max(0, 1 - (-2800 - z) / 1000)
                : Math.min(1, 0.25 + normalized * 0.9);

            if (opacity <= 0.03) return null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                style={{
                  transform: `translate3d(${x}px, ${y}px, ${z}px) rotateZ(${tiltZ}deg)`,
                  opacity,
                  zIndex: Math.round(z + 5000),
                }}
                className="group absolute w-[195px] sm:w-[230px] text-left cursor-pointer focus:outline-none"
              >
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden shadow-2xl">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
                  <span className="text-xs font-bold text-[#FFFFFF] truncate drop-shadow">
                    {item.name}
                  </span>
                  <span className="font-mono-num text-[11px] font-bold text-[#F5D600] shrink-0 drop-shadow">
                    {formatUgx(item.priceUgx).replace('UGX ', '')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
