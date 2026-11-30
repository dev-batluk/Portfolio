import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { HERO_COPY } from '../config/site';
import { DoubleArrowDown } from './Icons';
import { Magnetic } from './Magnetic';

interface HeroProps {
  onGatherChange: (active: boolean) => void;
}

interface FloatProfile {
  dur: string;
  delay: string;
  yMin: string;
  yMax: string;
  xMid: string;
  rotA: string;
  rotB: string;
}

// 11 independent non-synchronized organic drift profiles for each character of /dev/batluk
const CHAR_FLOAT_PROFILES: readonly FloatProfile[] = [
  { dur: '3.6s', delay: '-0.4s', yMin: '0.075em', yMax: '-0.085em', xMid: '0.014em', rotA: '-2.2deg', rotB: '2.0deg' },
  { dur: '4.5s', delay: '-1.9s', yMin: '0.095em', yMax: '-0.075em', xMid: '-0.016em', rotA: '1.8deg', rotB: '-2.4deg' },
  { dur: '3.2s', delay: '-2.7s', yMin: '0.068em', yMax: '-0.095em', xMid: '0.018em', rotA: '-2.8deg', rotB: '1.7deg' },
  { dur: '5.1s', delay: '-0.9s', yMin: '0.09em', yMax: '-0.08em', xMid: '-0.012em', rotA: '2.3deg', rotB: '-1.9deg' },
  { dur: '3.9s', delay: '-3.1s', yMin: '0.07em', yMax: '-0.105em', xMid: '0.015em', rotA: '-1.6deg', rotB: '2.6deg' },
  { dur: '4.8s', delay: '-1.3s', yMin: '0.10em', yMax: '-0.07em', xMid: '-0.018em', rotA: '2.7deg', rotB: '-2.1deg' },
  { dur: '3.4s', delay: '-2.2s', yMin: '0.08em', yMax: '-0.092em', xMid: '0.012em', rotA: '-2.4deg', rotB: '1.9deg' },
  { dur: '5.4s', delay: '-3.8s', yMin: '0.065em', yMax: '-0.088em', xMid: '-0.014em', rotA: '1.7deg', rotB: '-2.8deg' },
  { dur: '4.1s', delay: '-0.6s', yMin: '0.092em', yMax: '-0.078em', xMid: '0.016em', rotA: '-2.1deg', rotB: '2.5deg' },
  { dur: '3.7s', delay: '-2.5s', yMin: '0.078em', yMax: '-0.098em', xMid: '-0.015em', rotA: '2.4deg', rotB: '-1.8deg' },
  { dur: '4.9s', delay: '-1.6s', yMin: '0.086em', yMax: '-0.072em', xMid: '0.013em', rotA: '-2.6deg', rotB: '2.2deg' },
];

interface CharPhysics {
  x: number;
  y: number;
  rotX: number;
  rotY: number;
  scale: number;
  glow: number;
}

