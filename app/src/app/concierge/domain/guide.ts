import type { ConciergeState } from './concierge-state';
import { type ActionSeed, type GuideFact, GUIDES, GUIDE_ACTIONS, type GuideKey, type GuideSeed, NOUNS } from './guide.seed';

/** O que não se sabe fica de fora, ou vem null. */
export type GuideFacts = Readonly<Partial<Record<GuideFact, string | null>>>;

/** O assunto de agora: qual guia da semente, e os fatos que o preenchem. */
export interface GuideTopic {
  readonly key: GuideKey;
  readonly facts?: GuideFacts;
}

export type GuideAction = ActionSeed;

/** "1 relato", "2 relatos". */
export const counted = (n: number, noun: keyof typeof NOUNS): string => `${n} ${NOUNS[noun][n === 1 ? 0 : 1]}`;

/** O que o Conci diz numa tela, o que faz enquanto diz, e para onde pode levar a pessoa. Só afirma o que tem fato. */
export class Guide {
  private constructor(
    readonly state: ConciergeState,
    readonly line: string,
    readonly actions: readonly GuideAction[],
  ) {}

  static create({ key, facts = {} }: GuideTopic): Guide {
    const seed: GuideSeed = GUIDES[key];
    const known = new Map(Object.entries(facts).flatMap(([name, value]) => (value ? [[name, value] as const] : [])));
    return new Guide(
      seed.state,
      seed.sentences.flatMap((sentence) => fill(sentence, known) ?? []).join(' '),
      seed.actions.flatMap((name) => fillAction(GUIDE_ACTIONS[name], known) ?? []),
    );
  }
}

type Known = ReadonlyMap<string, string>;

/** Troca cada {fato} pelo valor; null se faltar algum. */
function fill(text: string, known: Known): string | null {
  const names = [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name);
  return names.every((name) => known.has(name)) ? text.replace(/\{(\w+)\}/g, (_, name: string) => known.get(name) ?? '') : null;
}

function fillAction({ label, path, params = {} }: ActionSeed, known: Known): GuideAction | null {
  const name = fill(label, known);
  const steps = path.flatMap((step) => fill(step, known) ?? []);
  const query = Object.entries(params).flatMap(([key, value]) => {
    const filled = fill(value, known);
    return filled === null ? [] : [[key, filled] as const];
  });
  if (name === null || steps.length < path.length || query.length < Object.keys(params).length) return null;
  return { label: name, path: steps, ...(query.length ? { params: Object.fromEntries(query) } : {}) };
}
