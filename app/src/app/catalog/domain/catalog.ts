import { plainText } from '../../shared/plain-text';
import type { Dish } from './dish';
import type { DishList } from './dish-list';
import { neighborhoodsOf } from './neighborhood';
import type { Place } from './place';
import type { Report } from './report';
import { type SearchResult, searchCatalog } from './search';

/** Um prato com o lugar dele: a unidade do Concital. */
export interface DishAtPlace {
  readonly dish: Dish;
  readonly place: Place;
}

export interface CatalogProps {
  city: string;
  places: readonly Place[];
  dishes: readonly Dish[];
  lists: readonly DishList[];
}

/** O catálogo de uma cidade. Prato de lugar que não existe fica de fora (nada inventado). */
export class Catalog {
  /** Todos os pares prato + lugar, na ordem do catálogo. */
  readonly items: readonly DishAtPlace[];

  private constructor(
    readonly city: string,
    readonly places: readonly Place[],
    readonly lists: readonly DishList[],
    dishes: readonly Dish[],
  ) {
    const byId = new Map(places.map((p) => [p.id, p]));
    this.items = dishes.flatMap((dish) => {
      const place = byId.get(dish.placeId);
      return place ? [{ dish, place }] : [];
    });
  }

  static create(props: CatalogProps): Catalog {
    return new Catalog(props.city, [...props.places], [...props.lists], props.dishes);
  }

  /** Os carros-chefes de cada casa. */
  signatures(): readonly DishAtPlace[] {
    return this.items.filter((i) => i.dish.signature);
  }

  findPlace(placeId: string): Place | null {
    return this.places.find((p) => p.id === placeId) ?? null;
  }

  dishesOf(placeId: string): readonly Dish[] {
    return this.items.flatMap((i) => (i.place.id === placeId ? [i.dish] : []));
  }

  /** Todos os relatos feitos num lugar, com ou sem prato. */
  reportsAt(place: Place): readonly Report[] {
    return [...place.reports, ...this.dishesOf(place.id).flatMap((d) => d.reports)];
  }

  findList(listId: string): DishList | null {
    return this.lists.find((l) => l.id === listId) ?? null;
  }

  /** Os pratos de uma lista, na ordem dela. */
  itemsOf(list: DishList): readonly DishAtPlace[] {
    return list.dishIds.flatMap((id) => this.find(id) ?? []);
  }

  /** Procura em tudo: pratos, lugares, listas e relatos. */
  search(query: string): readonly SearchResult[] {
    return searchCatalog(this, query);
  }

  /** O que mais se repete, entre nomes de prato e bairros: um começo para quem ainda não sabe o que procurar. */
  popularTerms(limit: number): readonly string[] {
    const terms = this.items.flatMap(({ dish, place }) => [dish.name, ...neighborhoodsOf(place, dish.reports)]);
    const counts = new Map<string, { term: string; count: number }>();
    for (const term of terms) {
      const key = plainText(term);
      const seen = counts.get(key);
      counts.set(key, { term: seen?.term ?? term, count: (seen?.count ?? 0) + 1 });
    }
    return [...counts.values()]
      .filter(({ count }) => count > 1)
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map(({ term }) => term);
  }

  /** Um prato com o lugar dele, pelo id do prato. */
  find(dishId: string): DishAtPlace | null {
    return this.items.find((i) => i.dish.id === dishId) ?? null;
  }
}
