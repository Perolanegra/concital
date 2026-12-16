import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { ToastController } from '@ionic/angular/toast-controller';
import { distinctUntilChanged, interval, map, timer } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import type { ConciergeState } from '../../concierge/domain/concierge-state';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { type BallPhase, BolaConcierge } from '../../shared/ui/bola-concierge/bola-concierge';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { Microfone } from '../../shared/ui/microfone/microfone';
import { salutationAt } from './salutation';

/** Cada sugestão dura um ciclo de 9 s (design system): metade na frase, metade com os dados dentro da bola. */
const PHASE_MS = 4500;
/** A saudação confere a hora a cada minuto. */
const SALUTATION_MS = 60_000;

/**
 * Tela inicial: o concierge. Enquanto a IA não escolhe (Fase 4), as sugestões são os carros-chefes do
 * catálogo, sem o "Porque" (o motivo só existe quando o concierge escolhe).
 */
@Component({
  selector: 'app-concierge-page',
  imports: [IonContent, BolaConcierge, ConciergePresenca, Microfone],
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
          <app-bola-concierge class="concierge-page__ball" [dish]="item.dish" [place]="item.place" [phase]="phase()" (open)="openDish(item.dish.id)" />
          <div class="concierge-page__facts" [class.concierge-page__facts--inside]="phase() === 'facts'">
            @if (item.dish.signature) {
              <span class="concierge-page__fact concierge-page__badge">Carro-chefe</span>
            }
            <p class="concierge-page__fact concierge-page__place">
              {{ item.place.name }}
              @if (item.place.neighborhood; as hood) {
                <span class="concierge-page__hood">· {{ hood }}</span>
              }
            </p>
            @if (item.place.goodToKnow; as good) {
              <div class="concierge-page__notice">
                <span class="concierge-page__line concierge-page__line--upper"></span>
                <span class="concierge-page__fact concierge-page__good">{{ good }}</span>
              </div>
            }
            @if (item.dish.topReport(); as report) {
              <p class="concierge-page__fact concierge-page__report">
                <svg class="concierge-page__star" width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" /></svg>
                “{{ report.text }}” · {{ report.author }}
              </p>
            }
          </div>
        } @else {
          <app-concierge-presenca class="concierge-page__ball concierge-page__ball--waiting cc-motion cc-motion--speech" ownNight [state]="conci.state()" />
          <p class="page__empty concierge-page__waiting" role="status">{{ catalog.error() ?? 'Abrindo o catálogo' }}</p>
        }
        <div class="concierge-page__mic">
          <div class="concierge-page__speak">
            <span class="concierge-page__line concierge-page__line--lower"></span>
            <app-microfone (speak)="voiceSoon()" />
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './concierge-page.scss'],
})
export class ConciergePage {
  protected readonly catalog = inject(CatalogFacade);
  private readonly identity = inject(IdentityFacade);
  private readonly toasts = inject(ToastController);
  private readonly nav = inject(NavController);
  private readonly still = inject(REDUCED_MOTION);
  /** Quantas fases já passaram: um fluxo do tempo, não um setInterval. */
  private readonly tick = toSignal(interval(PHASE_MS), { initialValue: 0 });
  /** Bom dia, boa tarde ou boa noite, acompanhando o relógio. */
  private readonly salutation = toSignal(
    timer(SALUTATION_MS, SALUTATION_MS).pipe(
      map(() => salutationAt(new Date())),
      distinctUntilChanged(),
    ),
    { initialValue: salutationAt(new Date()) },
  );

  /** "Boa noite, Igor · Salvador"; sem login, sem o nome. */
  protected readonly greeting = computed(() => {
    const firstName = this.identity.user()?.name.split(' ')[0];
    const hello = firstName ? `${this.salutation()}, ${firstName}` : this.salutation();
    return [hello, this.catalog.city()].filter(Boolean).join(' · ');
  });

  protected readonly current = computed(() => {
    const list = this.catalog.signatures();
    return list.length ? list[Math.floor(this.tick() / 2) % list.length] : null;
  });

  /** Com "reduzir movimento", a bola fica na frase: os dados do prato já estão todos do lado de fora. */
  protected readonly phase = computed((): BallPhase => (this.tick() % 2 === 1 && !this.still ? 'facts' : 'phrase'));

  protected readonly conci = inject(ConciergeFacade);
  /** O que o Conci faz aqui, por enquanto: procura enquanto o catálogo não chega. O raciocínio (Fase 4) entra por `conci.follow`. */
  private readonly steps = toObservable(
    computed((): ConciergeState => {
      const { status } = this.catalog.state();
      if (status === 'loading') return 'searching';
      return status === 'error' ? 'empty' : 'resting';
    }),
  );

  /** O Ionic chama a cada vez que a tela entra. */
  ionViewWillEnter(): void {
    this.conci.follow(this.steps);
  }

  /** Tocar na bola abre o detalhe do prato. */
  protected openDish(id: string): void {
    void this.nav.navigateForward(['/prato', id]);
  }

  protected async voiceSoon(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Falar com o Conci chega na próxima fase.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
