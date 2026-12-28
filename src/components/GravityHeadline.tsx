import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { ArrowDown, RotateCcw } from 'lucide-react';

interface WordSpec {
  id: string;
  text: string;
  accent?: boolean;
}

const WORDS: WordSpec[] = [
  { id: 'w1', text: 'Freshly' },
  { id: 'w2', text: 'toasted,' },
  { id: 'w3', text: 'wrapped' },
  { id: 'w4', text: 'warm,' },
  { id: 'w5', text: 'On The Go.', accent: true },
];

interface BodyState {
  id: string;
  x: number;
  y: number;
  angle: number;
}

export const GravityHeadline: React.FC = () => {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const measureRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const engineRef = useRef<Matter.Engine | null>(null);
  const bodiesRef = useRef<Map<string, Matter.Body>>(new Map());
  const draggingRef = useRef<{ id: string; body: Matter.Body } | null>(null);

  const [dropped, setDropped] = useState(false);
  const [bodyStates, setBodyStates] = useState<Record<string, BodyState>>({});

  useEffect(() => {
    if (!dropped) return;
    const arena = arenaRef.current;
    if (!arena) return;

    const width = arena.clientWidth || 640;
    const height = arena.clientHeight || 220;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.05, scale: 0.0012 },
    });
    engineRef.current = engine;

    const thickness = 60;
    const walls = [
      Matter.Bodies.rectangle(width / 2, height + thickness / 2, width + 160, thickness, {
        isStatic: true,
        restitution: 0.48,
      }),
      Matter.Bodies.rectangle(-thickness / 2, height / 2, thickness, height * 3, {
        isStatic: true,
      }),
      Matter.Bodies.rectangle(width + thickness / 2, height / 2, thickness, height * 3, {
        isStatic: true,
      }),
      Matter.Bodies.rectangle(width / 2, -thickness * 2, width + 160, thickness, {
        isStatic: true,
      }),
    ];
    Matter.World.add(engine.world, walls);

    const arenaRect = arena.getBoundingClientRect();
    bodiesRef.current.clear();

    WORDS.forEach((word, idx) => {
      const node = measureRefs.current.get(word.id);
      const rect = node?.getBoundingClientRect();
      const w = rect?.width ?? 120;
      const h = rect?.height ?? 52;
      const cx = rect ? rect.left - arenaRect.left + w / 2 : 80 + idx * 90;
      const cy = rect ? rect.top - arenaRect.top + h / 2 : 48;

      const body = Matter.Bodies.rectangle(cx, cy, w, h, {
        restitution: 0.52,
        friction: 0.35,
        frictionAir: 0.012,
        chamfer: { radius: 6 },
        angle: 0,
      });

      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 4.5,
        y: -1.5 - Math.random() * 2.5,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);

      Matter.World.add(engine.world, body);
      bodiesRef.current.set(word.id, body);
    });

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(28, now - last);
      last = now;
      Matter.Engine.update(engine, dt);

      const snapshot: Record<string, BodyState> = {};
      bodiesRef.current.forEach((body, id) => {
        snapshot[id] = {
          id,
          x: body.position.x,
          y: body.position.y,
          angle: body.angle,
        };
      });
      setBodyStates(snapshot);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
      bodiesRef.current.clear();
      engineRef.current = null;
    };
  }, [dropped]);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLSpanElement>,
    id: string
  ) => {
    if (!dropped) {
      setDropped(true);
      return;
    }
    const body = bodiesRef.current.get(id);
    if (!body) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = { id, body };
    Matter.Body.setStatic(body, true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const drag = draggingRef.current;
    const arena = arenaRef.current;
    if (!drag || !arena) return;
    const rect = arena.getBoundingClientRect();
    Matter.Body.setPosition(drag.body, {
      x: Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left)),
      y: Math.max(24, Math.min(rect.height - 24, e.clientY - rect.top)),
    });
    Matter.Body.setVelocity(drag.body, {
      x: (e.movementX || 0) * 0.9,
      y: (e.movementY || 0) * 0.9,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLSpanElement>) => {
    const drag = draggingRef.current;
    if (!drag) return;
    Matter.Body.setStatic(drag.body, false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    draggingRef.current = null;
  };

  return (
    <div className="space-y-3">
      <div
        ref={arenaRef}
        className={`relative min-h-[156px] sm:min-h-[184px] lg:min-h-[200px] select-none transition-colors ${
          dropped ? 'border-b border-[#F5D600]/45 touch-none' : ''
        }`}
      >
        <h1
          aria-label="Freshly toasted, wrapped warm, On The Go."
          className={`font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-extrabold leading-[1.06] tracking-tight flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5 ${
            dropped ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {WORDS.map((word) => (
            <div
              key={word.id}
              ref={(el) => {
                if (el) measureRefs.current.set(word.id, el);
              }}
              onClick={() => setDropped(true)}
              className={`inline-block cursor-grab active:cursor-grabbing transition-transform hover:-translate-y-0.5 ${
                word.accent ? 'text-[#F5D600]' : 'text-[#FFFFFF]'
              }`}
            >
              {word.text}
            </div>
          ))}
        </h1>

        {dropped &&
          WORDS.map((word) => {
            const st = bodyStates[word.id];
            if (!st) return null;
            const rect = measureRefs.current.get(word.id)?.getBoundingClientRect();
            const w = rect?.width ?? 120;
            const h = rect?.height ?? 52;
            return (
              <span
                key={`dyn-${word.id}`}
                onPointerDown={(e) => handlePointerDown(e, word.id)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                style={{
                  width: `${w}px`,
                  height: `${h}px`,
                  transform: `translate3d(${st.x - w / 2}px, ${st.y - h / 2}px, 0) rotate(${st.angle}rad)`,
                }}
                className={`absolute top-0 left-0 font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-extrabold leading-none tracking-tight inline-flex items-center justify-center cursor-grab active:cursor-grabbing will-change-transform ${
                  word.accent ? 'text-[#F5D600]' : 'text-[#FFFFFF]'
                }`}
              >
                {word.text}
              </span>
            );
          })}
      </div>

      <button
        type="button"
        onClick={() => setDropped((d) => !d)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E9E5F0]/80 hover:text-[#F5D600] transition-colors cursor-pointer"
      >
        {dropped ? (
          <>
            <RotateCcw className="w-3.5 h-3.5" />
            Snap headline back
          </>
        ) : (
          <>
            <ArrowDown className="w-3.5 h-3.5" />
            Drop headline with gravity
          </>
        )}
      </button>
    </div>
  );
};
