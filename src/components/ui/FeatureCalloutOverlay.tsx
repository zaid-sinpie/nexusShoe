import { forwardRef, useImperativeHandle, useRef } from 'react';
import type { CalloutScreenState } from '../../scenes/PersistentShoeCanvas';

export interface CalloutOverlayHandle {
  update: (state: CalloutScreenState) => void;
}

/**
 * High-frequency 60fps SVG leader line & pulsing target reticle pinned directly
 * to real 3D coordinates on the NEXUS X1 shoe. Updates DOM attributes via refs
 * to avoid per-frame React re-renders.
 */
export const FeatureCalloutOverlay = forwardRef<CalloutOverlayHandle>(
  function FeatureCalloutOverlay(_, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const lineRef = useRef<SVGPolylineElement>(null);
    const dotOuterRef = useRef<HTMLDivElement>(null);
    const dotInnerRef = useRef<HTMLDivElement>(null);
    const dotPulseRef = useRef<HTMLDivElement>(null);
    const tagRef = useRef<HTMLDivElement>(null);
    const labelRef = useRef<HTMLDivElement>(null);
    const codeRef = useRef<HTMLDivElement>(null);

    useImperativeHandle(ref, () => ({
      update(s: CalloutScreenState) {
        const container = containerRef.current;
        if (!container) return;

        if (!s.visible) {
          container.style.opacity = '0';
          return;
        }

        container.style.opacity = '1';

        const midX = s.anchorX + (s.x - s.anchorX) * 0.48;
        const midY = s.y;

        if (lineRef.current) {
          lineRef.current.setAttribute(
            'points',
            `${s.anchorX.toFixed(1)},${s.anchorY.toFixed(1)} ${midX.toFixed(1)},${midY.toFixed(1)} ${s.x.toFixed(1)},${s.y.toFixed(1)}`,
          );
          lineRef.current.setAttribute('stroke', s.accent);
        }

        if (dotOuterRef.current) {
          dotOuterRef.current.style.transform = `translate3d(${s.anchorX}px, ${s.anchorY}px, 0)`;
        }
        if (dotInnerRef.current) {
          dotInnerRef.current.style.backgroundColor = s.accent;
          dotInnerRef.current.style.boxShadow = `0 0 14px ${s.accent}`;
        }
        if (dotPulseRef.current) {
          dotPulseRef.current.style.borderColor = s.accent;
        }

        if (tagRef.current) {
          const isLeft = s.x < s.anchorX;
          tagRef.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) translate(${isLeft ? '-100%' : '0%'}, -50%)`;
          tagRef.current.style.borderColor = `${s.accent}55`;
        }
        if (labelRef.current) {
          labelRef.current.textContent = s.label;
          labelRef.current.style.color = s.accent;
        }
        if (codeRef.current) {
          codeRef.current.textContent = s.code;
        }
      },
    }));

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-25 hidden transition-opacity duration-300 md:block"
        style={{ opacity: 0 }}
      >
        <svg className="absolute inset-0 h-full w-full">
          <polyline
            ref={lineRef}
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1"
            strokeOpacity="0.82"
          />
        </svg>

        {/* Anchored target reticle dot on the 3D mesh */}
        <div
          ref={dotOuterRef}
          className="absolute left-0 top-0 -ml-3 -mt-3 flex h-6 w-6 items-center justify-center"
        >
          <div
            ref={dotPulseRef}
            className="callout-pulse absolute inset-0 rounded-full border border-[#38BDF8]"
          />
          <div className="absolute inset-1 rounded-full border border-[#EEF4FF]/40 bg-[#05070B]/55" />
          <div
            ref={dotInnerRef}
            className="h-2 w-2 rounded-full bg-[#38BDF8]"
          />
        </div>

        {/* Floating telemetry tag at elbow endpoint */}
        <div
          ref={tagRef}
          className="absolute left-0 top-0 rounded border bg-[#060A12]/80 px-2.5 py-1.5 backdrop-blur-md"
        >
          <div
            ref={labelRef}
            className="whitespace-nowrap font-mono text-[9.5px] font-medium tracking-[0.16em] uppercase"
          />
          <div
            ref={codeRef}
            className="whitespace-nowrap font-mono text-[9px] tracking-[0.1em] text-[#A7B4C9]"
          />
        </div>
      </div>
    );
  },
);
