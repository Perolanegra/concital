/**
 * O que o Conci está fazendo. Os valores são o contrato com a API (docs/conci.md): ela vai mandar um deles a cada passo
 * do raciocínio, e o app escolhe o comportamento.
 */
export const ConciState = {
  Resting: 'resting',
  Listening: 'listening',
  Understanding: 'understanding',
  Searching: 'searching',
  Deciding: 'deciding',
  Answering: 'answering',
  Doubting: 'doubting',
  Disagreeing: 'disagreeing',
  Empty: 'empty',
} as const;

export type ConciState = (typeof ConciState)[keyof typeof ConciState];

export const CONCI_STATES: readonly ConciState[] = Object.values(ConciState);

/** De 0 a 1: o quanto ele está raciocinando em cada estado. É o brilho em volta da forma, qualquer que seja ela. */
export const REASONING: Readonly<Record<ConciState, number>> = {
  [ConciState.Resting]: 0,
  [ConciState.Listening]: 0.25,
  [ConciState.Understanding]: 0.4,
  [ConciState.Searching]: 0.65,
  [ConciState.Deciding]: 1,
  [ConciState.Answering]: 0.5,
  [ConciState.Doubting]: 0.2,
  [ConciState.Disagreeing]: 0.7,
  [ConciState.Empty]: 0,
};
