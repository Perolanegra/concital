import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { Dish } from '../../../catalog/domain/dish';
import type { Place } from '../../../catalog/domain/place';

/**
 * PratoCard (design system): o prato, o lugar, o relato com mais estrelas e o bom saber. Altura fixa,
 * o card inteiro é o toque (sem botões dentro). O motivo ("Porque …") só aparece quando o concierge escolheu.
 */
@Component({
  selector: 'app-prato-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cc-prato-card',
    role: 'link',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    '(click)': 'open.emit()',
    '(keydown.enter)': 'open.emit()',
  },
  template: `
    @if (why(); as why) {
      <p class="cc-prato-card__why"><b class="cc-prato-card__lead">Porque</b> {{ why }}</p>
      <div class="cc-prato-card__rule"></div>
    }
    <div class="cc-prato-card__head">
      <div class="cc-prato-card__identity">
        @if (dish().signature) {
          <span class="cc-prato-card__badge">Carro-chefe</span>
        }
        <h3 class="cc-prato-card__dish">{{ dish().name }}</h3>
        <p class="cc-prato-card__place">{{ place().name }}</p>
        @if (meta(); as meta) {
          <p class="cc-prato-card__meta">{{ meta }}</p>
        }
      </div>
      <div class="cc-prato-card__thumb" aria-hidden="true">Foto do prato</div>
    </div>
    <div class="cc-prato-card__foot">
      @if (report(); as report) {
        <p class="cc-prato-card__quote">“{{ report.text }}”</p>
        <p class="cc-prato-card__by">★ Relato com mais estrelas · {{ report.author }}</p>
      }
      @if (place().goodToKnow; as good) {
        <p class="cc-prato-card__good">{{ good }}</p>
      }
    </div>
  `,
  styleUrl: './prato-card.scss',
})
export class PratoCard {
  readonly dish = input.required<Dish>();
  readonly place = input.required<Place>();
  /** O motivo da escolha, sem o "Porque" (ex.: "cabe no orçamento"). */
  readonly why = input<string | null>(null);
  readonly open = output<void>();

  protected readonly report = computed(() => this.dish().topReport());
  /** Bairro e preço, o que houver. */
  protected readonly meta = computed(() => [this.place().neighborhood, this.dish().priceApprox].filter(Boolean).join(' · '));
  protected readonly label = computed(() => `${this.dish().name} no ${this.place().name}, ver detalhes`);
}
