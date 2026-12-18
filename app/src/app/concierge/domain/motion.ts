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
