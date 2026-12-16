import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { EMPTY, fromEvent, map } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import type { SearchResult } from '../../catalog/domain/search';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import type { ConciergeState } from '../../concierge/domain/concierge-state';
import { FullScreen } from '../../layout/full-screen';
import { BolaFundo } from '../../shared/ui/bola-fundo/bola-fundo';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { type SearchRow, toRow } from './search-row';

const ICONS: Readonly<Record<SearchResult['kind'], string>> = {
  dish: 'M4 18h16M6 18a6 6 0 0 1 12 0M12 9V7M10 7h4',
  place: 'M12 21s6.5-5.7 6.5-11a6.5 6.5 0 0 0-13 0c0 5.3 6.5 11 6.5 11zM12 7.8a2.2 2.2 0 1 0 0 4.4a2.2 2.2 0 1 0 0-4.4',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  report: 'M4 5h16v12h-9l-5 4v-4H4z',
};
const MAX_ROWS = 30;
const MAX_TERMS = 3;

const visibleHeight = (): number => window.visualViewport?.height ?? window.innerHeight;

/**
 * Busca, aberta pela lupa do menu. Parada, a bola do concierge convida; ao tocar no campo, ela some, o campo sobe para
 * o topo e a busca toma a tela, com os resultados aparecendo enquanto a pessoa digita. Sair do campo vazio desfaz.
 */
