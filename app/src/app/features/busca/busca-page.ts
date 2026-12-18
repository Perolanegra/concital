import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { EMPTY, fromEvent, map } from 'rxjs';
import { FullScreen } from '../../layout/full-screen';
import { BolaFundo } from '../../shared/ui/bola-fundo/bola-fundo';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { SearchFacade } from './search.facade';

const visibleHeight = (): number => window.visualViewport?.height ?? window.innerHeight;

/**
 * Busca, aberta pela lupa do menu. Parada, a bola do concierge convida; ao tocar no campo, ela some, o campo sobe para
 * o topo e a busca toma a tela, com os resultados aparecendo enquanto a pessoa digita. Sair do campo vazio desfaz.
 */
@Component({
  selector: 'app-busca-page',
  imports: [RouterLink, IonContent, BolaFundo, ConciergePresenca],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SearchFacade],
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
              [value]="search.query()"
              (focus)="active.set(true)"
              (blur)="leaveIfEmpty()"
              (input)="search.query.set(field.value)"
              (keydown.enter)="search.openFirst()"
              (keydown.escape)="close()"
            />
            @if (search.searching()) {
              <button type="button" class="busca-page__clear" aria-label="Limpar a busca" (mousedown)="$event.preventDefault()" (click)="clear()">
                <svg class="busca-page__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            }
          </div>

          @if (!search.searching()) {
            <div class="busca-page__start" (mousedown)="$event.preventDefault()">
              @if (search.terms().length) {
                <p class="busca-page__hint" id="busca-comecar">Para começar, tente</p>
                <ul class="busca-page__terms" aria-labelledby="busca-comecar">
                  @for (term of search.terms(); track term) {
                    <li><button type="button" class="busca-page__term" (click)="start(term)">{{ term }}</button></li>
                  }
                </ul>
              }
              <a class="busca-page__all" routerLink="/explorar">Ver todos os pratos e lugares</a>
            </div>
          } @else if (search.rows().length) {
            <ul class="busca-page__results" aria-label="Resultados" animate.enter="busca-page__results--entering">
              @for (row of search.rows(); track row.key) {
                <li>
                  <a class="busca-page__row" [routerLink]="row.path" [queryParams]="row.params" (mousedown)="$event.preventDefault()">
                    <span class="busca-page__kind">
                      <svg class="busca-page__icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="row.icon" /></svg>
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
              <app-concierge-presenca class="busca-page__answer" ownScenario [behaviorState]="search.conciNow()" (ended)="search.motionEnded($event)" />
              @if (search.waiting(); as message) {
                <p class="busca-page__none-text">{{ message }}</p>
              } @else {
                <p class="busca-page__none-title">Nada com “{{ search.query().trim() }}” por aqui ainda</p>
                <p class="busca-page__none-text">Foi a algum lugar assim? Seu relato coloca ele no catálogo.</p>
                <a class="busca-page__all" routerLink="/relato">Contar como foi</a>
                <a class="busca-page__all" routerLink="/explorar">Ver todos os pratos e lugares</a>
              }
            </div>
          }
          <p class="busca-page__count" role="status">{{ search.count() }}</p>
        </div>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './busca-page.scss'],
})
export class BuscaPage {
  protected readonly search = inject(SearchFacade);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  /** A busca tomou a tela: o menu some junto. */
  protected readonly active = inject(FullScreen).on;

  /** A altura que o teclado deixa livre: no iPhone ele cobre a página sem mudar o tamanho dela. */
  protected readonly visibleHeight = toSignal(window.visualViewport ? fromEvent(window.visualViewport, 'resize').pipe(map(visibleHeight)) : EMPTY, {
    initialValue: visibleHeight(),
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.active.set(false));
  }

  /** O Ionic chama a cada vez que a tela entra. */
  ionViewWillEnter(): void {
    this.search.enter();
  }

  protected leaveIfEmpty(): void {
    if (!this.search.searching()) this.close();
  }

  /** O X limpa e continua no campo, para procurar outra coisa. */
  protected clear(): void {
    this.search.query.set('');
    this.field().nativeElement.focus();
  }

  protected close(): void {
    this.search.query.set('');
    this.active.set(false);
    this.field().nativeElement.blur();
  }

  /** Um dos termos de "Para começar". */
  protected start(term: string): void {
    this.search.query.set(term);
    this.active.set(true);
  }
}
