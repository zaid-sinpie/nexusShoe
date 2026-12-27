import { AnimatePresence, motion } from 'motion/react';
import { MOTION_EASE } from '../../config/animations';

interface LoaderOverlayProps {
  visible: boolean;
}

export function LoaderOverlay({ visible }: LoaderOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: MOTION_EASE.editorial }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070B]"
        >
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full border border-[#38BDF8]/35" />
              <span className="h-4 w-4 rounded-full bg-[#38BDF8] shadow-[0_0_24px_#38BDF8]" />
            </div>
            <div className="space-y-1.5 text-center">
              <p className="text-sm font-semibold tracking-[0.28em] text-[#EEF4FF] uppercase">
                Nexus X1
              </p>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#73D1FF]/75 uppercase">
                Initializing 3D Chassis…
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
