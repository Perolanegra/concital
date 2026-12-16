/**
 * Como o Conci está em cada tela (docs/conci.md). Toda rota diz o seu em `data.conci`:
 * - `leads`: ele conduz, de corpo inteiro, e o ícone não aparece;
 * - os outros: a pessoa está vendo algo, e o ícone o representa.
 */
export const VIEWED_SCREENS = ['explore', 'list', 'dish', 'place', 'saved', 'profile', 'login'] as const;
export type ViewedScreen = (typeof VIEWED_SCREENS)[number];

export const CONCI_SCREENS = ['leads', ...VIEWED_SCREENS] as const;
export type ConciScreen = (typeof CONCI_SCREENS)[number];
