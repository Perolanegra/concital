import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const DECIMAL = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const STAR = 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z';

/** Estrelas (design system): uma nota de 1 a 5 em cinco estrelas, com meia quando couber. O número é opcional. */
@Component({
  selector: 'app-estrelas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-estrelas', role: 'img', '[attr.aria-label]': 'label()' },
  template: `
    @if (showNumber()) {
      <span class="cc-estrelas__number">{{ number() }}</span>
    }
    <svg class="cc-estrelas__row" width="80" height="16" viewBox="0 0 120 24">
      @for (x of offsets; track x) {
        <path class="cc-estrelas__star" [attr.d]="star" [attr.transform]="'translate(' + x + ')'" />
      }
      <svg [attr.width]="filled()" height="24">
        @for (x of offsets; track x) {
          <path class="cc-estrelas__star cc-estrelas__star--full" [attr.d]="star" [attr.transform]="'translate(' + x + ')'" />
        }
      </svg>
    </svg>
  `,
  styles: `
    // Bloco cc-estrelas (BEM).
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      color: var(--dende);
    }

    .cc-estrelas {
      &__number {
        font: 600 13px/18px var(--font-sans);
      }

      &__star {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.5;
        stroke-linejoin: round;
      }

      &__star--full {
        fill: var(--dende-fill);
      }
    }
  `,
})
export class Estrelas {
  /** De 0 a 5. */
  readonly value = input.required<number>();
  readonly showNumber = input(false);

  protected readonly star = STAR;
  protected readonly offsets = [0, 24, 48, 72, 96];
  protected readonly number = computed(() => DECIMAL.format(this.value()));
  /** Até onde as estrelas ficam cheias, de meia em meia. */
  protected readonly filled = computed(() => Math.round(this.value() * 2) * 12);
  protected readonly label = computed(() => `Nota ${this.number()} de 5`);
}