export function Hero({ onGatherChange }: HeroProps) {
  const fullText = HERO_COPY.headline;
  const chars = fullText.split('');

  const heroRef = useRef<HTMLElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const interactRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [pulseWave, setPulseWave] = useState(false);
  const [isGathering, setIsGathering] = useState(false);

  useEffect(() => {
    const heroEl = heroRef.current;
    const h1El = h1Ref.current;
    if (!heroEl || !h1El) return;

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (!finePointer || reduced) return;

    const state: CharPhysics[] = chars.map(() => ({
      x: 0,
      y: 0,
      rotX: 0,
      rotY: 0,
      scale: 1,
      glow: 0,
    }));

    let pointerX = 0;
    let pointerY = 0;
    let insideHero = false;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let rafId = 0;
    let running = false;

    const radius = 210;

    const step = () => {
      if (document.visibilityState !== 'visible') {
        running = false;
        return;
      }

      const ease = 0.11;
      tiltX += (targetTiltX - tiltX) * ease;
      tiltY += (targetTiltY - tiltY) * ease;

      let maxDelta =
        Math.abs(targetTiltX - tiltX) + Math.abs(targetTiltY - tiltY);

      if (Math.abs(tiltX) > 0.01 || Math.abs(tiltY) > 0.01) {
        h1El.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      } else if (!insideHero) {
        h1El.style.transform = '';
      }

      for (let i = 0; i < chars.length; i++) {
        const slotEl = slotRefs.current[i];
        const interEl = interactRefs.current[i];
        const s = state[i];
        if (!slotEl || !interEl || !s) continue;

        let targetX = 0;
        let targetY = 0;
        let targetRotX = 0;
        let targetRotY = 0;
        let targetScale = 1;
        let targetGlow = 0;

        if (insideHero) {
          const rect = slotEl.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - pointerX;
          const dy = cy - pointerY;
          const d = Math.hypot(dx, dy);
          const w = Math.exp(-(d * d) / (radius * radius));

          if (w > 0.005) {
            targetY = -w * 20;
            targetX = (dx / Math.max(d, 1)) * w * 14;
            targetRotY = -(dx / radius) * w * 22;
            targetRotX = (dy / radius) * w * 16;
            targetScale = 1 + w * 0.13;
            targetGlow = w;
          }
        }

        s.x += (targetX - s.x) * ease;
        s.y += (targetY - s.y) * ease;
        s.rotX += (targetRotX - s.rotX) * ease;
        s.rotY += (targetRotY - s.rotY) * ease;
        s.scale += (targetScale - s.scale) * ease;
        s.glow += (targetGlow - s.glow) * ease;

        const delta =
          Math.abs(s.x) +
          Math.abs(s.y) +
          Math.abs(s.rotX) +
          Math.abs(s.rotY) +
          Math.abs(s.scale - 1) * 40 +
          s.glow * 20;

        if (insideHero || delta > 0.04) {
          maxDelta = Math.max(maxDelta, delta);
          interEl.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotateX(${s.rotX.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg) scale(${s.scale.toFixed(3)})`;
          if (s.glow > 0.06) {
            const blurPx = (8 + s.glow * 18).toFixed(1);
            const alpha = Math.min(0.75, s.glow * 0.72).toFixed(2);
            interEl.style.filter = `drop-shadow(0 0 ${blurPx}px rgba(201, 188, 255, ${alpha}))`;
          } else {
            interEl.style.filter = '';
          }
        } else {
          interEl.style.transform = '';
          interEl.style.filter = '';
        }
      }

      if (insideHero || maxDelta > 0.04) {
        rafId = window.requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      insideHero = true;

      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      targetTiltX = -ny * 8;
      targetTiltY = nx * 11;
      startLoop();
    };

    const onPointerLeave = () => {
      insideHero = false;
      targetTiltX = 0;
      targetTiltY = 0;
      startLoop();
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [chars.length]);

  const handleTitleTap = () => {
    setPulseWave(true);
    window.setTimeout(() => setPulseWave(false), 750);
  };

  const setGather = (active: boolean) => {
    setIsGathering(active);
    onGatherChange(active);
  };

  const handleScrollDown = () => {
    const target = document.getElementById('about');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pt-20 pb-24 sm:px-8 sm:pb-28"
      style={{ perspective: '1100px' }}
    >
      <div
        className="hero-scrim pointer-events-none absolute inset-x-0 top-1/2 h-[360px] -translate-y-1/2 sm:h-[440px]"
        aria-hidden="true"
      />

      <div className="relative z-10 flex w-full max-w-[1160px] flex-col items-center text-center">
        <h1
          ref={h1Ref}
          aria-label={fullText}
          onClick={handleTitleTap}
          className="hero-title-3d min-h-[1.08em] cursor-default select-none"
        >
          {chars.map((ch, idx) => {
            const profile =
              CHAR_FLOAT_PROFILES[idx % CHAR_FLOAT_PROFILES.length]!;
            return (
              <span
                key={`${idx}-${ch}`}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className={`hero-char ${pulseWave ? 'is-pulsing' : ''}`}
                style={
                  {
                    '--char-delay': `${200 + idx * 78}ms`,
                  } as CSSProperties
                }
              >
                <span
                  className="hero-char-float"
                  style={
                    {
                      '--float-dur': profile.dur,
                      '--float-delay': profile.delay,
                      '--float-y-min': profile.yMin,
                      '--float-y-max': profile.yMax,
                      '--float-x-mid': profile.xMid,
                      '--float-rot-a': profile.rotA,
                      '--float-rot-b': profile.rotB,
                    } as CSSProperties
                  }
                >
                  <span
                    ref={(el) => {
                      interactRefs.current[idx] = el;
                    }}
                    className="hero-char-interact"
                    style={
                      pulseWave
                        ? ({
                            transitionDelay: `${idx * 24}ms`,
                          } satisfies CSSProperties)
                        : undefined
                    }
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                </span>
              </span>
            );
          })}
        </h1>

        <div className="hero-subtitle-reveal mt-6 max-w-xl sm:mt-8">
          <p className="hero-subtitle-float text-base leading-relaxed text-[var(--cream)]/90 drop-shadow-[0_2px_18px_rgba(5,6,10,0.95)] sm:text-lg">
            {HERO_COPY.subtitle}
          </p>
        </div>

        <div className="hero-arrow-reveal relative mt-12 sm:mt-14">
          <Magnetic strength={0.28} maxShift={8}>
            <div className="relative">
              <span
                aria-hidden="true"
                className="ring-pulse-anim pointer-events-none absolute inset-0 rounded-full border border-[var(--cream)]/45 animate-[ring-pulse_2.8s_cubic-bezier(0.16,1,0.3,1)_infinite]"
              />
              {/* Responsive expanding halo while flowers lift into the night sky */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-3 rounded-full border border-[#c9bcff]/40 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isGathering
                    ? 'scale-115 opacity-100 shadow-[0_0_28px_rgba(201,188,255,0.32)]'
                    : 'scale-90 opacity-0'
                }`}
              />
              <button
                type="button"
                onClick={handleScrollDown}
                onPointerEnter={() => setGather(true)}
                onPointerLeave={() => setGather(false)}
                onFocus={() => setGather(true)}
                onBlur={() => setGather(false)}
                aria-label="Перейти к разделу «Кто я»"
                className="btn-floral-ghost group relative inline-grid h-12 w-12 cursor-pointer place-items-center rounded-full active:scale-95 sm:h-[52px] sm:w-[52px]"
              >
                <span className="magnetic-inner">
                  <DoubleArrowDown className="h-[18px] w-[18px]" />
                </span>
              </button>
            </div>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
