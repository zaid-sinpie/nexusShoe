import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Compass,
  Layers,
  Move3d,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CHAPTERS,
  LED_MODES,
  SPEC_GROUPS,
  type LedModeId,
  type Vec3Tuple,
} from '../config/product';
import { MOTION_EASE } from '../config/animations';
import { useLenis } from '../hooks/useLenis';
import { useReducedMotion } from '../hooks/useMediaQuery';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { Button } from '../components/ui/Button';
import { RevealText } from '../components/animations/RevealText';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ScrollProgress } from '../components/navigation/ScrollProgress';
import { ChapterRail } from '../components/navigation/ChapterRail';
import {
  FeatureCalloutOverlay,
  type CalloutOverlayHandle,
} from '../components/ui/FeatureCalloutOverlay';
import { LoaderOverlay } from '../components/ui/LoaderOverlay';
import {
  PersistentShoeCanvas,
  type CalloutScreenState,
} from '../scenes/PersistentShoeCanvas';

const LAB_FOCUS_PRESETS: {
  label: string;
  position: Vec3Tuple;
  target: Vec3Tuple;
}[] = [
  { label: 'Hero', position: [-1.65, 1.05, 4.45], target: [0, 0.02, 0] },
  { label: 'Dial', position: [0.22, 0.34, 1.78], target: [0.46, 0.08, 0.42] },
  { label: 'Biometrics', position: [1.38, 0.28, 1.56], target: [1.1, 0.12, 0.4] },
  { label: 'Pistons', position: [2.35, -0.18, 2.1], target: [0.95, -0.4, 0.08] },
  { label: 'Outsole', position: [-0.9, -2.55, 2.45], target: [0, -0.42, 0] },
];

function MiniEcgTrace({ accent }: { accent: string }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#10F080]/20 bg-[#050A0E]/70 px-3 py-2">
      <div className="flex flex-col">
        <span className="font-mono text-[9px] tracking-[0.16em] text-[#6C7A91] uppercase">
          Live Telemetry
        </span>
        <span className="font-mono text-sm font-medium text-[#10F080]">
          128 <span className="text-[10px] text-[#A7B4C9]">BPM</span>
        </span>
      </div>
      <svg
        viewBox="0 0 180 34"
        className="h-7 w-36 overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M0 20 L28 20 L36 14 L42 20 L56 20 L62 26 L70 3 L78 30 L85 20 L102 20 L110 15 L118 20 L142 20 L148 25 L155 6 L163 28 L170 20 L180 20"
          fill="none"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ecg-line"
        />
      </svg>
    </div>
  );
}

