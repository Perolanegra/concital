import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IonContent } from '@ionic/angular/ion-content';
import { ToastController } from '@ionic/angular/toast-controller';
import { interval } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { Microfone } from '../../shared/ui/microfone/microfone';
import { PratoCard } from '../../shared/ui/prato-card/prato-card';

/** As sugestões trocam sozinhas neste intervalo (design system). */
const ROTATE_MS = 5000;

/**
 * Tela inicial: o concierge. Enquanto a IA não escolhe (Fase 4), as sugestões são os carros-chefes do
 * catálogo, sem o "Porque" (o motivo só existe quando o concierge escolhe).
 */
@Component({
  selector: 'app-concierge-page',
  imports: [IonContent, PratoCard, Microfone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'concierge-page' },
  template: `
    <ion-content>
      <div class="page">
        <header class="concierge-page__intro">
          <h1 class="concierge-page__display">O que vai ser hoje?</h1>
          <p class="concierge-page__subtitle">O prato certo no lugar certo, em Salvador</p>
        </header>
        @if (current(); as item) {
          @for (shown of [item]; track shown.dish.id) {
            <app-prato-card class="concierge-page__suggestion" [dish]="shown.dish" [place]="shown.place" />
          }
        } @else if (catalog.error(); as error) {
          <p class="page__empty">{{ error }}</p>
        }
      </div>
    </ion-content>
    <app-microfone class="concierge-page__mic" (speak)="voiceSoon()" />
  `,
  styleUrls: ['../page.scss', './concierge-page.scss'],
})
export class ConciergePage {
  protected readonly catalog = inject(CatalogFacade);
  private readonly toasts = inject(ToastController);
  /** Quantas trocas já houve: um fluxo do tempo, não um setInterval. */
  private readonly tick = toSignal(interval(ROTATE_MS), { initialValue: 0 });

  protected readonly current = computed(() => {
    const list = this.catalog.signatures();
    return list.length ? list[this.tick() % list.length] : null;
  });

  protected async voiceSoon(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Falar com o concierge chega na próxima fase.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
