import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { MOTION_EASE } from '../../config/animations';
import { CHAPTERS } from '../../config/product';

interface HeaderProps {
  activeChapter: number;
  freeOrbit: boolean;
  onToggleFreeOrbit: () => void;
  onJumpTo: (id: string) => void;
}

const NAV_ITEMS = [
  { label: 'Overview', id: 'hero' },
  { label: 'Lock', id: 'lock' },
  { label: 'Biometrics', id: 'biometrics' },
  { label: 'Venting', id: 'venting' },
  { label: 'Suspension', id: 'suspension' },
  { label: 'Outsole', id: 'outsole' },
  { label: 'Lab', id: 'explore' },
  { label: 'Specs', id: 'specs' },
];

export function Header({
  activeChapter,
  freeOrbit,
  onToggleFreeOrbit,
  onJumpTo,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleJump = (id: string) => {
    setMobileOpen(false);
    onJumpTo(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-[#73D1FF]/12 bg-[#05070B]/78 backdrop-blur-xl'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12">
          {/* Brand mark */}
          <button
            type="button"
            onClick={() => handleJump('hero')}
            className="group flex cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="relative flex h-5 w-5 items-center justify-center rounded-full border border-[#EEF4FF]/55">
              <span className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8] transition-transform duration-300 group-hover:scale-125" />
            </span>
            <span className="text-sm font-semibold tracking-[0.18em] text-[#EEF4FF] uppercase">
              Nexus
            </span>
            <span className="hidden font-mono text-[10px] tracking-[0.18em] text-[#73D1FF]/80 sm:inline">
              / X1
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = CHAPTERS[activeChapter]?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJump(item.id)}
                  className={`cursor-pointer font-mono text-[10.5px] tracking-[0.14em] uppercase transition-colors ${
                    active
                      ? 'text-[#73D1FF]'
                      : 'text-[#A7B4C9]/75 hover:text-[#EEF4FF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={onToggleFreeOrbit}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-all ${
                freeOrbit
                  ? 'border-[#38BDF8] bg-[#38BDF8]/18 text-[#73D1FF] shadow-[0_0_18px_rgba(56,189,248,0.28)]'
                  : 'border-[#EEF4FF]/18 text-[#A7B4C9] hover:border-[#38BDF8]/60 hover:text-[#EEF4FF]'
              }`}
            >
              {freeOrbit ? 'Exit 360°' : 'Free 360°'}
            </button>
            <button
              type="button"
              onClick={() => handleJump('specs')}
              className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#EEF4FF] px-4 py-1.5 text-xs font-medium text-[#05070B] transition-colors hover:bg-[#38BDF8]"
            >
              Reserve
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#EEF4FF]/20 text-[#EEF4FF] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: MOTION_EASE.editorial }}
            className="fixed inset-x-0 top-16 z-40 border-b border-[#73D1FF]/15 bg-[#05070B]/95 px-6 py-7 backdrop-blur-xl md:hidden"
          >
            <nav className="flex flex-col gap-3.5">
              {NAV_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleJump(item.id)}
                  className="flex cursor-pointer items-baseline justify-between border-b border-[#EEF4FF]/10 pb-2.5 text-left"
                >
                  <span className="text-lg font-medium tracking-tight text-[#EEF4FF]">
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#73D1FF]/70">
                    0{idx + 1}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onToggleFreeOrbit();
                }}
                className="mt-2 rounded-full border border-[#38BDF8]/50 bg-[#38BDF8]/12 py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#73D1FF] uppercase"
              >
                {freeOrbit ? 'Exit Free 360° Inspect' : 'Enter Free 360° Inspect'}
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
