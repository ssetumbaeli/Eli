import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  animate,
  type MotionValue,
} from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import { MENU_ITEMS, formatUgx } from '../data/menu';
import type { MenuItem } from '../types';

interface ExplodedViewProps {
  onSelectItem: (item: MenuItem) => void;
}

type RingFilter = 'All' | 'Submarines' | 'Rolex' | 'Salads' | 'Sweet & Cold';

const RING_FILTERS: { id: RingFilter; label: string }[] = [
  { id: 'All', label: 'All Highlights' },
  { id: 'Submarines', label: 'Submarines' },
  { id: 'Rolex', label: 'Loaded Rolex' },
  { id: 'Salads', label: 'Fresh Salads' },
  { id: 'Sweet & Cold', label: 'Sweet & Cold' },
];

const FEATURED_ALL_IDS = [
  'sub-1',
  'rolex-8',
  'salad-15',
  'milk-shake',
  'sub-4',
  'rolex-11',
  'salad-16',
  'hotdog-boba',
  'sub-2',
  'rolex-9',
  'salad-20',
  'icecream-cone',
];

function getRingItems(filter: RingFilter, compact: boolean): MenuItem[] {
  if (filter === 'All') {
    const ids = compact ? FEATURED_ALL_IDS.slice(0, 8) : FEATURED_ALL_IDS;
    return ids
      .map((id) => MENU_ITEMS.find((m) => m.id === id))
      .filter((item): item is MenuItem => Boolean(item));
  }
  if (filter === 'Submarines') {
    return MENU_ITEMS.filter((m) => m.category === 'Submarine Combos');
  }
  if (filter === 'Rolex') {
    return MENU_ITEMS.filter((m) => m.category === 'Loaded Rolex');
  }
  if (filter === 'Salads') {
    return MENU_ITEMS.filter((m) => m.category === 'Fresh Salads');
  }
  return MENU_ITEMS.filter(
    (m) => m.category === 'Ice Cream' || m.category === 'Snacks & Drinks'
  );
}

function normalizeAngle(deg: number): number {
  return ((((deg % 360) + 540) % 360) - 180);
}

interface RingCardProps {
  item: MenuItem;
  index: number;
  count: number;
  radius: number;
  cardW: number;
  cardH: number;
  rotation: MotionValue<number>;
  isFront: boolean;
  onCardClick: (index: number, item: MenuItem) => void;
  onCardHover: (hovering: boolean) => void;
}

