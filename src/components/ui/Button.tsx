import { motion, type HTMLMotionProps } from 'motion/react';
import { SPRING_CONFIG } from '../../config/animations';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]';

  const variants = {
    primary: 'bg-[#EEF4FF] text-[#05070B] hover:bg-[#38BDF8]',
    secondary:
      'border border-[#EEF4FF]/20 bg-[#0A0F18]/50 text-[#EEF4FF] backdrop-blur-md hover:border-[#38BDF8]/70 hover:bg-[#38BDF8]/12',
    ghost: 'bg-transparent text-[#EEF4FF] hover:text-[#38BDF8] px-0',
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs font-mono uppercase tracking-wider',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-sm',
  };

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_CONFIG.tactile}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
