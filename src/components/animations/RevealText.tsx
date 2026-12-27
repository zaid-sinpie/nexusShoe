import { motion } from 'motion/react';
import { MOTION_EASE } from '../../config/animations';

interface RevealTextProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'p' | 'span';
}

export function RevealText({
  children,
  delay = 0,
  className = '',
  as = 'div',
}: RevealTextProps) {
  const Comp = motion[as];

  return (
    <Comp
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.72, delay, ease: MOTION_EASE.editorial }}
      className={className}
    >
      {children}
    </Comp>
  );
}
