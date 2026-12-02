import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const SILK_EASE = [0.16, 1, 0.3, 1] as const;

export const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: SILK_EASE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.16, ease: SILK_EASE },
  },
};

export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: SILK_EASE },
  },
};

/**
 * Architectural page-level crossfade + subtle vertical settle when switching executive views.
 */
export const PageStage: React.FC<{
  screenKey: string;
  children: React.ReactNode;
}> = ({ screenKey, children }) => (
  <AnimatePresence mode="wait">
    <motion.div
      key={screenKey}
      variants={PAGE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full"
    >
      {children}
    </motion.div>
  </AnimatePresence>
);

/**
 * Weighted editorial hairline rule that smoothly draws across section transitions.
 */
export const BrassHairline: React.FC<{ className?: string }> = ({ className = '' }) => (
  <motion.div
    initial={{ scaleX: 0, opacity: 0 }}
    animate={{ scaleX: 1, opacity: 1 }}
    transition={{ duration: 0.42, ease: SILK_EASE }}
    style={{ transformOrigin: 'left center' }}
    className={`h-px w-full bg-[var(--border-subtle)] ${className}`}
  />
);

/**
 * Smooth chronograph-style tabular number interpolation for hospitality KPIs.
 * Animates only the displayed number while keeping exact tabular alignment and zero layout shift.
 */
export const AnimatedNumber: React.FC<{
  value: number;
  formatter: (n: number) => string;
  durationMs?: number;
  className?: string;
}> = ({ value, formatter, durationMs = 420, className = '' }) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);

  useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = value;
    prevValueRef.current = value;

    if (Math.abs(endValue - startValue) < 0.0001) {
      setDisplayValue(endValue);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(endValue);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease out quartic for weighted mechanical settle
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(startValue + (endValue - startValue) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endValue);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, durationMs]);

  return <span className={`font-mono tabular-nums ${className}`}>{formatter(displayValue)}</span>;
};

/**
 * Chic sliding segmented control using Framer/Motion shared layoutId spring.
 */
export interface SegmentOption {
  id: string;
  label: string;
}

export const SilkSegmentedControl: React.FC<{
  layoutGroupId: string;
  options: SegmentOption[];
  value: string;
  onChange: (id: string) => void;
}> = ({ layoutGroupId, options, value, onChange }) => (
  <div className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
    {options.map((opt) => {
      const isActive = value === opt.id;
      return (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)] ${
            isActive
              ? 'text-[var(--text-primary)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isActive && (
            <motion.span
              layoutId={layoutGroupId}
              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
              className="absolute inset-0 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs"
            />
          )}
          <span className="relative z-10">{opt.label}</span>
        </button>
      );
    })}
  </div>
);

/**
 * Tactile executive button with crisp 140ms press settle.
 */
export const TactileButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'danger';
  }
> = ({ variant = 'primary', className = '', children, ...rest }) => {
  const variantClasses =
    variant === 'primary'
      ? 'hotel-cta font-semibold'
      : variant === 'danger'
        ? 'bg-[var(--bg-surface)] border border-[var(--signal-loss-border)] text-[var(--signal-loss)] hover:bg-[var(--signal-loss-soft)] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)]'
        : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)]';

  return (
    <motion.button
      whileTap={rest.disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.14, ease: SILK_EASE }}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${variantClasses} ${className}`}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
};
