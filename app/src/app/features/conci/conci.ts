import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IonModal } from '@ionic/angular/ion-modal';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { GuideFacade } from '../../concierge/application/guide.facade';
import { screenOwner } from '../../concierge/application/screen-owner';
import type { ViewedScreen } from '../../concierge/domain/conci-screen';
import { ConciOwner } from '../../concierge/domain/owner';
import { Botao } from '../../shared/ui/botao/botao';
import { ConciIcone } from '../../shared/ui/conci-icone/conci-icone';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';

/**
 * O Conci nas telas de visualização (docs/conci.md): o ícone que o representa e, ao tocar, ele mesmo, já sabendo o que a
 * pessoa está vendo. Enquanto não conversa (Fase 4), leva a pessoa aos caminhos que fazem sentido dali.
 */
@Component({
  selector: 'app-conci',
  imports: [RouterLink, IonModal, Botao, ConciIcone, ConciergePresenca],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'conci' },
  template: `
    <button type="button" class="conci__button" aria-label="Chamar o Conci" aria-haspopup="dialog" (click)="call()">
      <app-conci-icone />
    </button>
    <ion-modal class="conci__sheet" aria-label="Conci" [isOpen]="open()" [initialBreakpoint]="1" [breakpoints]="[0, 1]" [handle]="true" (didDismiss)="open.set(false)">
      <ng-template>
        <div class="conci__body">
          <app-concierge-presenca class="conci__ball" ownScenario [behaviorState]="conci.current()" (ended)="conci.motionEnded($event)" />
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
  readonly screen = input.required<ViewedScreen>();
  /** O id do que está na tela (prato, lugar ou lista), quando ela é de um só. */
  readonly id = input('');

  protected readonly conci = inject(ConciergeFacade);
  private readonly owner = screenOwner(ConciOwner.Panel);
  protected readonly guide = inject(GuideFacade).guideFor(this.screen, this.id);
  protected readonly open = signal(false);
  private readonly steps = toObservable(computed(() => this.guide().behavior));

  protected call(): void {
    this.conci.follow(this.steps, this.owner);
    this.open.set(true);
  }
}
