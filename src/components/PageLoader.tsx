import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import otgLogoArrow from '../assets/otg_logo_arrow.png';
import otgLogoLeft from '../assets/otg_logo_left.png';
import otgLogoRight from '../assets/otg_logo_right.png';

interface PageLoaderProps {
  onComplete: () => void;
}

const FLIGHT_DURATION = 1.7; // continuous boomerang swoop into hover
const VORTEX_START = 1.38; // words glide in gracefully as the boomerang settles into hover
const VORTEX_DURATION = 1.05; // unified vortex lock-in window
const LOCK_START = 1.38; // arrow gently shifts from solo center into exact logo slot in sync with words
const SETTLED_AT = VORTEX_START + VORTEX_DURATION; // exact millisecond words align with the boomerang arrow (2.43s)
const COMB_BAR_COUNT = 10; // alternating interlocking teeth (PowerPoint Comb transition)
const COMB_INDICES = Array.from({ length: COMB_BAR_COUNT }, (_, i) => i);

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const k = clamp01(t);
  return 1 - Math.pow(1 - k, 3);
}

function easeOutQuart(t: number): number {
  const k = clamp01(t);
  return 1 - Math.pow(1 - k, 4);
}

function easeInOutCubic(t: number): number {
  const k = clamp01(t);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'boomerang' | 'vortex' | 'settled'>('boomerang');
  const [exiting, setExiting] = useState(false);
  const [docReady, setDocReady] = useState(
    () => typeof document !== 'undefined' && document.readyState === 'complete'
  );
  const [visible, setVisible] = useState(true);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageWidthRef = useRef(460);
  const elapsedRef = useRef(0);
  const phaseRef = useRef<'boomerang' | 'vortex' | 'settled'>('boomerang');

  // Arrow continuous physics values
  const arrowX = useMotionValue(0);
  const arrowY = useMotionValue(0);
  const arrowRotateZ = useMotionValue(0);
  const arrowRotateY = useMotionValue(0);
  const arrowRotateX = useMotionValue(0);
  const arrowScale = useMotionValue(0.66);
  const arrowOpacity = useMotionValue(0);

  // Left word ("ON THE") continuous vortex values — synced on same clock
  const leftX = useMotionValue(-120);
  const leftY = useMotionValue(0);
  const leftRotate = useMotionValue(-180);
  const leftScale = useMotionValue(0.76);
  const leftOpacity = useMotionValue(0);
  const leftBlur = useMotionValue(8);

  // Right word ("GO") continuous vortex values — mirror-matched to "ON THE"
  const rightX = useMotionValue(120);
  const rightY = useMotionValue(0);
  const rightRotate = useMotionValue(180);
  const rightScale = useMotionValue(0.76);
  const rightOpacity = useMotionValue(0);
  const rightBlur = useMotionValue(8);

  // Unified lockup impact scale/recoil at exact moment words meet the arrow
  const stageScale = useMotionValue(1);
  const stageX = useMotionValue(0);
  const stageTransform = useTransform(
    [stageX, stageScale],
    ([x, s]) => `translate3d(${(x as number).toFixed(2)}px, 0, 0) scale(${(s as number).toFixed(4)})`
  );

  const arrowTransform = useTransform(
    [arrowX, arrowY, arrowRotateZ, arrowRotateY, arrowRotateX, arrowScale],
    ([x, y, rz, ry, rx, s]) =>
      `translate3d(${(x as number).toFixed(2)}px, ${(y as number).toFixed(2)}px, 0) perspective(900px) rotateY(${(ry as number).toFixed(2)}deg) rotateX(${(rx as number).toFixed(2)}deg) rotateZ(${(rz as number).toFixed(2)}deg) scale(${(s as number).toFixed(4)})`
  );

  const leftTransform = useTransform(
    [leftX, leftY, leftRotate, leftScale],
    ([x, y, r, s]) =>
      `translate3d(${(x as number).toFixed(2)}px, ${(y as number).toFixed(2)}px, 0) rotate(${(r as number).toFixed(2)}deg) scale(${(s as number).toFixed(4)})`
  );
  const leftFilter = useTransform(leftBlur, (b) => `blur(${(b as number).toFixed(2)}px)`);

  const rightTransform = useTransform(
    [rightX, rightY, rightRotate, rightScale],
    ([x, y, r, s]) =>
      `translate3d(${(x as number).toFixed(2)}px, ${(y as number).toFixed(2)}px, 0) rotate(${(r as number).toFixed(2)}deg) scale(${(s as number).toFixed(4)})`
  );
  const rightFilter = useTransform(rightBlur, (b) => `blur(${(b as number).toFixed(2)}px)`);

  // Measure logo container so boomerang & word vortex distances match accurately at every viewport size
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      stageWidthRef.current = el.clientWidth || 460;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (docReady) return;
    const onLoad = () => setDocReady(true);
    window.addEventListener('load', onLoad, { once: true });
    const safety = window.setTimeout(() => setDocReady(true), 2400);
    return () => {
      window.removeEventListener('load', onLoad);
      window.clearTimeout(safety);
    };
  }, [docReady]);

  useEffect(() => {
    if (!prefersReducedMotion) return;
    const t = window.setTimeout(() => setExiting(true), 420);
    return () => window.clearTimeout(t);
  }, [prefersReducedMotion]);

  // Unified 60fps loop synchronizing arrow boomerang + hover + both vortex words on one shared midline
  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion || !visible) return;
    const dt = Math.min(delta, 48) / 1000;
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    const w = stageWidthRef.current;
    // Arrow visual center is at 59.5% of the 640px canvas; shift -9.5% while solo to hover dead-center
    const soloCenterOffsetX = -0.095 * w;

    // 1. Arrow boomerang flight envelope
    const u = easeOutCubic(t / FLIGHT_DURATION);
    const orbitDecay = Math.pow(1 - u, 1.55);

    // 2. Shared lock-in blend so arrow glide, hover settle, and word arrival finish together on the exact midline
    const lockBlend = easeInOutCubic((t - LOCK_START) / VORTEX_DURATION);
    const hoverActive = 1 - lockBlend;

    // Continuous figure-8 boomerang path
    const theta = u * Math.PI * 2.9 - Math.PI * 0.65;
    const ampX = w * 0.42;
    const ampY = Math.min(76, w * 0.165);

    const orbitX = Math.sin(theta) * ampX * orbitDecay;
    const orbitY = Math.sin(theta * 2) * ampY * orbitDecay;

    // Gentle shared hover bob that carries the entire logo smoothly into lockup
    const hoverWeight = easeInOutCubic(t / 0.55) * hoverActive;
    const hoverBobY = Math.sin(t * 3.0) * 6 * hoverWeight;
    const hoverTiltZ = Math.cos(t * 2.0) * 2.1 * hoverWeight;

    const baseCenterX = soloCenterOffsetX * (1 - lockBlend);
    const boomerangSpin = -360 * orbitDecay + hoverTiltZ;
    const bankY = Math.cos(theta) * 32 * orbitDecay;
    const bankX = -Math.cos(theta * 2) * 13 * orbitDecay;
    const arcScale = 1 + Math.sin(theta) * 0.1 * orbitDecay - 0.3 * Math.pow(1 - clamp01(t / 0.55), 2);

    arrowX.set(baseCenterX + orbitX);
    arrowY.set(orbitY + hoverBobY);
    arrowRotateZ.set(boomerangSpin);
    arrowRotateY.set(bankY);
    arrowRotateX.set(bankX);
    arrowScale.set(arcScale);
    arrowOpacity.set(easeOutCubic(t / 0.28));

    // 3. Synchronized, symmetrical vortex word convergence aligned to the arrow's exact midline
    const vp = clamp01((t - VORTEX_START) / VORTEX_DURATION);
    if (vp <= 0) {
      leftOpacity.set(0);
      rightOpacity.set(0);
    } else {
      const eased = easeOutQuart(vp);
      const decay = 1 - eased;

      // Clean, disciplined half-turn spiral (no chaotic spinning) sweeping symmetrically inward onto y = 0
      const phi = (1 - eased) * Math.PI * 0.85;
      const radiusX = w * 0.28 * decay;
      const radiusY = Math.min(48, w * 0.105) * decay;

      const wordScale = 0.78 + 0.22 * eased;
      const wordOpacity = easeOutCubic(vp / 0.42);
      const wordBlur = 8 * Math.pow(decay, 1.4);
      // Shared gentle horizontal sway follows the arrow's hover bob so the whole wordmark feels bound together
      const sharedLiftY = hoverBobY * 0.85;

      // Left ("ON THE") spirals inward from upper-left arc tangent right onto (0, 0)
      leftX.set(-radiusX * Math.cos(phi * 0.55) - w * 0.04 * decay);
      leftY.set(-radiusY * Math.sin(phi) + sharedLiftY);
      leftRotate.set(-180 * Math.pow(decay, 1.65) + hoverTiltZ * 0.35);
      leftScale.set(wordScale);
      leftOpacity.set(wordOpacity);
      leftBlur.set(wordBlur);

      // Right ("GO") mirrors exactly from lower-right arc tangent right onto (0, 0)
      rightX.set(radiusX * Math.cos(phi * 0.55) + w * 0.04 * decay);
      rightY.set(radiusY * Math.sin(phi) + sharedLiftY);
      rightRotate.set(180 * Math.pow(decay, 1.65) + hoverTiltZ * 0.35);
      rightScale.set(wordScale);
      rightOpacity.set(wordOpacity);
      rightBlur.set(wordBlur);
    }

    // 4. Tactile impact pop & micro-recoil right as ON THE · > · GO lock together
    const impactElapsed = t - SETTLED_AT;
    if (impactElapsed >= 0 && impactElapsed < 0.72) {
      const env = Math.exp(-impactElapsed * 7.5);
      // Punchy brief zoom pop then smooth elastic settle back to 1.0
      stageScale.set(1 + Math.sin(impactElapsed * 22) * 0.068 * env);
      stageX.set(Math.sin(impactElapsed * 44) * 2.4 * env);
    } else {
      stageScale.set(1);
      stageX.set(0);
    }

    // Advance React phase once per milestone (no per-frame re-renders)
    if (t >= SETTLED_AT && phaseRef.current !== 'settled') {
      phaseRef.current = 'settled';
      setPhase('settled');
    } else if (t >= VORTEX_START && phaseRef.current === 'boomerang') {
      phaseRef.current = 'vortex';
      setPhase('vortex');
    }
  });

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (phase === 'settled' && docReady && !exiting) {
      // Hold slightly longer so the concentric impact ripples radiate cleanly before the comb exit
      const exitTimer = window.setTimeout(() => setExiting(true), 780);
      return () => window.clearTimeout(exitTimer);
    }
  }, [phase, docReady, exiting, prefersReducedMotion]);

  // Unlock scroll slightly early and unmount cleanly right after the comb bars clear the screen
  useEffect(() => {
    if (!exiting) return;
    document.body.style.overflow = '';
    const doneTimer = window.setTimeout(
      () => {
        setVisible(false);
        onComplete();
      },
      prefersReducedMotion ? 320 : 880
    );
    return () => window.clearTimeout(doneTimer);
  }, [exiting, onComplete, prefersReducedMotion]);

  const handleSkip = () => {
    setExiting(true);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="otg-page-loader"
          role="status"
          aria-label="Loading On The Go"
          initial={{ opacity: 1 }}
          animate={
            prefersReducedMotion && exiting
              ? { opacity: 0 }
              : { opacity: 1 }
          }
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={`fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden select-none ${
            exiting ? 'pointer-events-none bg-transparent' : 'bg-[#08082B]'
          }`}
        >
          {/* PowerPoint Comb Exit Bands — 10 interlocking horizontal teeth sliding alternately left & right */}
          {!prefersReducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {COMB_INDICES.map((i) => {
                const isEven = i % 2 === 0;
                const bandTop = (i * 100) / COMB_BAR_COUNT;
                const bandHeight = 100 / COMB_BAR_COUNT + 0.35; // slight overlap prevents hairline seams before sliding
                return (
                  <motion.div
                    key={i}
                    initial={{ x: '0%', opacity: 1 }}
                    animate={
                      exiting
                        ? {
                            x: isEven ? '-106%' : '106%',
                            opacity: [1, 1, 0.25, 0],
                          }
                        : { x: '0%', opacity: 1 }
                    }
                    transition={
                      exiting
                        ? {
                            duration: 0.68,
                            delay: 0.08 + i * 0.022,
                            times: [0, 0.55, 0.85, 1],
                            ease: [0.64, 0, 0.22, 1],
                          }
                        : { duration: 0 }
                    }
                    style={{
                      top: `${bandTop}%`,
                      height: `${bandHeight}%`,
                    }}
                    className={`absolute left-0 right-0 bg-[#08082B] will-change-transform ${
                      exiting
                        ? isEven
                          ? 'border-r-2 border-[#F5D600]/80'
                          : 'border-l-2 border-[#F5D600]/80'
                        : ''
                    }`}
                  >
                    {/* Subtle matching purple undertone across the middle teeth so the comb carries the brand glow */}
                    {i >= 2 && i <= 7 && (
                      <div className="w-full h-full bg-gradient-to-r from-transparent via-[#650078]/18 to-transparent" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Foreground wrapper fades smoothly as the comb teeth begin to part */}
          <motion.div
            animate={
              exiting
                ? { opacity: 0, scale: prefersReducedMotion ? 1 : 0.96 }
                : { opacity: 1, scale: 1 }
            }
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center justify-center w-full"
          >
          {/* Ambient Royal Purple glow breathing softly behind the logo */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: phase === 'vortex' ? 1.16 : phase === 'settled' ? 1.28 : [0.94, 1.06, 0.94],
              opacity: phase === 'settled' ? 0.48 : 0.72,
            }}
            transition={
              phase === 'boomerang'
                ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.7, ease: 'easeOut' }
            }
            className="pointer-events-none absolute w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,#650078_0%,#3B0050_36%,transparent_72%)] blur-2xl"
          />

          {/* Subtle Vortex Energy Rings aligned centered on the lockup stage */}
          {!prefersReducedMotion && (
            <AnimatePresence>
              {phase === 'vortex' && (
                <>
                  <motion.div
                    key="vortex-outer"
                    aria-hidden="true"
                    initial={{ scale: 1.9, rotate: -140, opacity: 0 }}
                    animate={{ scale: 0.62, rotate: 180, opacity: [0, 0.6, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: VORTEX_DURATION, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] rounded-full border-2 border-dashed border-[#F5D600]/60"
                  />
                  <motion.div
                    key="vortex-inner"
                    aria-hidden="true"
                    initial={{ scale: 1.65, rotate: 160, opacity: 0 }}
                    animate={{ scale: 0.5, rotate: -180, opacity: [0, 0.7, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: VORTEX_DURATION * 0.94, ease: [0.22, 1, 0.36, 1], delay: 0.04 }}
                    className="pointer-events-none absolute w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] rounded-full border border-[#E9E5F0]/45"
                  />
                </>
              )}
              {phase === 'settled' && (
                <>
                  {/* Bright core impact flash right behind the arrow lockup */}
                  <motion.div
                    key="impact-flash"
                    aria-hidden="true"
                    initial={{ scale: 0.25, opacity: 0.92 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute w-[220px] h-[220px] rounded-full bg-[radial-gradient(circle,rgba(245,214,0,0.65)_0%,rgba(101,0,120,0.35)_45%,transparent_72%)] blur-md"
                  />
                  {/* Horizontal midline streak shooting outward from impact point */}
                  <motion.div
                    key="impact-streak"
                    aria-hidden="true"
                    initial={{ scaleX: 0.12, opacity: 0.95 }}
                    animate={{ scaleX: 1.85, opacity: 0 }}
                    transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute w-[min(92vw,580px)] h-[2px] bg-gradient-to-r from-transparent via-[#F5D600] to-transparent"
                  />
                  {/* Primary sharp yellow ripple wave */}
                  <motion.div
                    key="ripple-primary"
                    aria-hidden="true"
                    initial={{ scale: 0.26, opacity: 0.95 }}
                    animate={{ scale: 3.1, opacity: 0 }}
                    transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute w-[220px] h-[220px] rounded-full border-2 border-[#F5D600]"
                  />
                  {/* Secondary crisp white echo ripple */}
                  <motion.div
                    key="ripple-secondary"
                    aria-hidden="true"
                    initial={{ scale: 0.22, opacity: 0.75 }}
                    animate={{ scale: 3.7, opacity: 0 }}
                    transition={{ duration: 0.86, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute w-[220px] h-[220px] rounded-full border border-[#FFFFFF]/80"
                  />
                  {/* Deep royal-purple outer shockwave */}
                  <motion.div
                    key="ripple-outer"
                    aria-hidden="true"
                    initial={{ scale: 0.3, opacity: 0.8 }}
                    animate={{ scale: 4.3, opacity: 0 }}
                    transition={{ duration: 0.98, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute w-[220px] h-[220px] rounded-full border-[3px] border-[#650078]"
                  />
                </>
              )}
            </AnimatePresence>
          )}

          {/* Unified Logo Assembly Stage (exact 640:266 ratio so all 3 slices align pixel-perfectly) */}
          <motion.div
            ref={stageRef}
            style={{ transform: prefersReducedMotion ? undefined : stageTransform }}
            className="relative w-[min(86vw,500px)] aspect-[640/266] will-change-transform"
          >
            {prefersReducedMotion ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.32 }}
                className="relative w-full h-full"
              >
                <img
                  src={otgLogoLeft}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                />
                <img
                  src={otgLogoArrow}
                  alt="ON THE GO"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                />
                <img
                  src={otgLogoRight}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                />
              </motion.div>
            ) : (
              <>
                {/* ON THE — smooth mirror-matched vortex glide onto shared midline */}
                <motion.img
                  src={otgLogoLeft}
                  alt="ON THE"
                  draggable={false}
                  style={{
                    transformOrigin: '25.1% 50.2%',
                    transform: leftTransform,
                    opacity: leftOpacity,
                    filter: leftFilter,
                  }}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none will-change-transform"
                />

                {/* GO — smooth mirror-matched vortex glide onto shared midline */}
                <motion.img
                  src={otgLogoRight}
                  alt="GO"
                  draggable={false}
                  style={{
                    transformOrigin: '89% 49.8%',
                    transform: rightTransform,
                    opacity: rightOpacity,
                    filter: rightFilter,
                  }}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none will-change-transform"
                />

                {/* Center Chevron Arrow — continuous boomerang flight & hover synced with words */}
                <motion.img
                  src={otgLogoArrow}
                  alt="ON THE GO arrow"
                  draggable={false}
                  style={{
                    transformOrigin: '59.5% 50%',
                    transform: arrowTransform,
                    opacity: arrowOpacity,
                  }}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none will-change-transform drop-shadow-[0_18px_36px_rgba(101,0,120,0.45)]"
                />
              </>
            )}
          </motion.div>

          {/* Minimal Loading Hairline & Brand Caption */}
          <div className="mt-10 w-44 sm:w-56 flex flex-col items-center gap-3">
            <div className="relative h-[2px] w-full bg-[#FFFFFF]/15 overflow-hidden rounded-full">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{
                  scaleX: prefersReducedMotion
                    ? 1
                    : phase === 'boomerang'
                    ? 0.62
                    : phase === 'vortex'
                    ? 0.94
                    : 1,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.35 : phase === 'boomerang' ? 1.38 : VORTEX_DURATION * 0.9,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full w-full bg-[#F5D600] origin-left"
              />
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === 'settled' ? 1 : 0.72 }}
              transition={{ duration: 0.3 }}
              className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#E9E5F0]/80"
            >
              {phase === 'settled' ? 'Fresh & Ready' : 'Preparing Your Order'}
            </motion.p>
          </div>
          </motion.div>

          <button
            type="button"
            onClick={handleSkip}
            className={`absolute bottom-6 right-6 z-20 text-xs font-semibold text-[#E9E5F0]/60 hover:text-[#F5D600] transition-opacity cursor-pointer ${
              exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
