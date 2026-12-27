export const MOTION_EASE = {
  editorial: [0.22, 1, 0.36, 1] as const,
  snappy: [0.16, 1, 0.3, 1] as const,
  soft: [0.33, 1, 0.68, 1] as const,
};

export const SPRING_CONFIG = {
  tactile: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.9 },
  gentle: { type: 'spring' as const, stiffness: 180, damping: 26, mass: 1 },
};
