import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type Observable, Subject, catchError, map, of, startWith, switchMap } from 'rxjs';
import type { Catalog, DishAtPlace } from '../domain/catalog';
import { CatalogRepository } from '../domain/catalog.repository';
import type { Dish } from '../domain/dish';
import type { DishList } from '../domain/dish-list';
import type { Place } from '../domain/place';
import type { Report } from '../domain/report';
import type { SearchResult } from '../domain/search';

/** Estado do catálogo para as telas. */
export type CatalogState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly catalog: Catalog }
  | { readonly status: 'error'; readonly message: string };

const NO_ITEMS: readonly DishAtPlace[] = [];
const NO_PLACES: readonly Place[] = [];

/** O que as telas usam do catálogo: o fluxo vira signals aqui, e as telas só leem. Registrada por provideCatalog(). */
@Injectable()
export class CatalogFacade {
  private readonly repository = inject(CatalogRepository);
  private readonly reloads = new Subject<void>();

  private readonly state$: Observable<CatalogState> = this.reloads.pipe(
    startWith(undefined),
    switchMap(() =>
      this.repository.catalog().pipe(
        map((catalog): CatalogState => ({ status: 'ready', catalog })),
        // A mensagem é para quem usa o app; o detalhe técnico fica no console.
        catchError((e: unknown) => {
          console.error('catálogo', e);
          return of<CatalogState>({ status: 'error', message: 'Não foi possível carregar o catálogo. Tente de novo em instantes.' });
        }),
      ),
    ),
    startWith<CatalogState>({ status: 'loading' }),
  );

  readonly state = toSignal(this.state$, { requireSync: true });

  private readonly catalog = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.catalog : null;
  });

  /** A cidade do catálogo (null enquanto carrega). */
  readonly city = computed(() => this.catalog()?.city ?? null);
  /** Todos os pares prato + lugar. */
  readonly items = computed(() => this.catalog()?.items ?? NO_ITEMS);
  /** Os carros-chefes. */
  readonly signatures = computed(() => this.catalog()?.signatures() ?? NO_ITEMS);
  /** Um prato com o lugar, pelo id; null enquanto carrega ou se não existir. Lido dentro de computed, acompanha o catálogo. */
  find(dishId: string): DishAtPlace | null {
    return this.catalog()?.find(dishId) ?? null;
  }

  readonly places = computed(() => this.catalog()?.places ?? NO_PLACES);

  findPlace(placeId: string): Place | null {
    return this.catalog()?.findPlace(placeId) ?? null;
  }

  dishesOf(placeId: string): readonly Dish[] {
    return this.catalog()?.dishesOf(placeId) ?? [];
  }

  reportsAt(place: Place): readonly Report[] {
    return this.catalog()?.reportsAt(place) ?? [];
  }

  findList(listId: string): DishList | null {
    return this.catalog()?.findList(listId) ?? null;
  }

  itemsOf(list: DishList): readonly DishAtPlace[] {
    return this.catalog()?.itemsOf(list) ?? NO_ITEMS;
  }

  /** Procura no catálogo já carregado: responde a cada letra, e funciona também sem a API. */
  search(query: string): readonly SearchResult[] {
    return this.catalog()?.search(query) ?? [];
  }

  popularTerms(limit: number): readonly string[] {
    return this.catalog()?.popularTerms(limit) ?? [];
  }

  /** Lê o catálogo de novo, sem voltar para "carregando": a tela fica com o que tem até o novo chegar. */
  reload(): void {
    this.reloads.next();
  }

  readonly error = computed(() => {
    const s = this.state();
    return s.status === 'error' ? s.message : null;
  });
}
