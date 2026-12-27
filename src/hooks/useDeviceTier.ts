import { useMemo } from 'react';
import { useViewportTier } from './useMediaQuery';

export interface DeviceTier {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  lowEnd: boolean;
  tier: 'mobile' | 'tablet' | 'desktop';
}

export function useDeviceTier(): DeviceTier {
  const tier = useViewportTier();

  return useMemo(() => {
    const cores =
      typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? 4 : 4;
    const memory =
      typeof navigator !== 'undefined'
        ? ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8)
        : 8;

    const lowEnd = cores <= 4 && memory <= 4;

    if (tier === 'mobile' || lowEnd) {
      return {
        dpr: [1, 1.5],
        shadows: true,
        shadowMapSize: 1024,
        lowEnd: true,
        tier,
      };
    }

    if (tier === 'tablet') {
      return {
        dpr: [1, 1.75],
        shadows: true,
        shadowMapSize: 1024,
        lowEnd: false,
        tier,
      };
    }

    return {
      dpr: [1, 2],
      shadows: true,
      shadowMapSize: 2048,
      lowEnd: false,
      tier,
    };
  }, [tier]);
}
