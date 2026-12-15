import type { Dish } from './dish';
import type { DishList } from './dish-list';
import type { Place } from './place';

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

  /** Um prato com o lugar dele, pelo id do prato. */
  find(dishId: string): DishAtPlace | null {
    return this.items.find((i) => i.dish.id === dishId) ?? null;
  }
}