@Component({
  selector: 'app-busca-page',
  imports: [RouterLink, IonContent, BolaFundo, ConciergePresenca],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'busca-page', '[class.busca-page--active]': 'active()', '[style.--visible-height.px]': 'visibleHeight()' },
  template: `
    <ion-content [scrollY]="!active()">
      <div class="page busca-page__body">
        <h1 class="busca-page__ball">
          <app-bola-fundo />
          <span class="busca-page__title">Pesquise sobre experiências</span>
          <span class="busca-page__subtitle">Pratos, lugares, listas e relatos de quem foi</span>
        </h1>

        <!-- O mousedown não tira o foco do campo: senão a tela se desfaz antes de o toque chegar ao botão. -->
        <div class="busca-page__search">
          <div class="busca-page__field">
            <svg class="busca-page__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5a6 6 0 1 0 0 12a6 6 0 1 0 0-12M20 20l-4.5-4.5" /></svg>
            <input
              #field
              class="busca-page__input"
              type="text"
              role="searchbox"
              enterkeyhint="search"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              maxlength="80"
              aria-label="Pesquisar no app"
              placeholder="Pesquise para encontrar no app"
              [value]="query()"
              (focus)="active.set(true)"
              (blur)="leaveIfEmpty()"
              (input)="query.set(field.value)"
              (keydown.enter)="openFirst()"
              (keydown.escape)="close()"
            />
            @if (searching()) {
              <button type="button" class="busca-page__clear" aria-label="Limpar a busca" (mousedown)="$event.preventDefault()" (click)="clear()">
                <svg class="busca-page__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            }
          </div>

          @if (!searching()) {
            <div class="busca-page__start" (mousedown)="$event.preventDefault()">
              @if (terms().length) {
                <p class="busca-page__hint" id="busca-comecar">Para começar, tente</p>
                <ul class="busca-page__terms" aria-labelledby="busca-comecar">
                  @for (term of terms(); track term) {
                    <li><button type="button" class="busca-page__term" (click)="start(term)">{{ term }}</button></li>
                  }
                </ul>
              }
              <a class="busca-page__all" routerLink="/explorar">Ver todos os pratos e lugares</a>
            </div>
          } @else if (rows().length) {
            <ul class="busca-page__results" aria-label="Resultados" animate.enter="busca-page__results--entering">
              @for (row of rows(); track row.key) {
                <li>
                  <a class="busca-page__row" [routerLink]="row.path" [queryParams]="row.params" (mousedown)="$event.preventDefault()">
                    <span class="busca-page__kind">
                      <svg class="busca-page__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icons[row.kind]" /></svg>
                    </span>
                    <span class="busca-page__texts">
                      <span class="busca-page__name">
                        @for (part of row.title; track $index) {
                          @if (part.match) {
                            <mark class="busca-page__match">{{ part.text }}</mark>
                          } @else {
                            <ng-container>{{ part.text }}</ng-container>
                          }
                        }
                      </span>
                      <span class="busca-page__where">{{ row.where }}</span>
                      <span class="busca-page__more">{{ row.more }}</span>
                    </span>
                  </a>
                </li>
              }
            </ul>
          } @else {
            <div class="busca-page__none" (mousedown)="$event.preventDefault()">
              <app-concierge-presenca class="busca-page__answer" ownNight [state]="conci.state()" />
              @if (catalog.state().status === 'ready') {
                <p class="busca-page__none-title">Nada com “{{ query().trim() }}” por aqui ainda</p>
                <p class="busca-page__none-text">Foi a algum lugar assim? Seu relato coloca ele no catálogo.</p>
                <a class="busca-page__all" routerLink="/relato">Contar como foi</a>
                <a class="busca-page__all" routerLink="/explorar">Ver todos os pratos e lugares</a>
              } @else {
                <p class="busca-page__none-text">{{ catalog.error() ?? 'Carregando o catálogo' }}</p>
              }
            </div>
          }
          <p class="busca-page__count" role="status">{{ count() }}</p>
        </div>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './busca-page.scss'],
})
export class BuscaPage {
  protected readonly catalog = inject(CatalogFacade);
  private readonly nav = inject(NavController);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  /** A busca tomou a tela: o menu some junto. */
  protected readonly active = inject(FullScreen).on;
  protected readonly query = signal('');
  protected readonly icons = ICONS;

  /** A altura que o teclado deixa livre: no iPhone ele cobre a página sem mudar o tamanho dela. */
  protected readonly visibleHeight = toSignal(window.visualViewport ? fromEvent(window.visualViewport, 'resize').pipe(map(visibleHeight)) : EMPTY, {
    initialValue: visibleHeight(),
  });

  protected readonly searching = computed(() => this.query().trim() !== '');
  protected readonly terms = computed(() => this.catalog.popularTerms(MAX_TERMS));
  protected readonly rows = computed((): readonly SearchRow[] =>
    this.catalog
      .search(this.query())
      .slice(0, MAX_ROWS)
      .map((result) => toRow(result, this.query(), this.catalog)),
  );
  protected readonly conci = inject(ConciergeFacade);
  /** O que o Conci faz aqui: ouve enquanto a pessoa digita, e diz quando não achou nada. */
  private readonly steps = toObservable(
    computed((): ConciergeState => {
      if (!this.searching()) return 'resting';
      if (this.rows().length) return 'listening';
      return this.catalog.state().status === 'loading' ? 'searching' : 'empty';
    }),
  );
  /** Dito pelo leitor de tela a cada busca. */
  protected readonly count = computed(() => {
    if (!this.searching()) return '';
    const n = this.rows().length;
    return n === 1 ? '1 resultado' : `${n} resultados`;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.active.set(false));
  }

  /** O Ionic chama a cada vez que a tela entra. */
  ionViewWillEnter(): void {
    this.conci.follow(this.steps);
  }

  protected leaveIfEmpty(): void {
    if (!this.searching()) this.close();
  }

  /** O X limpa e continua no campo, para procurar outra coisa. */
  protected clear(): void {
    this.query.set('');
    this.field().nativeElement.focus();
  }

  protected close(): void {
    this.query.set('');
    this.active.set(false);
    this.field().nativeElement.blur();
  }

  /** Um dos termos de "Para começar". */
  protected start(term: string): void {
    this.query.set(term);
    this.active.set(true);
  }

  /** O botão de buscar do teclado abre o primeiro resultado, que aparece marcado. */
  protected openFirst(): void {
    const first = this.rows()[0];
    if (first) void this.nav.navigateForward([...first.path], { queryParams: first.params });
  }
}
