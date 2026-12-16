import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonModal } from '@ionic/angular/ion-modal';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { BolaFundo } from '../../shared/ui/bola-fundo/bola-fundo';
import { Botao } from '../../shared/ui/botao/botao';
import { ConciIcone } from '../../shared/ui/conci-icone/conci-icone';
import { type ConciScreen, type Viewing, guideFor } from './conci-guide';

/**
 * O Conci nas telas de visualização (docs/conci.md): o ícone que o representa e, ao tocar, ele mesmo, já sabendo o que a
 * pessoa está vendo. Enquanto não conversa (Fase 4), leva a pessoa aos caminhos que fazem sentido dali.
 */
@Component({
  selector: 'app-conci',
  imports: [RouterLink, IonModal, BolaFundo, Botao, ConciIcone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'conci' },
  template: `
    <button type="button" class="conci__button" aria-label="Chamar o Conci" aria-haspopup="dialog" (click)="open.set(true)">
      <app-conci-icone />
    </button>
    <ion-modal class="conci__sheet" aria-label="Conci" [isOpen]="open()" [initialBreakpoint]="1" [breakpoints]="[0, 1]" [handle]="true" (didDismiss)="open.set(false)">
      <ng-template>
        <div class="conci__body">
          <span class="conci__ball"><app-bola-fundo /></span>
          <h2 class="conci__name">Oi, eu sou o Conci</h2>
          <p class="conci__line">{{ guide().line }}</p>
          <div class="conci__actions">
            @for (action of guide().actions; track action.label) {
              <a app-botao [routerLink]="action.path" [queryParams]="action.params" (click)="open.set(false)">{{ action.label }}</a>
            }
          </div>
          <p class="conci__soon">Conversar comigo chega na próxima fase.</p>
        </div>
      </ng-template>
    </ion-modal>
  `,
  styleUrl: './conci.scss',
})
export class Conci {
  readonly screen = input.required<ConciScreen>();
  /** O id do que está na tela (prato, lugar ou lista), quando ela é de um só. */
  readonly id = input('');

  private readonly catalog = inject(CatalogFacade);
  private readonly identity = inject(IdentityFacade);
  protected readonly open = signal(false);
  protected readonly guide = computed(() => guideFor(this.viewing()));

  private readonly viewing = computed((): Viewing => {
    const screen = this.screen();
    if (screen === 'saved' || screen === 'login') return { screen };
    if (screen === 'profile') return { screen, canLogIn: this.identity.available && !this.identity.user() };

    const state = this.catalog.state();
    if (state.status !== 'ready') return { screen: 'waiting', message: state.status === 'error' ? state.message : 'Só um instante, estou abrindo o catálogo.' };
    if (screen === 'dish') return { screen, item: this.catalog.find(this.id()) };
    if (screen === 'place') return { screen, place: this.catalog.findPlace(this.id()), dishes: this.catalog.dishesOf(this.id()) };
    if (screen === 'list') {
      const list = this.catalog.findList(this.id());
      return { screen, list, dishes: list ? this.catalog.itemsOf(list).length : 0 };
    }
    return { screen: 'explore', dishes: this.catalog.items().length, places: this.catalog.places().length };
  });
}
