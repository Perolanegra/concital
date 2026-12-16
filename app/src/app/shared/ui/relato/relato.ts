import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { Report } from '../../../catalog/domain/report';
import { Estrelas } from '../estrelas/estrelas';

const DATE = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * Relato (design system): um post do painel de relatos, como card solto. Avatar, autor, bairro e data (quando houver),
 * a nota que a pessoa deu, o texto, a estrela dos outros com contador e o responder.
 */
@Component({
  selector: 'app-relato',
  imports: [Estrelas],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-post', role: 'article', '[attr.aria-label]': 'label()' },
  template: `
    <span class="cc-post__avatar" aria-hidden="true">{{ report().initial() }}</span>
    <div class="cc-post__body">
      <p class="cc-post__who">
        {{ report().author }}
        @if (report().neighborhood; as hood) {
          <span class="cc-post__meta">{{ hood }}</span>
        }
        @if (date(); as date) {
          <time class="cc-post__meta" [attr.datetime]="report().createdAt?.toISOString()">{{ date }}</time>
        }
      </p>
      @if (report().rating; as rating) {
        <app-estrelas [value]="rating" />
      }
      <p class="cc-post__text">{{ report().text }}</p>
      <div class="cc-post__actions">
        <button type="button" class="cc-post__star" [attr.aria-label]="'Dar estrela. ' + report().stars + ' até agora'" [attr.aria-pressed]="report().starred" (click)="star.emit()">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-post__star-icon" d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" /></svg>
          <span aria-hidden="true">{{ report().stars }}</span>
        </button>
        @if (canReply()) {
          <button type="button" class="cc-post__reply" [attr.aria-label]="'Responder a ' + report().author" (click)="reply.emit()">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-post__reply-icon" d="M10 8L4 13l6 5M4 13h10a6 6 0 0 1 6 6" /></svg>
          </button>
        }
      </div>
    </div>
  `,
  styles: `
    // Bloco cc-post (BEM): card solto, sem contorno nem linha separadora.
    :host {
      display: flex;
      gap: var(--space-3);
      padding: 14px 14px 8px;
      border-radius: var(--radius-xl);
      background: var(--glass);
      box-shadow: var(--shadow-card);
      color: var(--ink);
      transition:
        transform 180ms ease,
        box-shadow 180ms ease;
    }

    :host(:hover) {
      transform: translateY(-1px);
      box-shadow: var(--shadow-card-hover);
    }

    .cc-post {
      &__avatar {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: var(--radius-pill);
        background: var(--soft);
        color: var(--ink);
        font: 600 13px/18px var(--font-sans);
      }

      &__body {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
      }

      &__who {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 var(--space-2);
        margin: 0;
        font: 600 13px/18px var(--font-sans);
      }

      &__meta {
        font: 400 12px/16px var(--font-sans);
        color: var(--ink-muted);
      }

      &__text {
        margin: 0;
        font: var(--text-body);
      }

      &__actions {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        margin-left: -10px;
      }

      &__star,
      &__reply {
        display: flex;
        align-items: center;
        gap: 4px;
        height: 36px;
        padding: 0 10px;
        border: 0;
        border-radius: var(--radius-pill);
        background: transparent;
        font: 600 13px/18px var(--font-sans);
        cursor: pointer;
        transition: background-color 160ms ease;
      }

      &__star {
        color: var(--dende);
      }

      &__reply {
        color: var(--ink-muted);
      }

      &__star:hover,
      &__reply:hover {
        background: var(--soft);
      }

      &__star-icon {
        fill: none;
        stroke: var(--dende);
        stroke-width: 1.5;
        stroke-linejoin: round;
      }

      &__star[aria-pressed='true'] &__star-icon {
        fill: var(--dende-fill);
      }

      &__reply-icon {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }
  `,
})
export class Relato {
  readonly report = input.required<Report>();
  /** Só o painel de relatos tem onde responder. */
  readonly canReply = input(true);
  readonly star = output<void>();
  readonly reply = output<void>();

  protected readonly date = computed(() => {
    const at = this.report().createdAt;
    return at ? DATE.format(at) : null;
  });
  protected readonly label = computed(() => `Relato de ${this.report().author}`);
}
