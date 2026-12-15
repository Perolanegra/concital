import { Injectable, computed, inject, signal } from '@angular/core';
import { CatalogRepository } from './catalog.repository';
import type { Catalog, Dish, Place } from './catalog.model';

/** Um prato com o lugar dele: a unidade do Concital. */
export interface DishAtPlace {
  dish: Dish;
  place: Place;
}

/** O catálogo carregado, para as telas (sinais). */
@Injectable({ providedIn: 'root' })
export class CatalogStore {
  private readonly repo = inject(CatalogRepository);
  private readonly catalog = signal<Catalog | null>(null);
  readonly error = signal<string | null>(null);

  readonly loaded = computed(() => this.catalog() !== null);

  /** Todos os pares prato + lugar, na ordem do catálogo. */
  readonly items = computed<DishAtPlace[]>(() => {
    const c = this.catalog();
    if (!c) return [];
    const places = new Map(c.places.map((p) => [p.id, p]));
    return c.dishes.flatMap((dish) => {
      const place = places.get(dish.placeId);
      return place ? [{ dish, place }] : [];
    });
  });

  /** Os carros-chefes: as sugestões da tela inicial enquanto o concierge não escolhe. */
  readonly signatures = computed(() => this.items().filter((i) => i.dish.signature));

  constructor() {
    this.repo.load().then(
      (c) => this.catalog.set(c),
      (e: unknown) => this.error.set(e instanceof Error ? e.message : 'não foi possível carregar o catálogo'),
    );
  }
}
