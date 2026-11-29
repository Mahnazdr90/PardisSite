import type { Transition } from 'motion/react';

/**
 * ThemeTokens, motion half. Colour, type and geometry live in
 * styles/index.css; these are the curves and springs every animation shares.
 */

/** The house curve: quick to leave, slow to settle. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TIMING = {
  /** Masked type and large reveals. */
  reveal: { duration: 1.1, ease: EASE },
  /** Shared-element moves between a card and the product stage. */
  layout: { duration: 0.9, ease: EASE },
  /** Content arriving once a move has settled. */
  enter: { duration: 0.7, ease: EASE },
  quick: { duration: 0.28, ease: EASE },
} satisfies Record<string, Transition>;

export const SPRING = {
  /** Sliding selection pills. */
  pill: { type: 'spring', stiffness: 420, damping: 36, mass: 0.9 },
  /** Hearts and count badges. */
  pop: { type: 'spring', stiffness: 520, damping: 14 },
  drawer: { type: 'spring', stiffness: 260, damping: 32 },
  /** The piece turning on its stage. */
  turn: { type: 'spring', stiffness: 80, damping: 18 },
  /** Price digits. */
  roll: { type: 'spring', stiffness: 150, damping: 22 },
} satisfies Record<string, Transition>;

/** Delay between siblings in a cascade, in seconds. */
export const STAGGER = 0.065;

/**
 * A line of masked type (see the `line-mask` utility) rising into place. It
 * starts far enough down that no dot or stroke shows through the mask's padding.
 */
export const MASKED_LINE = {
  hidden: { y: '140%' },
  show: { y: '0%', transition: TIMING.reveal },
};