export function HomePage() {
  const reducedMotion = useReducedMotion();
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [ledMode, setLedMode] = useState<LedModeId>('cryo');
  const [manualExplode, setManualExplode] = useState(0);
  const [focusTarget, setFocusTarget] = useState<{
    position: Vec3Tuple;
    target: Vec3Tuple;
    nonce: number;
  } | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [selectedSize, setSelectedSize] = useState('US 10');

  const scrollIndexRef = useRef(0);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const calloutRef = useRef<CalloutOverlayHandle>(null);

  // Smooth Lenis scroll — automatically paused when user enters Free 360° Inspect
  const lenisRef = useLenis(!reducedMotion && !freeOrbit);

  // Fallback dismiss loader in case WebGL takes a moment or errors
  useEffect(() => {
    const timer = window.setTimeout(() => setModelReady(true), 2400);
    return () => window.clearTimeout(timer);
  }, []);

  // Compute continuous chapter scroll index directly from DOM section centers
  useEffect(() => {
    let rafId = 0;

    const computeScrollIndex = () => {
      const vh = window.innerHeight;
      const centers: number[] = [];

      for (let i = 0; i < CHAPTERS.length; i++) {
        const el = sectionRefs.current[i];
        if (!el) {
          centers.push(i * vh);
          continue;
        }
        const rect = el.getBoundingClientRect();
        centers.push(rect.top + window.scrollY + rect.height * 0.5 - vh * 0.5);
      }

      const sy = window.scrollY;
      let idx = 0;

      if (sy <= centers[0]) {
        idx = 0;
      } else if (sy >= centers[centers.length - 1]) {
        idx = centers.length - 1;
      } else {
        for (let i = 0; i < centers.length - 1; i++) {
          if (sy >= centers[i] && sy <= centers[i + 1]) {
            const span = Math.max(1, centers[i + 1] - centers[i]);
            idx = i + (sy - centers[i]) / span;
            break;
          }
        }
      }

      scrollIndexRef.current = idx;
      const nearest = Math.round(idx);
      setActiveChapter((prev) => (prev === nearest ? prev : nearest));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeScrollIndex);
    };

    computeScrollIndex();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Disable native scroll overflow subtly while in Free Orbit so wheel zooms the shoe instead of scrolling away
  useEffect(() => {
    if (freeOrbit) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [freeOrbit]);

  const handleJumpTo = useCallback(
    (id: string) => {
      if (freeOrbit) {
        setFreeOrbit(false);
      }
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (!el) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { duration: 1.15 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    },
    [freeOrbit, lenisRef],
  );

  const handleCalloutFrame = useCallback((state: CalloutScreenState) => {
    calloutRef.current?.update(state);
  }, []);

  const handlePresetFocus = useCallback(
    (preset: { position: Vec3Tuple; target: Vec3Tuple }) => {
      if (!freeOrbit) setFreeOrbit(true);
      setFocusTarget({
        position: preset.position,
        target: preset.target,
        nonce: Date.now(),
      });
    },
    [freeOrbit],
  );

  const activeLed = LED_MODES.find((m) => m.id === ledMode) ?? LED_MODES[0];

  return (
    <div className="relative min-h-screen bg-[#05070B] text-[#EEF4FF]">
      <LoaderOverlay visible={!modelReady} />
      <ScrollProgress />

      {/* Layered atmospheric dark-lab studio backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[#05070B]" />
        <div className="lab-grid absolute inset-0 opacity-90" />
        <div
          className="absolute inset-0 transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse 62% 52% at 52% 48%, ${activeLed.hex}24 0%, rgba(12, 22, 38, 0.22) 42%, rgba(5, 7, 11, 0) 76%)`,
          }}
        />
        <div className="lab-vignette absolute inset-0" />
        <div className="lab-scanlines absolute inset-0 opacity-50" />
      </div>

      {/* Single persistent full-viewport 3D shoe canvas — always on screen */}
      <ErrorBoundary>
        <PersistentShoeCanvas
          scrollIndexRef={scrollIndexRef}
          activeChapter={activeChapter}
          ledMode={ledMode}
          freeOrbit={freeOrbit}
          manualExplode={manualExplode}
          focusTarget={focusTarget}
          reducedMotion={reducedMotion}
          onCalloutFrame={handleCalloutFrame}
          onModelReady={() => setModelReady(true)}
        />
      </ErrorBoundary>

      {/* 60fps SVG leader line & target reticle pinned to real 3D anchors */}
      <FeatureCalloutOverlay ref={calloutRef} />

      <Header
        activeChapter={activeChapter}
        freeOrbit={freeOrbit}
        onToggleFreeOrbit={() => setFreeOrbit((prev) => !prev)}
        onJumpTo={handleJumpTo}
      />

      {!freeOrbit && (
        <ChapterRail activeChapter={activeChapter} onJumpTo={handleJumpTo} />
      )}

      {/* Floating inspector dock when Free 360° Orbit is active */}
      <AnimatePresence>
        {freeOrbit && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: MOTION_EASE.editorial }}
            className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2"
          >
            <div className="hud-glass flex flex-col gap-3 rounded-2xl p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#73D1FF] uppercase">
                  <Move3d className="h-3.5 w-3.5" />
                  <span>Free 360° Inspect · Drag to orbit · Scroll to zoom</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFreeOrbit(false)}
                  className="cursor-pointer rounded-full border border-[#EEF4FF]/22 bg-[#EEF4FF]/10 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#EEF4FF] uppercase transition-colors hover:bg-[#38BDF8] hover:text-[#05070B]"
                >
                  Exit 360°
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF4FF]/10 pt-3">
                {/* Focus jump buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {LAB_FOCUS_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePresetFocus(preset)}
                      className="cursor-pointer rounded-full border border-[#EEF4FF]/14 px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-[#A7B4C9] uppercase transition-colors hover:border-[#38BDF8] hover:text-[#EEF4FF]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* LED mode swatches */}
                <div className="flex items-center gap-1.5">
                  {LED_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      title={mode.label}
                      onClick={() => setLedMode(mode.id)}
                      className={`h-5 w-5 cursor-pointer rounded-full border transition-transform ${
                        ledMode === mode.id
                          ? 'scale-115 border-white shadow-[0_0_12px_rgba(255,255,255,0.5)]'
                          : 'border-white/20 opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: mode.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Exploded slider */}
              <div className="flex items-center gap-3">
                <Layers className="h-3.5 w-3.5 shrink-0 text-[#73D1FF]" />
                <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[#A7B4C9] uppercase">
                  Explode
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={manualExplode}
                  onChange={(e) => setManualExplode(parseFloat(e.target.value))}
                  aria-label="Exploded view amount"
                  className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-[#EEF4FF]/18 accent-[#38BDF8]"
                />
                <span className="w-10 text-right font-mono text-[10px] text-[#EEF4FF]">
                  {Math.round(manualExplode * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setManualExplode(0);
                    handlePresetFocus(LAB_FOCUS_PRESETS[0]);
                  }}
                  title="Reset view"
                  className="cursor-pointer rounded-full border border-[#EEF4FF]/16 p-1 text-[#A7B4C9] transition-colors hover:border-[#38BDF8] hover:text-[#EEF4FF]"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main scroll story container overlaid cleanly on top of the fixed 3D shoe */}
      <main
        className={`relative z-20 transition-opacity duration-500 ${
          freeOrbit ? 'pointer-events-none opacity-0' : 'pointer-events-none opacity-100'
        }`}
      >
        {CHAPTERS.map((chapter, idx) => {
          /* ================= HERO CHAPTER ================= */
          if (chapter.isHero) {
            return (
              <section
                key={chapter.id}
                id={chapter.id}
                ref={(el) => {
                  sectionRefs.current[idx] = el;
                }}
                className="relative flex min-h-[100svh] flex-col justify-between px-5 pt-24 pb-10 sm:px-8 lg:px-12 lg:pt-28 lg:pb-12"
              >
                <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between">
                  {/* Top editorial lockup */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: MOTION_EASE.editorial }}
                    className="max-w-xl"
                  >
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#73D1FF]/25 bg-[#060A12]/60 px-3 py-1 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#73D1FF] uppercase">
                        {chapter.eyebrow}
                      </span>
                    </div>
                    <h1 className="mt-5 text-[clamp(3.2rem,9vw,7.4rem)] leading-[0.88] font-semibold tracking-[-0.045em] text-[#EEF4FF]">
                      {chapter.title}
                    </h1>
                  </motion.div>

                  {/* Bottom metadata strip + CTA */}
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.14,
                      ease: MOTION_EASE.editorial,
                    }}
                    className="pointer-events-auto relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
                  >
                    <div className="max-w-md space-y-4 rounded-2xl bg-gradient-to-t from-[#05070B]/85 via-[#05070B]/60 to-transparent p-3 -m-3 backdrop-blur-[2px]">
                      <p className="text-sm leading-relaxed text-[#D8E3F2] sm:text-base">
                        {chapter.subtitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          variant="primary"
                          size="md"
                          onClick={() => handleJumpTo('lock')}
                        >
                          Begin Tour
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="md"
                          onClick={() => setFreeOrbit(true)}
                        >
                          <Move3d className="h-4 w-4" />
                          Inspect 360°
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-end gap-6 sm:gap-8">
                      {chapter.metrics.map((m) => (
                        <div key={m.label} className="space-y-0.5">
                          <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#6C7A91] uppercase">
                            {m.label}
                          </p>
                          <p className="font-mono text-base font-medium tracking-tight text-[#EEF4FF] sm:text-lg">
                            {m.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </section>
            );
          }

          /* ================= INTERACTIVE LAB CHAPTER ================= */
          if (chapter.interactive) {
            return (
              <section
                key={chapter.id}
                id={chapter.id}
                ref={(el) => {
                  sectionRefs.current[idx] = el;
                }}
                className="relative flex min-h-[100svh] flex-col justify-between px-5 pt-22 pb-7 sm:px-8 lg:px-12 lg:pt-24 lg:pb-8"
              >
                <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between">
                  <RevealText className="max-w-lg">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-[#73D1FF] uppercase">
                      {chapter.index} — {chapter.eyebrow}
                    </p>
                    <h2 className="mt-3 text-4xl leading-[0.98] font-semibold tracking-[-0.03em] text-[#EEF4FF] sm:text-5xl">
                      {chapter.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#A7B4C9]">
                      {chapter.subtitle}
                    </p>
                  </RevealText>

                  {/* Interactive control deck */}
                  <div className="pointer-events-auto mx-auto mt-auto w-full max-w-4xl">
                    <div className="hud-glass rounded-2xl p-4 sm:p-5">
                      <div className="grid gap-5 md:grid-cols-12 md:items-center">
                        {/* Emissive Mode selector */}
                        <div className="md:col-span-5">
                          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#6C7A91] uppercase">
                            <Sparkles className="h-3.5 w-3.5 text-[#73D1FF]" />
                            <span>Emissive Telemetry Mode</span>
                          </div>
                          <div className="mt-2.5 grid grid-cols-2 gap-2">
                            {LED_MODES.map((mode) => {
                              const selected = mode.id === ledMode;
                              return (
                                <button
                                  key={mode.id}
                                  type="button"
                                  onClick={() => setLedMode(mode.id)}
                                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all ${
                                    selected
                                      ? 'border-[#EEF4FF]/45 bg-[#EEF4FF]/10 text-[#EEF4FF]'
                                      : 'border-[#EEF4FF]/10 bg-[#05070B]/40 text-[#A7B4C9] hover:border-[#EEF4FF]/28 hover:text-[#EEF4FF]'
                                  }`}
                                >
                                  <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor: mode.hex,
                                      boxShadow:
                                        mode.id === 'stealth'
                                          ? 'none'
                                          : `0 0 10px ${mode.hex}`,
                                    }}
                                  />
                                  <span className="truncate font-mono text-[10px] tracking-[0.08em] uppercase">
                                    {mode.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Exploded chassis control */}
                        <div className="md:col-span-4">
                          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                            <span className="flex items-center gap-1.5 text-[#6C7A91]">
                              <Layers className="h-3.5 w-3.5 text-[#73D1FF]" />
                              Exploded View
                            </span>
                            <span className="text-[#EEF4FF]">
                              {Math.round(manualExplode * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.01}
                            value={manualExplode}
                            onChange={(e) =>
                              setManualExplode(parseFloat(e.target.value))
                            }
                            aria-label="Exploded chassis slider"
                            className="mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#EEF4FF]/18 accent-[#38BDF8]"
                          />
                          <div className="mt-2.5 flex justify-between gap-2">
                            {[
                              { label: 'Assembled', v: 0 },
                              { label: 'Half', v: 0.48 },
                              { label: 'Full Split', v: 1 },
                            ].map((opt) => (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => setManualExplode(opt.v)}
                                className={`cursor-pointer font-mono text-[9.5px] tracking-[0.1em] uppercase transition-colors ${
                                  Math.abs(manualExplode - opt.v) < 0.06
                                    ? 'text-[#73D1FF]'
                                    : 'text-[#6C7A91] hover:text-[#EEF4FF]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Enter Free Orbit */}
                        <div className="flex flex-col gap-2 md:col-span-3 md:items-end">
                          <Button
                            variant="primary"
                            size="md"
                            className="w-full md:w-auto"
                            onClick={() => setFreeOrbit(true)}
                          >
                            <Compass className="h-4 w-4" />
                            Enter 360° Lab
                          </Button>
                          <p className="font-mono text-[9.5px] tracking-[0.1em] text-[#6C7A91] uppercase">
                            Orbit · Zoom · Inspect
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          /* ================= SPECIFICATIONS CHAPTER ================= */
          if (chapter.isSpecs) {
            return (
              <section
                key={chapter.id}
                id={chapter.id}
                ref={(el) => {
                  sectionRefs.current[idx] = el;
                }}
                className="relative flex min-h-[115vh] items-center px-5 py-24 sm:px-8 lg:px-12"
              >
                <div className="mx-auto grid w-full max-w-[1440px] gap-10 lg:grid-cols-12 lg:items-end">
                  <div className="pointer-events-auto lg:col-span-6">
                    <div className="hud-glass rounded-2xl p-6 sm:p-8">
                      <p className="font-mono text-[10px] tracking-[0.18em] text-[#73D1FF] uppercase">
                        {chapter.index} — {chapter.eyebrow}
                      </p>
                      <h2 className="mt-3 text-4xl leading-[0.96] font-semibold tracking-[-0.03em] text-[#EEF4FF] sm:text-5xl">
                        {chapter.title}
                      </h2>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A7B4C9]">
                        {chapter.subtitle}
                      </p>

                      <div className="mt-7 space-y-6">
                        {SPEC_GROUPS.map((group) => (
                          <div key={group.heading}>
                            <h3 className="font-mono text-[10px] tracking-[0.18em] text-[#73D1FF]/85 uppercase">
                              {group.heading}
                            </h3>
                            <div className="mt-2 divide-y divide-[#EEF4FF]/10 border-t border-b border-[#EEF4FF]/10">
                              {group.rows.map(([k, v]) => (
                                <div
                                  key={k}
                                  className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <span className="font-mono text-[11px] text-[#6C7A91]">
                                    {k}
                                  </span>
                                  <span className="text-xs font-medium text-[#EEF4FF] sm:text-right">
                                    {v}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Size & Reserve action */}
                      <div className="mt-7 flex flex-col gap-4 border-t border-[#EEF4FF]/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-1.5">
                          {['US 8', 'US 9', 'US 10', 'US 11', 'US 12'].map(
                            (size) => (
                              <button
                                key={size}
                                type="button"
                                onClick={() => setSelectedSize(size)}
                                className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                                  selectedSize === size
                                    ? 'border-[#38BDF8] bg-[#38BDF8]/18 text-[#EEF4FF]'
                                    : 'border-[#EEF4FF]/16 text-[#A7B4C9] hover:border-[#EEF4FF]/40'
                                }`}
                              >
                                {size}
                              </button>
                            ),
                          )}
                        </div>
                        <Button
                          variant="primary"
                          size="md"
                          onClick={() => setReserved(true)}
                        >
                          {reserved ? (
                            <>
                              <Check className="h-4 w-4" />
                              Allocation Held ({selectedSize})
                            </>
                          ) : (
                            <>
                              Reserve — $680
                              <ArrowUpRight className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          /* ================= FEATURE FOCUS CHAPTERS (02 – 06) ================= */
          const alignRight = chapter.callout?.side === 'right';
          return (
            <section
              key={chapter.id}
              id={chapter.id}
              ref={(el) => {
                sectionRefs.current[idx] = el;
              }}
              className="relative flex min-h-[125vh] items-center px-5 py-24 sm:px-8 lg:px-12"
            >
              <div
                className={`mx-auto flex w-full max-w-[1440px] ${
                  alignRight ? 'justify-end xl:pr-28' : 'justify-start'
                }`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.42 }}
                  transition={{ duration: 0.72, ease: MOTION_EASE.editorial }}
                  className="pointer-events-auto w-full max-w-[390px]"
                >
                  <div className="hud-glass rounded-2xl p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-[10px] tracking-[0.18em] uppercase"
                        style={{ color: chapter.accent }}
                      >
                        {chapter.index} / {chapter.eyebrow}
                      </span>
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: chapter.accent,
                          boxShadow: `0 0 10px ${chapter.accent}`,
                        }}
                      />
                    </div>

                    <h2 className="mt-3 text-3xl leading-[1.02] font-semibold tracking-[-0.03em] text-[#EEF4FF] sm:text-[2.15rem]">
                      {chapter.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-snug font-medium text-[#EEF4FF]/90">
                      {chapter.subtitle}
                    </p>
                    <p className="mt-3 text-[13px] leading-relaxed text-[#A7B4C9]">
                      {chapter.description}
                    </p>

                    {chapter.id === 'biometrics' && (
                      <MiniEcgTrace accent={chapter.accent} />
                    )}

                    <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#EEF4FF]/10 pt-4">
                      {chapter.metrics.map((metric) => (
                        <div key={metric.label}>
                          <p className="font-mono text-[9px] tracking-[0.12em] text-[#6C7A91] uppercase">
                            {metric.label}
                          </p>
                          <p className="mt-0.5 font-mono text-xs font-medium text-[#EEF4FF]">
                            {metric.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            </section>
          );
        })}
      </main>

      {!freeOrbit && <Footer onJumpTo={handleJumpTo} />}
    </div>
  );
}
