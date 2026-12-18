/** Como o Conci se desloca. O nome diz o que se vê: qualquer estado pode usar qualquer movimento. */
export const Motion = {
  Still: 'still',
  Drift: 'drift',
  Spring: 'spring',
  Comet: 'comet',
  Spiral: 'spiral',
  Hop: 'hop',
  Leap: 'leap',
  Roll: 'roll',
  Leaf: 'leaf',
  Teleport: 'teleport',
  ShootingStar: 'shooting-star',
  Infinity: 'infinity',
} as const;

export type Motion = (typeof Motion)[keyof typeof Motion];

/** Os movimentos que terminam sozinhos, e quanto levam, em segundos. Só eles travam o Conci até o fim (`motion-end`). */
export const FINITE_SECONDS = {
  [Motion.Infinity]: 1.75,
} as const satisfies Partial<Record<Motion, number>>;

export type FiniteMotion = keyof typeof FINITE_SECONDS;

export const endsByItself = (motion: Motion): motion is FiniteMotion => motion in FINITE_SECONDS;
