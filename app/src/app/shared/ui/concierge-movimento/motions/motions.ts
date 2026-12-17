import { Comet } from './comet';
import { Crossing } from './crossing';
import { Drift } from './drift';
import { Hop } from './hop';
import { Leaf } from './leaf';
import { Leap } from './leap';
import type { Motion } from './motion';
import { Roll } from './roll';
import { ShootingStar } from './shooting-star';
import { Spiral } from './spiral';
import { Spring } from './spring';
import { Teleport } from './teleport';

/** Como o Conci se move. Quem diz qual movimento é de qual estado é a tabela `STATES`. */
export type ConciergeMotion = 'roll' | 'drift' | 'spring' | 'comet' | 'spiral' | 'hop' | 'leaf' | 'leap' | 'teleport' | 'shooting-star' | 'crossing';

interface MotionKind {
  readonly label: string;
  readonly create: (random: () => number) => Motion;
}

/** Todos os movimentos. Um novo não compila até ganhar uma linha aqui. */
export const MOTIONS: Readonly<Record<ConciergeMotion, MotionKind>> = {
  roll: { label: 'Rolar', create: (random) => new Roll(random) },
  drift: { label: 'Deriva', create: (random) => new Drift(random) },
  spring: { label: 'Mola', create: (random) => new Spring(random) },
  comet: { label: 'Cometa', create: (random) => new Comet(random) },
  spiral: { label: 'Espiral', create: (random) => new Spiral(random) },
  hop: { label: 'Saltitar', create: (random) => new Hop(random) },
  leaf: { label: 'Folha', create: (random) => new Leaf(random) },
  leap: { label: 'Salto', create: (random) => new Leap(random) },
  teleport: { label: 'Teleporte', create: (random) => new Teleport(random) },
  'shooting-star': { label: 'Estrela cadente', create: (random) => new ShootingStar(random) },
  crossing: { label: 'Travessia', create: (random) => new Crossing(random) },
};
