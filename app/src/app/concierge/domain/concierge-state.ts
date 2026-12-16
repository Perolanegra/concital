/**
 * O que o Conci está fazendo. As chaves são o contrato com a API (docs/conci.md): ela manda uma delas a cada passo do
 * raciocínio, e o corpo dele acompanha.
 */
export const CONCIERGE_STATES = ['resting', 'listening', 'understanding', 'searching', 'deciding', 'answering', 'doubting', 'disagreeing', 'empty'] as const;

export type ConciergeState = (typeof CONCIERGE_STATES)[number];

/** Confere o que vem de fora: uma API mais nova pode mandar um passo que este app ainda não conhece. */
export const isConciergeState = (value: string): value is ConciergeState => CONCIERGE_STATES.some((state) => state === value);
