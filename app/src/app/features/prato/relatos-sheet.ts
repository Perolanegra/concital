import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { IonFooter } from '@ionic/angular/ion-footer';
import { IonSegment } from '@ionic/angular/ion-segment';
import { IonSegmentButton } from '@ionic/angular/ion-segment-button';
import { ToastController } from '@ionic/angular/toast-controller';
import type { Dish, ReportOrder } from '../../catalog/domain/dish';
import type { Report } from '../../catalog/domain/report';
import { CampoResposta } from '../../shared/ui/campo-resposta/campo-resposta';
import { Estrelas } from '../../shared/ui/estrelas/estrelas';
import { Relato } from '../../shared/ui/relato/relato';

const isOrder = (value: unknown): value is ReportOrder => value === 'stars' || value === 'recent';

/**
 * Conteúdo do painel de relatos (sheet), aberto pelo relato com mais estrelas. Título e ordenação ficam
 * parados; a lista rola por dentro; o campo de resposta fica no rodapé.
 */
@Component({
  selector: 'app-relatos-sheet',
  imports: [IonContent, IonFooter, IonSegment, IonSegmentButton, Estrelas, Relato, CampoResposta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'relatos-sheet' },
  template: `
    <header class="relatos-sheet__head">
      <h2 class="relatos-sheet__title">Relatos sobre {{ dish().name }}</h2>
      @if (dish().rating(); as rating) {
        <p class="relatos-sheet__rating">
          <app-estrelas [value]="rating.average" [showNumber]="true" />
          {{ rating.people === 1 ? '1 pessoa deu nota' : rating.people + ' pessoas deram nota' }}
        </p>
      }
      <ion-segment class="relatos-sheet__order" [value]="order()" (ionChange)="setOrder($event.detail.value)">
        <ion-segment-button class="relatos-sheet__order-option" value="stars">Mais estrelas</ion-segment-button>
        <ion-segment-button class="relatos-sheet__order-option" value="recent">Recentes</ion-segment-button>
      </ion-segment>
    </header>
    <ion-content class="relatos-sheet__list">
      <div class="relatos-sheet__posts">
        @for (report of reports(); track report.id) {
          <app-relato [report]="report" (star)="star.emit(report)" (reply)="replyingTo.set(report)" />
        }
      </div>
    </ion-content>
    <ion-footer class="relatos-sheet__foot">
      <app-campo-resposta [replyingTo]="replyingTo()?.author ?? null" (cancelReply)="replyingTo.set(null)" (send)="replyingTo() ? replySoon() : tell.emit($event)" />
    </ion-footer>
  `,
  styles: `
    // Bloco relatos-sheet (BEM): ocupa o painel inteiro, em coluna.
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .relatos-sheet {
      &__head {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
        padding: var(--space-4) var(--space-6) var(--space-3);
      }

      &__title {
        margin: 0;
        font: var(--text-title);
        letter-spacing: -0.01em;
      }

      &__rating {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        margin: 0;
        font: var(--text-caption);
        color: var(--ink-muted);
      }

      // Chave de ordenação: a opção ativa ganha o círculo translúcido de destaque, sem contorno.
      &__order {
        --background: var(--glass);
        padding: 4px;
        border-radius: var(--radius-pill);
      }

      &__order-option {
        --color: var(--ink-muted);
        --color-checked: var(--destaque);
        --indicator-color: var(--tint-destaque);
        --indicator-height: 40px; // a altura do botão: o indicador vira o fundo da opção ativa
        --border-radius: var(--radius-pill);
        --indicator-box-shadow: none;
        height: 40px;
        min-height: 40px;

        // O indicador do Ionic vira o preenchimento da opção ativa, em pílula.
        &::part(indicator-background) {
          border-radius: var(--radius-pill);
          background: var(--tint-destaque);
        }
        font: 600 13px/18px var(--font-sans);
        text-transform: none;
        letter-spacing: 0;
      }

      &__list {
        --background: transparent;
        --padding-start: var(--space-6);
        --padding-end: var(--space-6);
        --padding-top: var(--space-1);
        --padding-bottom: var(--space-4);
      }

      &__posts {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
      }

      &__foot {
        padding: var(--space-3) var(--space-6) calc(var(--space-4) + env(safe-area-inset-bottom));
        background: var(--surface-raised);
        box-shadow: none;
      }
    }
  `,
})
export class RelatosSheet {
  readonly dish = input.required<Dish>();
  /** Deu ou tirou a estrela de um relato. */
  readonly star = output<Report>();
  /** Escreveu no campo sem responder ninguém: é o começo de um relato novo. */
  readonly tell = output<string>();

  private readonly toasts = inject(ToastController);
  protected readonly order = signal<ReportOrder>('stars');
  protected readonly replyingTo = signal<Report | null>(null);
  protected readonly reports = computed(() => this.dish().reportsBy(this.order()));

  protected setOrder(value: unknown): void {
    if (isOrder(value)) this.order.set(value);
  }

  /** As respostas ainda não têm onde ficar na API: por enquanto, avisa. */
  protected async replySoon(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Responder chega em breve.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
