import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { NavController } from '@ionic/angular/nav-controller';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import type { ConciergeState } from '../../concierge/domain/concierge-state';
import { type SearchRow, toRow } from './search-row';

const MAX_ROWS = 30;
const MAX_TERMS = 3;

/** A busca: o que a pessoa procura, o que o catálogo tem, e o que o Conci faz enquanto isso. Registrada pela tela. */
@Injectable()
export class SearchFacade {
  private readonly catalog = inject(CatalogFacade);
  private readonly conci = inject(ConciergeFacade);
  private readonly nav = inject(NavController);

  readonly query = signal('');
  readonly searching = computed(() => this.query().trim() !== '');
  readonly terms = computed(() => this.catalog.popularTerms(MAX_TERMS));
  readonly rows = computed((): readonly SearchRow[] =>
    this.catalog
      .search(this.query())
      .slice(0, MAX_ROWS)
      .map((result) => toRow(result, this.query(), this.catalog)),
  );

  /** Dito pelo leitor de tela a cada busca. */
  readonly count = computed(() => {
    if (!this.searching()) return '';
    const n = this.rows().length;
    return n === 1 ? '1 resultado' : `${n} resultados`;
  });

  /** Por que não há o que mostrar, se o catálogo ainda não veio; null quando ele veio. */
  readonly waiting = computed(() => (this.catalog.state().status === 'ready' ? null : (this.catalog.error() ?? 'Carregando o catálogo')));

  readonly conciState = this.conci.state;
  /** Ele ouve enquanto a pessoa digita, e diz quando não achou nada. */
  private readonly steps = toObservable(
    computed((): ConciergeState => {
      if (!this.searching()) return 'resting';
      if (this.rows().length) return 'listening';
      return this.catalog.state().status === 'loading' ? 'searching' : 'empty';
    }),
  );

  /** A tela está na frente: o Conci passa a acompanhar a busca. */
  enter(): void {
    this.conci.follow(this.steps);
  }

  /** O primeiro resultado, que aparece marcado. */
  openFirst(): void {
    const first = this.rows()[0];
    if (first) void this.nav.navigateForward([...first.path], { queryParams: first.params });
  }
}
