import { Motion } from '../../../../concierge/domain/motion';
import { Comet } from './comet';
import { Crossing } from './crossing';
import { Drift } from './drift';
import { Hop } from './hop';
import { Leaf } from './leaf';
import { Leap } from './leap';
import { type Motion as Physics, Still } from './motion';
import { Roll } from './roll';
import { ShootingStar } from './shooting-star';
import { Spiral } from './spiral';
import { Spring } from './spring';
import { Teleport } from './teleport';

interface MotionKind {
  readonly label: string;
  readonly create: (random: () => number) => Physics;
}

/** A física de cada movimento, pelo nome. Um novo não compila até ganhar uma linha aqui. */
export const MOTIONS: Readonly<Record<Motion, MotionKind>> = {
  [Motion.Still]: { label: 'Parado', create: (random) => new Still(random) },
  [Motion.Drift]: { label: 'Deriva', create: (random) => new Drift(random) },
  [Motion.Spring]: { label: 'Mola', create: (random) => new Spring(random) },
  [Motion.Comet]: { label: 'Cometa', create: (random) => new Comet(random) },
  [Motion.Spiral]: { label: 'Espiral', create: (random) => new Spiral(random) },
  [Motion.Hop]: { label: 'Saltitar', create: (random) => new Hop(random) },
  [Motion.Leap]: { label: 'Salto', create: (random) => new Leap(random) },
  [Motion.Roll]: { label: 'Rolar', create: (random) => new Roll(random) },
  [Motion.Leaf]: { label: 'Folha', create: (random) => new Leaf(random) },
  [Motion.Teleport]: { label: 'Teleporte', create: (random) => new Teleport(random) },
  [Motion.ShootingStar]: { label: 'Estrela cadente', create: (random) => new ShootingStar(random) },
  [Motion.Infinity]: { label: 'Infinito', create: (random) => new Crossing(random) },
};
