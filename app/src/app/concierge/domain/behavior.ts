import type { ConciState } from './conci-state';
import type { FlowLock, Lock } from './lock';
import { type FiniteMotion, type Motion, endsByItself } from './motion';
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

/** Só um movimento que termina sozinho trava até o fim; os outros, só por um fluxo. */
type LockFor<M extends Motion> = M extends FiniteMotion ? Lock : FlowLock;

interface BehaviorStateProps<M extends Motion = Motion> {
  readonly state: ConciState;
  readonly behavior: ConciBehaviorProps & { readonly motion: M };
  readonly lock?: LockFor<M>;
}

interface BehaviorStateBase {
  readonly state: ConciState;
  readonly behavior: ConciBehavior;
  /** A trava não entra na chave: é como ele se comporta, não quem ele é. */
  readonly key: BehaviorKey;
  readonly lock?: Lock;
}

/** Um compartilhável: usado por mais de uma tela, mora no seed (`behaviors.seed.ts`), e o nome dele é a chave de lá. */
export type SharedBehaviorState = BehaviorStateBase & { readonly isShareable: true; readonly description: string };

/** Um estado do Conci com o seu comportamento: o que se pede ao motor. */
export type BehaviorState = (BehaviorStateBase & { readonly isShareable: false }) | SharedBehaviorState;

/** Criado na hora, por uma tela. Recusa travar até o fim um movimento que não termina, caso o tipo não tenha barrado. */
function created<M extends Motion>({ state, behavior, lock }: BehaviorStateProps<M>): BehaviorState {
  const shown = ConciBehavior.create(behavior);
  if (lock && typeof lock.until === 'string' && !endsByItself(shown.motion)) throw new Error(`O movimento "${shown.motion}" não termina sozinho: trave por um fluxo.`);
  const key: BehaviorKey = `${state}.${shown.shape}.${shown.motion}.${shown.scenario}`;
  const made: BehaviorState = { state, behavior: shown, key, lock, isShareable: false };
  return Object.freeze(made);
}

/** Para o seed: compartilhável sempre tem descrição. */
function shared<M extends Motion>({ description, ...props }: BehaviorStateProps<M> & { readonly description: string }): SharedBehaviorState {
  if (!description.trim()) throw new Error('Um comportamento compartilhável precisa de descrição.');
  const made: SharedBehaviorState = { ...created(props), isShareable: true, description };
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
