import type { CatalogState } from '../../catalog/application/catalog.facade';
import type { ViewedScreen } from '../domain/conci-screen';
import { type GuideTopic, counted } from '../domain/guide';

type Catalog = Extract<CatalogState, { status: 'ready' }>['catalog'];

/** O que o Conci sabe de quem está na tela, e do que ela mostra. */
export interface Viewing {
  /** O id do que está na tela (prato, lugar ou lista), quando ela é de um só. */
  readonly id: string;
  readonly catalog: CatalogState;
  /** Dá para entrar, e a pessoa ainda não entrou. */
  readonly guest: boolean;
}

type TopicFactory = (viewing: Viewing) => GuideTopic;

/** As telas que falam do catálogo esperam por ele, e dizem quando ele não veio. */
const fromCatalog =
  (topic: (catalog: Catalog, id: string) => GuideTopic): TopicFactory =>
  ({ catalog, id }) => {
    if (catalog.status === 'ready') return topic(catalog.catalog, id);
    return catalog.status === 'error' ? { key: 'offline', facts: { problem: catalog.message } } : { key: 'waiting' };
  };

/** O assunto de cada tela. Uma tela nova não compila até ganhar o seu. */
export const TOPICS: Readonly<Record<ViewedScreen, TopicFactory>> = {
  explore: fromCatalog(({ items, places }) => ({ key: 'explore', facts: { dishes: counted(items.length, 'dish'), places: counted(places.length, 'place') } })),

  list: fromCatalog((catalog, id) => {
    const list = catalog.findList(id);
    return list ? { key: 'list', facts: { list: list.name, chosen: counted(catalog.itemsOf(list).length, 'chosenDish') } } : { key: 'listMissing' };
  }),

  dish: fromCatalog((catalog, id) => {
    const item = catalog.find(id);
    if (!item) return { key: 'dishMissing' };
    const { dish, place } = item;
    return {
      key: dish.reports.length ? 'dish' : 'dishUntold',
      facts: { dish: dish.name, dishId: dish.id, place: place.name, placeId: place.id, goodToKnow: place.goodToKnow, reports: counted(dish.reports.length, 'report') },
    };
  }),

  place: fromCatalog((catalog, id) => {
    const place = catalog.findPlace(id);
    if (!place) return { key: 'placeMissing' };
    const dishes = catalog.dishesOf(id);
    const signature = dishes.find((dish) => dish.signature);
    return {
      key: signature ? 'placeSignature' : 'place',
      facts: { place: place.name, placeId: place.id, dishes: counted(dishes.length, 'dish'), dish: signature?.name, dishId: signature?.id },
    };
  }),

  saved: () => ({ key: 'saved' }),
  profile: ({ guest }) => ({ key: guest ? 'profileGuest' : 'profile' }),
  login: () => ({ key: 'login' }),
};
