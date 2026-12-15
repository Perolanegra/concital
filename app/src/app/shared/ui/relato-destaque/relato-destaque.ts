import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { Report } from '../../../catalog/domain/report';

/**
 * RelatoDestaque (design system): o relato com mais estrelas no detalhe do prato. O card inteiro é o toque e
 * abre o painel de relatos. Além da bola, o único componente com degradê.
 */
@Component({
  selector: 'app-relato-destaque',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cc-top',
    role: 'button',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    '(click)': 'open.emit()',
    '(keydown.enter)': 'open.emit()',
    '(keydown.space)': 'open.emit(); $event.preventDefault()',
  },
  template: `
    <div class="cc-top__head">
      <span class="cc-top__label">Relato com mais estrelas</span>
      <span class="cc-top__stars" [attr.aria-label]="starsLabel()">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-top__star" d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" /></svg>
        <span aria-hidden="true">{{ report().stars }}</span>
      </span>
    </div>
    <p class="cc-top__quote">“{{ report().text }}”</p>
    <div class="cc-top__author">
      <span class="cc-top__avatar" aria-hidden="true">{{ report().initial() }}</span>
      <span>{{ report().author }}</span>
    </div>
    <span class="cc-top__more">
      {{ total() > 1 ? 'Ver todos os ' + total() + ' relatos' : 'Ver o relato' }}
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-top__chevron" d="M9 6l6 6-6 6" /></svg>
    </span>
  `,
  styles: `
    // Bloco cc-top (BEM): as regras do bloco no :host, que leva a classe.
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: 18px;
      border-radius: var(--radius-xl);
      color: var(--ink);
      background:
        linear-gradient(135deg, color-mix(in srgb, var(--dende-fill) 20%, transparent) 0%, color-mix(in srgb, var(--dende-fill) 6%, transparent) 38%, transparent 100%),
        var(--surface-raised);
      box-shadow:
        var(--shadow-card),
        inset 0 0 0 1px color-mix(in srgb, var(--dende-fill) 18%, transparent);
      cursor: pointer;
      transition:
        transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
        box-shadow 200ms ease;
      -webkit-tap-highlight-color: transparent;
    }

    :host(:hover),
    :host(:focus-visible) {
      transform: translateY(-2px);
      box-shadow:
        var(--shadow-card-hover),
        inset 0 0 0 1px color-mix(in srgb, var(--dende-fill) 30%, transparent);
    }

    :host(:active) {
      transform: none;
    }

    .cc-top {
      &__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
      }

      &__label {
        font: var(--text-section);
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--destaque);
      }

      &__stars {
        display: flex;
        align-items: center;
        gap: 4px;
        font: 600 13px/18px var(--font-sans);
        color: var(--dende);
      }

      &__star {
        fill: var(--dende-fill);
        stroke: var(--dende);
        stroke-width: 1.5;
        stroke-linejoin: round;
      }

      &__quote {
        margin: 0;
        font: 600 20px/26px var(--font-sans);
      }

      &__author {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font: 600 13px/18px var(--font-sans);
      }

      &__avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: var(--radius-pill);
        background: var(--soft);
        color: var(--ink);
        font: 600 12px/16px var(--font-sans);
      }

      &__more {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: var(--space-3);
        border-top: 1px solid color-mix(in srgb, var(--dende-fill) 16%, transparent);
        font: 600 13px/18px var(--font-sans);
        color: var(--destaque);
      }

      &__chevron {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }
  `,
})
export class RelatoDestaque {
  readonly report = input.required<Report>();
  /** Quantos relatos o prato tem. */
  readonly total = input.required<number>();
  readonly open = output<void>();

  protected readonly starsLabel = computed(() => `${this.report().stars} estrelas`);
  protected readonly label = computed(() => `Relato com mais estrelas, de ${this.report().author}. Ver todos os relatos`);
}
