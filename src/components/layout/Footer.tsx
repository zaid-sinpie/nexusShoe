import { ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onJumpTo: (id: string) => void;
}

export function Footer({ onJumpTo }: FooterProps) {
  return (
    <footer className="relative z-20 border-t border-[#73D1FF]/14 bg-[#05070B]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[#EEF4FF]/55">
                <span className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
              </span>
              <span className="text-sm font-semibold tracking-[0.18em] text-[#EEF4FF] uppercase">
                Nexus Labs
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A7B4C9]">
              Cybernetic footwear engineered at the intersection of mechanical
              tensioning, biometric sensing, and carbon propulsion.
            </p>
            <p className="mt-5 font-mono text-[10px] tracking-[0.16em] text-[#6C7A91] uppercase">
              Prototype Allocation — MK-01 / 500
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#6C7A91] uppercase">
              Chapters
            </p>
            <ul className="mt-4 space-y-2 text-sm text-[#EEF4FF]/85">
              {[
                { label: 'Overview', id: 'hero' },
                { label: 'Magnetic Lock Dial', id: 'lock' },
                { label: 'Biometric Pulse Array', id: 'biometrics' },
                { label: 'Active Aero Louvers', id: 'venting' },
                { label: 'Twin-Piston Suspension', id: 'suspension' },
                { label: 'Carbon Traction Matrix', id: 'outsole' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onJumpTo(item.id)}
                    className="cursor-pointer transition-colors hover:text-[#73D1FF]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#6C7A91] uppercase">
              Resources
            </p>
            <ul className="mt-4 space-y-2 text-sm text-[#EEF4FF]/85">
              {['Telemetry App', 'Sizing Matrix', 'Firmware Notes', 'Press Kit'].map(
                (label) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => onJumpTo('specs')}
                      className="group inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-[#73D1FF]"
                    >
                      {label}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-45 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[#EEF4FF]/10 pt-7 font-mono text-[10.5px] text-[#6C7A91] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 NEXUS Labs. All rights reserved.</p>
          <p>MODEL: NEXUS_X1.GLB · 782 NODES · 20 PBR MATERIALS</p>
        </div>
      </div>
    </footer>
  );
}
