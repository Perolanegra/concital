import { Injectable, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type Observable, catchError, map, of, startWith } from 'rxjs';
import type { Catalog, DishAtPlace } from '../domain/catalog';
import { CatalogRepository } from '../domain/catalog.repository';

/** Estado do catálogo para as telas. */
export type CatalogState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly catalog: Catalog }
  | { readonly status: 'error'; readonly message: string };

const NO_ITEMS: readonly DishAtPlace[] = [];

/** O que as telas usam do catálogo: o fluxo vira signals aqui, e as telas só leem. Registrada por provideCatalog(). */
@Injectable()
export class CatalogFacade {
  private readonly state$: Observable<CatalogState> = inject(CatalogRepository)
    .catalog()
    .pipe(
      map((catalog): CatalogState => ({ status: 'ready', catalog })),
      // A mensagem é para quem usa o app; o detalhe técnico fica no console.
      catchError((e: unknown) => {
        console.error('catálogo', e);
        return of<CatalogState>({ status: 'error', message: 'Não foi possível carregar o catálogo. Tente de novo em instantes.' });
      }),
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

  readonly error = computed(() => {
    const s = this.state();
    return s.status === 'error' ? s.message : null;
  });
}
