import type { ConciState } from './conci-state';
import type { Motion } from './motion';
import { type Scenario, isDark } from './scenario';
import { SHAPE_RULES, type Shape } from './shape';

export interface ConciBehaviorProps {
  readonly shape: Shape;
  readonly motion: Motion;
  readonly scenario: Scenario;
}

/** Como o Conci aparece: a forma, o movimento e o cenário. Não tem estado: o mesmo comportamento serve a qualquer um. */
export class ConciBehavior implements ConciBehaviorProps {
  private constructor(
    readonly shape: Shape,
    readonly motion: Motion,
    readonly scenario: Scenario,
  ) {}

  /** Recusa o que não se veria: uma forma de luz clara num cenário claro. */
  static create({ shape, motion, scenario }: ConciBehaviorProps): ConciBehavior {
    if (SHAPE_RULES[shape].darkOnly && !isDark(scenario)) throw new Error(`A forma "${shape}" só aparece no escuro, e o cenário "${scenario}" é claro.`);
    return new ConciBehavior(shape, motion, scenario);
  }
}

/** Estado, forma, movimento e cenário: dois BehaviorStates com a mesma chave são o mesmo. */
export type BehaviorKey = `${ConciState}.${Shape}.${Motion}.${Scenario}`;

interface BehaviorStateProps {
  readonly state: ConciState;
  readonly behavior: ConciBehaviorProps;
}

interface BehaviorStateBase {
  readonly state: ConciState;
  readonly behavior: ConciBehavior;
  readonly key: BehaviorKey;
}

/** Um compartilhável: usado por mais de uma tela, mora no seed (`behaviors.seed.ts`), e o nome dele é a chave de lá. */
export type SharedBehaviorState = BehaviorStateBase & { readonly isShareable: true; readonly description: string };

/** Um estado do Conci com o seu comportamento: o que se pede ao motor. */
export type BehaviorState = (BehaviorStateBase & { readonly isShareable: false }) | SharedBehaviorState;

/** Criado na hora, por uma tela. */
function created({ state, behavior }: BehaviorStateProps): BehaviorState {
  const shown = ConciBehavior.create(behavior);
  const made: BehaviorState = { state, behavior: shown, key: `${state}.${shown.shape}.${shown.motion}.${shown.scenario}`, isShareable: false };
  return Object.freeze(made);
}

/** Para o seed: compartilhável sempre tem descrição. */
function shared({ description, ...props }: BehaviorStateProps & { readonly description: string }): SharedBehaviorState {
  if (!description.trim()) throw new Error('Um comportamento compartilhável precisa de descrição.');
  const { state, behavior, key } = created(props);
  const made: SharedBehaviorState = { state, behavior, key, isShareable: true, description };
  return Object.freeze(made);
}

export const BehaviorState = { create: created, share: shared };

/**
 * Registra os compartilháveis. Nome repetido nem compila, porque o nome é a chave do objeto; combinação repetida para aqui,
 * ao carregar o app, dizendo qual usar.
 */
export function defineBehaviors<T extends Readonly<Record<string, SharedBehaviorState>>>(behaviors: T): T {
  const names = new Map<BehaviorKey, string>();
  for (const [name, { key }] of Object.entries(behaviors)) {
    const twin = names.get(key);
    if (twin) throw new Error(`"${name}" repete a combinação de "${twin}" (${key}): use "${twin}".`);
    names.set(key, name);
  }
  return behaviors;
}