const RingCard: React.FC<RingCardProps> = ({
  item,
  index,
  count,
  radius,
  cardW,
  cardH,
  rotation,
  isFront,
  onCardClick,
  onCardHover,
}) => {
  const baseAngle = (360 / count) * index;

  // Compute signed relative angle from the viewer [-180, 180]
  const relAngle = useTransform(rotation, (r) => normalizeAngle(baseAngle + r));

  // Transform along a true 3D cylinder face oriented outward
  const transform = useTransform(
    relAngle,
    (rel) => `rotateY(${rel}deg) translateZ(${radius}px)`
  );

  // Depth-of-field blur mirroring the Motion.dev 3D ring: crisp front, soft back
  const filter = useTransform(relAngle, (rel) => {
    const abs = Math.abs(rel);
    const blur = abs <= 26 ? 0 : Math.min(4.8, ((abs - 26) / 154) * 5.2);
    const brightness = 1 - Math.min(0.45, (abs / 180) * 0.45);
    return `blur(${blur.toFixed(2)}px) brightness(${brightness.toFixed(2)})`;
  });

  // Back cards stay subtly visible through the hollow ring
  const opacity = useTransform(relAngle, (rel) => {
    const rad = (rel * Math.PI) / 180;
    const facing = (Math.cos(rad) + 1) / 2;
    return 0.32 + facing * 0.68;
  });

  const zIndex = useTransform(relAngle, (rel) => {
    const rad = (rel * Math.PI) / 180;
    return Math.round(((Math.cos(rad) + 1) / 2) * 100);
  });

  // Hide name & price cleanly before card turns away so text never looks mirrored on the back arc
  const labelOpacity = useTransform(relAngle, (rel) => {
    const abs = Math.abs(rel);
    if (abs <= 58) return 1;
    if (abs >= 82) return 0;
    return 1 - (abs - 58) / 24;
  });

  return (
    <motion.button
      type="button"
      onClick={() => onCardClick(index, item)}
      onMouseEnter={() => onCardHover(true)}
      onMouseLeave={() => onCardHover(false)}
      style={{
        width: `${cardW}px`,
        height: `${cardH}px`,
        marginLeft: `${-cardW / 2}px`,
        marginTop: `${-cardH / 2}px`,
        transform,
        filter,
        opacity,
        zIndex,
        backfaceVisibility: 'visible',
      }}
      className={`group absolute left-1/2 top-1/2 rounded-xl overflow-hidden bg-[#111111] text-left cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D600] shadow-[0_24px_54px_rgba(0,0,0,0.6)] border transition-colors ${
        isFront
          ? 'border-[#F5D600]/85'
          : 'border-[#FFFFFF]/12 hover:border-[#F5D600]/70'
      }`}
    >
      <img
        src={item.image}
        alt={item.name}
        draggable={false}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
      />

      {/* Clean gradient legibility scrim directly over the studio image */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#08082B] via-[#08082B]/40 to-transparent pointer-events-none" />

      {/* Top minimal menu number */}
      {item.number && (
        <motion.span
          style={{ opacity: labelOpacity }}
          className="font-mono-num absolute top-3 left-3 text-[11px] font-bold text-[#F5D600]/95 pointer-events-none"
        >
          #{item.number}
        </motion.span>
      )}

      {/* Dish Name & UGX Price */}
      <motion.div
        style={{ opacity: labelOpacity }}
        className="absolute inset-x-3 bottom-3 pointer-events-none"
      >
        <p className="font-display text-sm sm:text-[15px] font-extrabold text-[#FFFFFF] leading-tight line-clamp-2 drop-shadow-sm">
          {item.name.replace(' + Soda', '')}
        </p>
        <p className="font-mono-num text-xs sm:text-[13px] font-extrabold text-[#F5D600] mt-1 tracking-tight">
          {formatUgx(item.priceUgx)}
        </p>
      </motion.div>
    </motion.button>
  );
};

export const ExplodedView: React.FC<ExplodedViewProps> = ({ onSelectItem }) => {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rotation = useMotionValue(0);
  const spinAnimRef = useRef<ReturnType<typeof animate> | null>(null);

  const [filter, setFilter] = useState<RingFilter>('All');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [frontIndex, setFrontIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1040);

  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastPointerXRef = useRef(0);
  const velocityRef = useRef(0);
  const lastFrontRef = useRef(0);

  const isCompact = stageWidth < 600;
  const items = useMemo(() => getRingItems(filter, isCompact), [filter, isCompact]);
  const count = items.length;
  const stepAngle = 360 / count;

  // Measure available width so the 3D cylinder fits cleanly from mobile to desktop
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStageWidth(el.clientWidth || window.innerWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Exact tangent-circle geometry: NEVER clamp radius below non-overlapping distance
  const { cardW, cardH, radius, perspective, stageHeight } = useMemo(() => {
    const tangentDenom = 2 * Math.tan(Math.PI / count);
    const gapRatio = isCompact ? 0.28 : 0.34; // guaranteed clear gap between adjacent card edges

    const preferredCardW = isCompact ? 128 : stageWidth < 900 ? 156 : 180;
    // On mobile let the outer arc curve gently past stage edges; on desktop keep whole ring comfortably inside
    const targetMaxRadius = isCompact
      ? Math.max(205, stageWidth * 0.56)
      : Math.max(270, stageWidth * 0.43);

    const maxCardWForRing = Math.floor((targetMaxRadius * tangentDenom) / (1 + gapRatio));
    const computedCardW = Math.max(108, Math.min(preferredCardW, Math.max(preferredCardW * 0.85, maxCardWForRing)));
    const computedCardH = Math.round(computedCardW * 1.26);
    const computedGap = Math.max(32, Math.round(computedCardW * gapRatio));

    // Exact cylinder radius so tangent card faces keep a clear open gap around the entire 360° ring
    const minNonOverlapRadius = Math.ceil((computedCardW + computedGap) / tangentDenom);
    const computedRadius = Math.max(Math.round(computedCardW * 1.25), minNonOverlapRadius);

    // Keep perspective >= 3.85 * radius so front and side cards stay cleanly separated around the arc
    const computedPerspective = Math.max(1250, Math.round(computedRadius * 3.85));

    // Size stage height for the true projected front card height plus breathing room
    const frontScale = computedPerspective / (computedPerspective - computedRadius);
    const projectedFrontH = Math.round(computedCardH * frontScale);

    return {
      cardW: computedCardW,
      cardH: computedCardH,
      radius: computedRadius,
      perspective: computedPerspective,
      stageHeight: projectedFrontH + (isCompact ? 68 : 88),
    };
  }, [count, isCompact, stageWidth]);

  // Reset rotation smoothly when changing category filter
  const handleSelectFilter = (next: RingFilter) => {
    if (next === filter) return;
    spinAnimRef.current?.stop();
    velocityRef.current = 0;
    setFilter(next);
    setFrontIndex(0);
    lastFrontRef.current = 0;
    animate(rotation, 0, { duration: 0.55, ease: [0.22, 1, 0.36, 1] });
  };

  // Determine which index faces the camera most closely
  const syncFrontIndex = useCallback(
    (deg: number) => {
      const normalized = ((-deg % 360) + 360) % 360;
      const idx = Math.round(normalized / stepAngle) % count;
      if (idx !== lastFrontRef.current) {
        lastFrontRef.current = idx;
        setFrontIndex(idx);
      }
    },
    [count, stepAngle]
  );

  // Continuous 60fps spin + inertial momentum decay after drag
  useAnimationFrame((_, delta) => {
    const dt = Math.min(delta, 48) / 1000;
    const current = rotation.get();

    if (isDraggingRef.current) {
      syncFrontIndex(current);
      return;
    }

    if (Math.abs(velocityRef.current) > 0.25) {
      const next = current + velocityRef.current * dt;
      rotation.set(next);
      velocityRef.current *= Math.pow(0.08, dt);
      syncFrontIndex(next);
      return;
    }

    if (isPlaying && !isHovered && !prefersReducedMotion) {
      const speedDegPerSec = 10.5;
      const next = current - speedDegPerSec * dt;
      rotation.set(next);
      syncFrontIndex(next);
    } else {
      syncFrontIndex(current);
    }
  });

  // Step forward / backward smoothly by one menu card
  const stepBy = useCallback(
    (dir: -1 | 1) => {
      spinAnimRef.current?.stop();
      velocityRef.current = 0;
      const current = rotation.get();
      const snappedIdx = Math.round(-current / stepAngle);
      const target = -(snappedIdx + dir) * stepAngle;
      spinAnimRef.current = animate(rotation, target, {
        type: 'spring',
        stiffness: 140,
        damping: 22,
        onUpdate: (v) => syncFrontIndex(v),
      });
    },
    [rotation, stepAngle, syncFrontIndex]
  );

  // Clicking a side card smoothly rotates it to the front; clicking the front card opens order customization
  const handleCardClick = useCallback(
    (idx: number, item: MenuItem) => {
      if (dragMovedRef.current) return;
      const rel = normalizeAngle(idx * stepAngle + rotation.get());
      if (Math.abs(rel) <= stepAngle * 0.52) {
        onSelectItem(item);
        return;
      }
      spinAnimRef.current?.stop();
      velocityRef.current = 0;
      const target = rotation.get() - rel;
      spinAnimRef.current = animate(rotation, target, {
        type: 'spring',
        stiffness: 130,
        damping: 22,
        onUpdate: (v) => syncFrontIndex(v),
      });
    },
    [onSelectItem, rotation, stepAngle, syncFrontIndex]
  );

  // Pointer drag-to-spin handlers with gentle velocity inertia
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    spinAnimRef.current?.stop();
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    lastPointerXRef.current = e.clientX;
    velocityRef.current = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerXRef.current;
    lastPointerXRef.current = e.clientX;
    if (Math.abs(dx) > 1.5) dragMovedRef.current = true;
    const degDelta = dx * 0.28;
    rotation.set(rotation.get() + degDelta);
    velocityRef.current = degDelta * 36;
  };

  const endDrag = () => {
    isDraggingRef.current = false;
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 60);
  };

  const activeItem = items[frontIndex] ?? items[0] ?? MENU_ITEMS[0];

  return (
    <section
      id="exploded"
      className="py-20 md:py-28 otg-promo-bg border-y border-[#FFFFFF]/10 overflow-x-clip"
    >
      <LayoutGroup id="menu-spin-ring">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Open Header & Category Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[#FFFFFF]/15">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#F5D600] mb-2">
                Inside Every Order
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#FFFFFF] text-balance">
                Spin the Menu
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#E9E5F0] max-w-xl">
                Drag or let the ring turn to browse dishes, prices, and tap any front plate to customize.
              </p>
            </div>

            <div className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar pb-1 shrink-0">
              {RING_FILTERS.map((tab) => {
                const active = tab.id === filter;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectFilter(tab.id)}
                    className={`relative pb-2 text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#F5D600]'
                        : 'text-[#E9E5F0]/70 hover:text-[#FFFFFF]'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <motion.span
                        layoutId="spin-ring-filter-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#F5D600]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3D Cylindrical Spinning Carousel Stage */}
          <div
            ref={stageRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerLeave={endDrag}
            style={{
              height: `${stageHeight}px`,
              perspective: `${perspective}px`,
              perspectiveOrigin: '50% 36%',
            }}
            className="relative w-full mt-4 sm:mt-8 flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing overflow-hidden"
            aria-label="3D spinning menu carousel"
          >
            {/* Subtle radial stage glow anchored below the ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 bottom-6 h-24 rounded-full bg-[#650078]/35 blur-3xl"
            />

            {/* Individual cards project directly from stage center using individual rotateY + translateZ */}
            <div className="relative w-0 h-0" style={{ transformStyle: 'preserve-3d' }}>
              {items.map((item, idx) => (
                <RingCard
                  key={`${filter}-${item.id}-${idx}`}
                  item={item}
                  index={idx}
                  count={count}
                  radius={radius}
                  cardW={cardW}
                  cardH={cardH}
                  rotation={rotation}
                  isFront={idx === frontIndex}
                  onCardClick={handleCardClick}
                  onCardHover={setIsHovered}
                />
              ))}
            </div>
          </div>

          {/* Open Live Readout & Spin Controls (zero boxy container) */}
          <div className="pt-6 border-t border-[#FFFFFF]/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${filter}-${activeItem.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="flex flex-wrap items-baseline gap-x-4 gap-y-1"
                >
                  <span className="font-mono-num text-xs font-bold text-[#E9E5F0]/65">
                    {activeItem.number ? `No. ${activeItem.number}` : activeItem.category}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-[#FFFFFF]">
                    {activeItem.name}
                  </h3>
                  <span className="font-mono-num text-lg font-extrabold text-[#F5D600]">
                    {formatUgx(activeItem.priceUgx)}
                  </span>
                </motion.div>
              </AnimatePresence>
              <p className="text-xs text-[#E9E5F0]/80 mt-1 line-clamp-1">
                {activeItem.shortNote}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                aria-label="Previous dish"
                onClick={() => stepBy(-1)}
                className="w-10 h-10 rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:border-[#F5D600] hover:text-[#F5D600] transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                aria-label={isPlaying ? 'Pause spin' : 'Resume spin'}
                onClick={() => setIsPlaying((p) => !p)}
                className="w-10 h-10 rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:border-[#F5D600] hover:text-[#F5D600] transition-colors flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                type="button"
                aria-label="Next dish"
                onClick={() => stepBy(1)}
                className="w-10 h-10 rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:border-[#F5D600] hover:text-[#F5D600] transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onSelectItem(activeItem)}
                className="ml-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F5D600] text-[#08082B] text-sm font-extrabold hover:bg-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Order Dish</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </LayoutGroup>
    </section>
  );
};
