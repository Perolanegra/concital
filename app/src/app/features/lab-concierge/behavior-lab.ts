import { BehaviorState, type BehaviorKey, type SharedBehaviorState } from '../../concierge/domain/behavior';
import { BEHAVIORS, type BehaviorName } from '../../concierge/domain/behaviors.seed';
import { ConciState } from '../../concierge/domain/conci-state';
import { LockUntil } from '../../concierge/domain/lock';
import { Motion, endsByItself } from '../../concierge/domain/motion';
import { Scenario, isDark } from '../../concierge/domain/scenario';
import { SHAPE_RULES, Shape } from '../../concierge/domain/shape';
import type { BehaviorUsage, CreatedCombo } from './behavior-usage';
import { LOCK_LABELS, PROBLEMS } from './lab-concierge.seed';

/** O que se monta no lab: um compartilhável ainda fora do seed. */
export interface Draft {
  readonly name: string;
  readonly description: string;
  readonly state: ConciState;
  readonly shape: Shape;
  readonly motion: Motion;
  readonly scenario: Scenario;
  /** Trava até o fim do movimento. A trava por um fluxo é de quem chama, não do seed. */
  readonly locked: boolean;
}

export const EMPTY_DRAFT: Draft = { name: '', description: '', state: ConciState.Resting, shape: Shape.Sun, motion: Motion.Drift, scenario: Scenario.Day, locked: false };

export interface LegendRow {
  readonly name: BehaviorName;
  readonly behavior: SharedBehaviorState;
  readonly lock: string;
  /** Onde o código usa; vazio, ninguém usa e dá para editar e apagar. */
  readonly places: readonly string[];
}

export interface LegendFilter {
  readonly state: ConciState | null;
  readonly shape: Shape | null;
  readonly motion: Motion | null;
  readonly scenario: Scenario | null;
}

export const NO_FILTER: LegendFilter = { state: null, shape: null, motion: null, scenario: null };

export const isBehaviorName = (name: string): name is BehaviorName => name in BEHAVIORS;
const NAMES = Object.keys(BEHAVIORS).filter(isBehaviorName);
const NAME = /^[a-z][A-Za-z0-9]*$/;

const lockLabel = ({ lock }: BehaviorState): string => {
  if (!lock) return LOCK_LABELS.none;
  return typeof lock.until === 'string' ? LOCK_LABELS.motionEnd : LOCK_LABELS.flow;
};

export const legend = (usage: BehaviorUsage): readonly LegendRow[] =>
  NAMES.map((name) => ({ name, behavior: BEHAVIORS[name], lock: lockLabel(BEHAVIORS[name]), places: usage.used[name] ?? [] }));

export const matches =
  (filter: LegendFilter) =>
  ({ behavior: { state, behavior } }: LegendRow): boolean =>
    [filter.state === null || filter.state === state, filter.shape === null || filter.shape === behavior.shape, filter.motion === null || filter.motion === behavior.motion, filter.scenario === null || filter.scenario === behavior.scenario].every(Boolean);

/** Por que a forma não serve com o cenário escolhido; null quando serve. */
export const shapeProblem = (shape: Shape, scenario: Scenario): string | null => (SHAPE_RULES[shape].darkOnly && !isDark(scenario) ? PROBLEMS.darkShape : null);

/** Por que o cenário não serve com a forma escolhida. */
export const scenarioProblem = (scenario: Scenario, shape: Shape): string | null => (SHAPE_RULES[shape].darkOnly && !isDark(scenario) ? PROBLEMS.brightScenario : null);

/** Por que esse movimento não trava até o fim. */
export const lockProblem = (motion: Motion): string | null => (endsByItself(motion) ? null : PROBLEMS.endlessMotion);

/** O BehaviorState do rascunho, pela mesma factory do app; null se a combinação não existe. */
export function build(draft: Draft): BehaviorState | null {
  if (shapeProblem(draft.shape, draft.scenario) || (draft.locked && lockProblem(draft.motion))) return null;
  const { state, shape, motion, scenario } = draft;
  return BehaviorState.create({ state, behavior: { shape, motion, scenario }, lock: draft.locked ? { until: LockUntil.MotionEnd } : undefined });
}

/** O compartilhável que já tem essa combinação, fora o que está sendo editado. */
export function twinOf(key: BehaviorKey | undefined, editing: BehaviorName | null): BehaviorName | null {
  return NAMES.find((name) => name !== editing && BEHAVIORS[name].key === key) ?? null;
}

export function nameProblem(name: string, editing: BehaviorName | null): string | null {
  if (!NAME.test(name)) return PROBLEMS.noName;
  return name !== editing && NAMES.some((taken) => taken === name) ? PROBLEMS.takenName : null;
}

export const descriptionProblem = (description: string): string | null => (description.trim() ? null : PROBLEMS.noDescription);

/** O nome do membro de um objeto de nomes (`Shape.Sun2d`), pelo valor. */
function member<T extends Readonly<Record<string, string>>>(names: T, value: T[keyof T]): string {
  return Object.keys(names).find((key) => names[key] === value) ?? '';
}

/** A entrada pronta para colar no seed, no formato dele. */
export function seedEntry(draft: Draft): string {
  const description = draft.description.trim().replaceAll('\\', '\\\\').replaceAll("'", "\\'");
  const lock = draft.locked ? '\n    lock: { until: LockUntil.MotionEnd },' : '';
  return [
    `  ${draft.name}: BehaviorState.share({`,
    `    description: '${description}',`,
    `    state: ConciState.${member(ConciState, draft.state)},`,
    `    behavior: { shape: Shape.${member(Shape, draft.shape)}, motion: Motion.${member(Motion, draft.motion)}, scenario: Scenario.${member(Scenario, draft.scenario)} },${lock}`,
    '  }),',
  ].join('\n');
}

/** O que muda o Conci no rascunho: o nome e a descrição não mudam nada nele. */
export const looks = ({ state, shape, motion, scenario, locked }: Draft): string => `${state}.${shape}.${motion}.${scenario}.${locked}`;

/** Um compartilhável, aberto no montador. */
export function draftOf(name: BehaviorName): Draft {
  const { state, behavior, lock, description } = BEHAVIORS[name];
  return { name, description, state, shape: behavior.shape, motion: behavior.motion, scenario: behavior.scenario, locked: typeof lock?.until === 'string' };
}

/** Uma combinação achada no código, aberta no montador: falta só nome e descrição. */
export const draftFrom = ({ state, shape, motion, scenario }: CreatedCombo): Draft => ({ ...EMPTY_DRAFT, state, shape, motion, scenario });

const keyOf = ({ state, shape, motion, scenario }: CreatedCombo): BehaviorKey => `${state}.${shape}.${motion}.${scenario}`;

/** A mesma combinação criada na hora em dois arquivos ou mais, e que ainda não tem nome. */
export const candidates = (usage: BehaviorUsage): readonly CreatedCombo[] => usage.created.filter((combo) => combo.places.length > 1 && !twinOf(keyOf(combo), null));

/** Criados na hora com a combinação de um compartilhável: deveriam usar o nome. */
export const twins = (usage: BehaviorUsage): readonly { readonly name: BehaviorName; readonly places: readonly string[] }[] =>
  usage.created.flatMap((combo) => {
    const name = twinOf(keyOf(combo), null);
    return name ? [{ name, places: combo.places }] : [];
  });
