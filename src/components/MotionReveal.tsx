import React, { createContext, useContext, useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

/**
 * Set to `true` during static SSG prerendering so Motion components render with
 * `initial={false}` and never emit `style="opacity:0"` in static HTML.
 */
export const PrerenderContext = createContext<boolean>(false);

/** Luxury editorial cubic-bezier easing (smooth silk deceleration, zero cartoon bounce) */
export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.16 as const,
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  x?: number;
  scale?: number;
  /** Set true for above-the-fold Hero elements so they animate on mount without waiting for scroll */
  immediate?: boolean;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  duration = 0.72,
  y = 24,
  x = 0,
  scale = 1,
  immediate = false,
}) => {
  const isPrerender = useContext(PrerenderContext);
  const initial = isPrerender || immediate ? false : { opacity: 0, y, x, scale };
  const target = { opacity: 1, y: 0, x: 0, scale: 1 };

  if (immediate) {
    return (
      <motion.div
        initial={false}
        animate={target}
        transition={{ duration, delay, ease: EDITORIAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  className,
  stagger = 0.09,
  delayChildren = 0.05,
}) => {
  const isPrerender = useContext(PrerenderContext);

  return (
    <motion.div
      initial={isPrerender ? false : 'hidden'}
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  y?: number;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className,
  y = 24,
}) => {
  const isPrerender = useContext(PrerenderContext);

  return (
    <motion.div
      initial={isPrerender ? false : undefined}
      variants={
        isPrerender
          ? undefined
          : {
              hidden: { opacity: 0, y },
              visible: {
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.68,
                  ease: EDITORIAL_EASE,
                },
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  /** Subtle vertical travel in pixels during scroll */
  offset?: number;
}

export const ParallaxFrame: React.FC<ParallaxFrameProps> = ({
  children,
  className,
  offset = 16,
}) => {
  const isPrerender = useContext(PrerenderContext);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <motion.div
      ref={ref}
      initial={isPrerender ? false : { opacity: 0, y: 28, scale: 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
      className={className}
    >
      <motion.div style={isPrerender ? undefined : { y }} className="w-full h-full">
        {children}
      </motion.div>
    </motion.div>
  );
};

/** Subtle 2px champagne-gold scroll reading progress bar */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="h-[2px] w-full bg-gradient-to-r from-[#8C3442] via-[#C89B54] to-[#E7C893] pointer-events-none"
    />
  );
};
