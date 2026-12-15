import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { ToastController } from '@ionic/angular/toast-controller';
import { CatalogStore } from '../../core/catalog/catalog.store';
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
  template: `
    <ion-content>
      <div class="page">
        <header class="intro">
          <h1 class="display">O que vai ser hoje?</h1>
          <p class="subtitle">O prato certo no lugar certo, em Salvador</p>
        </header>
        @if (current(); as item) {
          @for (shown of [item]; track shown.dish.id) {
            <app-prato-card class="enter" [dish]="shown.dish" [place]="shown.place" />
          }
        } @else if (store.error(); as error) {
          <p class="empty">{{ error }}</p>
        }
      </div>
    </ion-content>
    <app-microfone class="mic" (speak)="voiceSoon()" />
  `,
  styleUrls: ['../page.scss', './concierge-page.scss'],
})
export class ConciergePage {
  protected readonly store = inject(CatalogStore);
  private readonly toasts = inject(ToastController);
  private readonly index = signal(0);

  protected readonly current = computed(() => {
    const list = this.store.signatures();
    return list.length ? list[this.index() % list.length] : null;
  });

  constructor() {
    const timer = setInterval(() => this.index.update((i) => i + 1), ROTATE_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected async voiceSoon(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Falar com o concierge chega na próxima fase.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
