import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { NavController } from '@ionic/angular/nav-controller';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { screenOwner } from '../../concierge/application/screen-owner';
import { BehaviorState } from '../../concierge/domain/behavior';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { ConciState } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { ConciOwner } from '../../concierge/domain/owner';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';
import { type SearchRow, toRow } from './search-row';

const MAX_ROWS = 30;
const MAX_TERMS = 3;

/** Ouvindo enquanto a pessoa digita: o anel de fogo, como uma mola. */
const TYPING = BehaviorState.create({ state: ConciState.Listening, behavior: { shape: Shape.Sun2d, motion: Motion.Spring, scenario: Scenario.Day } });

/** A busca: o que a pessoa procura, o que o catálogo tem, e o que o Conci faz enquanto isso. Registrada pela tela. */
@Injectable()
export class SearchFacade {
  private readonly catalog = inject(CatalogFacade);
  private readonly conci = inject(ConciergeFacade);
  private readonly owner = screenOwner(ConciOwner.Search);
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

  readonly conciNow = this.conci.current;
  /** O corpo terminou o movimento: o motor solta a trava, se houver. */
  motionEnded(ended: BehaviorState): void {
    this.conci.motionEnded(ended);
  }
  /** Ele ouve enquanto a pessoa digita, e diz quando não achou nada. */
  private readonly steps = toObservable(
    computed((): BehaviorState => {
      if (!this.searching()) return BEHAVIORS.calmDrift;
      if (this.rows().length) return TYPING;
      return this.catalog.state().status === 'loading' ? BEHAVIORS.cometSearch : BEHAVIORS.fallingLeaf;
    }),
  );

  /** A tela está na frente: o Conci passa a acompanhar a busca. */
  enter(): void {
    this.conci.follow(this.steps, this.owner);
  }

  /** O primeiro resultado, que aparece marcado. */
  openFirst(): void {
    const first = this.rows()[0];
    if (first) void this.nav.navigateForward([...first.path], { queryParams: first.params });
  }
}
