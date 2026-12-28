import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface Stop {
  id: string;
  label: string;
}

const ROAD_STOPS: Stop[] = [
  { id: 'hero', label: 'Start' },
  { id: 'menu', label: 'Menu' },
  { id: 'tunnel', label: 'Tunnel' },
  { id: 'exploded', label: 'Spotlight' },
  { id: 'track', label: 'Track' },
  { id: 'branches', label: 'Branches' },
];

interface PageRoadProps {
  onNavigate: (id: string) => void;
}

export const PageRoad: React.FC<PageRoadProps> = ({ onNavigate }) => {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      setProgress(ratio);

      let current = 'hero';
      for (const stop of ROAD_STOPS) {
        const el = document.getElementById(stop.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.42) {
            current = stop.id;
          }
        }
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const roadPath =
    'M 22 10 C 38 42, 6 74, 22 106 C 38 138, 6 170, 22 202 C 38 234, 6 266, 22 298';

  return (
    <>
      <aside
        aria-label="Page road navigation"
        className="hidden xl:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3 pointer-events-auto"
      >
        <div className="relative w-11 h-[308px]">
          <svg
            viewBox="0 0 44 308"
            className="w-full h-full overflow-visible"
            fill="none"
          >
            <path
              d={roadPath}
              stroke="#650078"
              strokeWidth="4"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
            <path
              d={roadPath}
              stroke="#08082B"
              strokeWidth="1"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
            <motion.path
              d={roadPath}
              stroke="#F5D600"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: progress }}
            />
          </svg>

          {ROAD_STOPS.map((stop, idx) => {
            const topPct = (idx / (ROAD_STOPS.length - 1)) * 90 + 3.5;
            const isActive = activeId === stop.id;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => onNavigate(stop.id)}
                title={stop.label}
                style={{ top: `${topPct}%` }}
                className="group absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D600] rounded-full cursor-pointer"
              >
                <span
                  className={`block rounded-full transition-all duration-200 border-2 ${
                    isActive
                      ? 'w-3.5 h-3.5 bg-[#F5D600] border-[#FFFFFF] scale-110'
                      : 'w-2.5 h-2.5 bg-[#08082B] border-[#E9E5F0]/60 group-hover:border-[#F5D600]'
                  }`}
                />
                <span
                  className={`pointer-events-none ml-2.5 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap rounded transition-opacity duration-200 ${
                    isActive
                      ? 'opacity-100 bg-[#F5D600] text-[#08082B]'
                      : 'opacity-0 group-hover:opacity-100 bg-[#111111] text-[#FFFFFF] border border-[#650078]'
                  }`}
                >
                  {stop.label}
                </span>
              </button>
            );
          })}
        </div>

        <span className="font-mono-num text-[11px] text-[#E9E5F0]/80 select-none">
          {Math.round(progress * 100)}%
        </span>
      </aside>

      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-[70] pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#F5D600] origin-left transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </>
  );
};
