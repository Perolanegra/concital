import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import type { ConciergeMotion } from '../concierge-movimento/motions/motions';

/** O corpo que o concierge assume. O sol é a base: ele se recolhe para virar outra forma, e volta no fim. */
export type ConciergeForm = 'sun' | 'fire' | 'universe' | 'neutrons' | 'black-hole' | 'confused' | 'sad';

interface StateLook {
  /** O nome do estado, como a pessoa o leria. */
  readonly label: string;
  /** As formas que servem ao estado. Com mais de uma, elas se revezam. */
  readonly forms: readonly [ConciergeForm, ...ConciergeForm[]];
  /** Como ele se move nesse estado. Com mais de um, também se revezam. */
  readonly motions: readonly [ConciergeMotion, ...ConciergeMotion[]];
  /** De 0 a 1: o quanto ele está raciocinando. É o brilho em volta da forma. */
  readonly intensity: number;
  /** De 0 a 1: o quanto a tela anoitece. É 0 ou pelo menos 0,82: no meio do caminho nenhum texto teria contraste. */
  readonly night: number;
}

/** Como cada estado aparece. Um estado novo no contrato não compila até ganhar uma linha aqui. */
export const STATES: Readonly<Record<ConciergeState, StateLook>> = {
  resting: { label: 'Em repouso', forms: ['sun'], motions: ['drift'], intensity: 0, night: 0 },
  listening: { label: 'Ouvindo', forms: ['fire'], motions: ['spring'], intensity: 0.25, night: 0 },
  understanding: { label: 'Entendendo', forms: ['universe'], motions: ['spiral'], intensity: 0.4, night: 0.82 },
  searching: { label: 'Procurando', forms: ['neutrons', 'universe'], motions: ['comet'], intensity: 0.65, night: 0.9 },
  deciding: { label: 'Decidindo', forms: ['black-hole', 'neutrons'], motions: ['leap'], intensity: 1, night: 0.96 },
  answering: { label: 'Respondendo', forms: ['fire', 'sun'], motions: ['hop', 'shooting-star'], intensity: 0.5, night: 0 },
  doubting: { label: 'Em dúvida', forms: ['confused'], motions: ['roll'], intensity: 0.2, night: 0.82 },
  disagreeing: { label: 'Discordando', forms: ['black-hole'], motions: ['teleport'], intensity: 0.7, night: 0.9 },
  empty: { label: 'Não encontrei nada', forms: ['sad'], motions: ['leaf'], intensity: 0, night: 0.82 },
};

const NIGHT_FORMS: ReadonlySet<ConciergeForm> = new Set<ConciergeForm>(['universe', 'neutrons', 'black-hole', 'confused']);

/** As formas de luz clara só aparecem sobre o escuro. */
export const needsNight = (form: ConciergeForm): boolean => NIGHT_FORMS.has(form);

const WORD_FORMS: ReadonlySet<ConciergeForm> = new Set<ConciergeForm>(['sun', 'fire']);

/** Só o sol e o anel de fogo têm lugar para palavras em cima. */
export const holdsWords = (form: ConciergeForm): boolean => WORD_FORMS.has(form);

export const isNight = (state: ConciergeState): boolean => STATES[state].night > 0;
