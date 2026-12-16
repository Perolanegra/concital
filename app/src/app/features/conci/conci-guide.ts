import type { DishAtPlace } from '../../catalog/domain/catalog';
import type { Dish } from '../../catalog/domain/dish';
import type { DishList } from '../../catalog/domain/dish-list';
import type { Place } from '../../catalog/domain/place';
import type { ConciergeState } from '../../concierge/domain/concierge-state';

/**
 * Como o Conci está em cada tela (docs/conci.md). Toda rota diz o seu em `data.conci`:
 * - `leads`: ele conduz, de corpo inteiro, e o ícone não aparece;
 * - os outros: a pessoa está vendo algo, e o ícone o representa.
 */
export const CONCI_SCREENS = ['leads', 'explore', 'list', 'dish', 'place', 'saved', 'profile', 'login'] as const;
export type ConciScreen = (typeof CONCI_SCREENS)[number];

/** O que a pessoa está vendo, com os dados que a tela mostra. O que não existe vem null; `waiting` é o catálogo a caminho, e `offline`, quando ele não veio. */
export type Viewing =
  | { readonly screen: 'explore'; readonly dishes: number; readonly places: number }
  | { readonly screen: 'list'; readonly list: DishList | null; readonly dishes: number }
  | { readonly screen: 'dish'; readonly item: DishAtPlace | null }
  | { readonly screen: 'place'; readonly place: Place | null; readonly dishes: readonly Dish[] }
  | { readonly screen: 'saved' }
  | { readonly screen: 'profile'; readonly canLogIn: boolean }
  | { readonly screen: 'login' }
  | { readonly screen: 'waiting' | 'offline'; readonly message: string };

export interface GuideAction {
  readonly label: string;
  readonly path: readonly string[];
  readonly params?: Readonly<Record<string, string>>;
}

/** O que o Conci diz nesta tela e para onde pode levar a pessoa. */
export interface Guide {
  /** O que ele está fazendo enquanto diz isto. */
  readonly state: ConciergeState;
  readonly line: string;
  readonly actions: readonly GuideAction[];
}

const SEARCH: GuideAction = { label: 'Procurar outra coisa', path: ['/buscar'] };
const EXPLORE: GuideAction = { label: 'Ver todos os pratos e lugares', path: ['/explorar'] };
const TODAY: GuideAction = { label: 'Ver o que sugiro hoje', path: ['/concierge'] };

const count = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Só afirma o que está no catálogo. */
export function guideFor(viewing: Viewing): Guide {
  switch (viewing.screen) {
    case 'waiting':
      return { state: 'searching', line: viewing.message, actions: [] };
    case 'offline':
      return { state: 'empty', line: viewing.message, actions: [] };
    case 'dish': {
      const { item } = viewing;
      if (!item) return { state: 'empty', line: 'Não achei esse prato no catálogo.', actions: [SEARCH, TODAY] };
      const reports = item.dish.reports.length;
      const told = reports ? `Tenho ${count(reports, 'relato', 'relatos')} de quem provou.` : 'Ninguém contou como foi ainda.';
      const good = item.place.goodToKnow ? ` Antes de ir: ${item.place.goodToKnow}.` : '';
      return {
        state: 'answering',
        line: `${item.dish.name}, no ${item.place.name}. ${told}${good}`,
        actions: [
          { label: 'Conhecer o lugar', path: ['/lugar', item.place.id] },
          { label: 'Contar como foi', path: ['/relato'], params: { prato: item.dish.id } },
          SEARCH,
        ],
      };
    }
    case 'place': {
      const { place, dishes } = viewing;
      if (!place) return { state: 'empty', line: 'Não achei esse lugar no catálogo.', actions: [SEARCH, TODAY] };
      const best = dishes.find((dish) => dish.signature) ?? null;
      return {
        state: 'answering',
        line: best ? `No ${place.name}, o carro-chefe é ${best.name}.` : `Do ${place.name}, conheço ${count(dishes.length, 'prato', 'pratos')}.`,
        actions: [
          ...(best ? [{ label: `Abrir ${best.name}`, path: ['/prato', best.id] }] : []),
          { label: 'Contar como foi', path: ['/relato'], params: { lugar: place.id } },
          SEARCH,
        ],
      };
    }
    case 'list':
      return viewing.list
        ? { state: 'answering', line: `${viewing.list.name}: ${count(viewing.dishes, 'prato escolhido', 'pratos escolhidos')} a dedo.`, actions: [EXPLORE, SEARCH] }
        : { state: 'empty', line: 'Não achei essa lista.', actions: [EXPLORE, SEARCH] };
    case 'explore':
      return {
        state: 'answering',
        line: `Aqui está tudo o que conheço: ${count(viewing.dishes, 'prato', 'pratos')} em ${count(viewing.places, 'lugar', 'lugares')}.`,
        actions: [TODAY, SEARCH],
      };
    case 'saved':
      return { state: 'answering', line: 'Aqui vão ficar os pratos que você guardar para depois.', actions: [TODAY, EXPLORE] };
    case 'profile':
      return {
        state: 'answering',
        line: 'Quanto mais eu souber do seu gosto, melhor eu indico.',
        actions: [...(viewing.canLogIn ? [{ label: 'Entrar ou criar conta', path: ['/entrar'] }] : []), TODAY],
      };
    case 'login':
      return { state: 'answering', line: 'Com uma conta, você conta como foi e dá estrela aos relatos. Para procurar, não precisa.', actions: [SEARCH, TODAY] };
  }
}
