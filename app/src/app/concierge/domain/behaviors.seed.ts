import { BehaviorState, defineBehaviors } from './behavior';
import { ConciState } from './conci-state';
import { Motion } from './motion';
import { Scenario } from './scenario';
import { Shape } from './shape';

/**
 * Os comportamentos compartilhados: os que mais de uma tela usa. Para reaproveitar, importe daqui; uma combinação que
 * passa a se repetir entra aqui, com nome e descrição (docs/plano-comportamento-do-conci.md).
 */
export const BEHAVIORS = defineBehaviors({
  calmDrift: BehaviorState.share({
    description: 'Em repouso: o sol flutuando devagar, de dia.',
    state: ConciState.Resting,
    behavior: { shape: Shape.Sun, motion: Motion.Drift, scenario: Scenario.Day },
  }),
  cometSearch: BehaviorState.share({
    description: 'Procurando: os nêutrons varrendo o espaço num oito, de noite.',
    state: ConciState.Searching,
    behavior: { shape: Shape.Neutrons, motion: Motion.Comet, scenario: Scenario.Night },
  }),
  fallingLeaf: BehaviorState.share({
    description: 'Não achou nada: o solzinho triste cai balançando como folha, no entardecer.',
    state: ConciState.Empty,
    behavior: { shape: Shape.PixelSunSad, motion: Motion.Leaf, scenario: Scenario.Dusk },
  }),
});

/** O nome de um compartilhável: a chave dele no seed. */
export type BehaviorName = keyof typeof BEHAVIORS;
