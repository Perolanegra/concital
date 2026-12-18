import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { BolaConcierge } from '../../shared/ui/bola-concierge/bola-concierge';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { Microfone } from '../../shared/ui/microfone/microfone';
import { Notice } from '../notice';
import { HomeFacade } from './home.facade';

/**
 * Tela inicial: o concierge. Enquanto a IA não escolhe (Fase 4), as sugestões são os carros-chefes do
 * catálogo, sem o "Porque" (o motivo só existe quando o concierge escolhe).
 */
@Component({
  selector: 'app-concierge-page',
  imports: [IonContent, BolaConcierge, ConciergePresenca, Microfone],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [HomeFacade],
  host: { class: 'concierge-page' },
  template: `
    <ion-content>
      <div class="page concierge-page__body">
        <header class="concierge-page__intro">
          <p class="concierge-page__greeting">{{ home.greeting() }}</p>
          <h1 class="concierge-page__display">Onde comer hoje?</h1>
          <p class="concierge-page__subtitle">Perto de você, o melhor pra hoje</p>
        </header>
        @if (home.suggestion(); as item) {
          <app-bola-concierge class="concierge-page__ball" [dish]="item.dish" [place]="item.place" [phase]="home.phase()" (open)="openDish(item.dish.id)" />
          <div class="concierge-page__facts" [class.concierge-page__facts--inside]="home.phase() === 'facts'">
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
          <app-concierge-presenca class="concierge-page__ball concierge-page__ball--waiting cc-motion cc-motion--speech" ownScenario [behaviorState]="home.conciNow()" (ended)="home.motionEnded($event)" />
          <p class="page__empty concierge-page__waiting" role="status">{{ home.waiting() }}</p>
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
  protected readonly home = inject(HomeFacade);
  private readonly notice = inject(Notice);
  private readonly nav = inject(NavController);

  /** O Ionic chama a cada vez que a tela entra. */
  ionViewWillEnter(): void {
    this.home.enter();
  }

  /** Tocar na bola abre o detalhe do prato. */
  protected openDish(id: string): void {
    void this.nav.navigateForward(['/prato', id]);
  }

  protected voiceSoon(): void {
    void this.notice.show('Falar com o Conci chega na próxima fase.');
  }
}
