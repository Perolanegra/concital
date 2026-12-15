import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { ToastController } from '@ionic/angular/toast-controller';
import { distinctUntilChanged, interval, map, timer } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { Microfone } from '../../shared/ui/microfone/microfone';
import { PratoCard } from '../../shared/ui/prato-card/prato-card';
import { salutationAt } from './salutation';

/** As sugestões trocam sozinhas neste intervalo (design system). */
const ROTATE_MS = 5000;
/** A saudação confere a hora a cada minuto. */
const SALUTATION_MS = 60_000;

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
      <div class="page concierge-page__body">
        <header class="concierge-page__intro">
          <p class="concierge-page__greeting">{{ greeting() }}</p>
          <h1 class="concierge-page__display">Onde comer hoje?</h1>
          <p class="concierge-page__subtitle">Perto de você, o melhor pra hoje</p>
        </header>
        @if (current(); as item) {
          @for (shown of [item]; track shown.dish.id) {
            <app-prato-card animate.enter="concierge-page__suggestion--entering" [dish]="shown.dish" [place]="shown.place" (open)="openDish(shown.dish.id)" />
          }
        } @else if (catalog.error(); as error) {
          <p class="page__empty">{{ error }}</p>
        }
        <div class="concierge-page__mic">
          <app-microfone (speak)="voiceSoon()" />
        </div>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './concierge-page.scss'],
})
export class ConciergePage {
  protected readonly catalog = inject(CatalogFacade);
  private readonly toasts = inject(ToastController);
  private readonly nav = inject(NavController);
  /** Quantas trocas já houve: um fluxo do tempo, não um setInterval. */
  private readonly tick = toSignal(interval(ROTATE_MS), { initialValue: 0 });
  /** Bom dia, boa tarde ou boa noite, acompanhando o relógio. */
  private readonly salutation = toSignal(
    timer(SALUTATION_MS, SALUTATION_MS).pipe(
      map(() => salutationAt(new Date())),
      distinctUntilChanged(),
    ),
    { initialValue: salutationAt(new Date()) },
  );

  /** "Boa noite · Salvador". O nome da pessoa entra aqui quando houver login. */
  protected readonly greeting = computed(() => {
    const city = this.catalog.city();
    return city ? `${this.salutation()} · ${city}` : this.salutation();
  });

  protected readonly current = computed(() => {
    const list = this.catalog.signatures();
    return list.length ? list[this.tick() % list.length] : null;
  });

  /** Tocar no card abre o detalhe do prato. */
  protected openDish(id: string): void {
    void this.nav.navigateForward(['/prato', id]);
  }

  protected async voiceSoon(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Falar com o concierge chega na próxima fase.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
