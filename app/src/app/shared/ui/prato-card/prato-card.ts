import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { topReport, type Dish, type Place } from '../../../core/catalog/catalog.model';

/**
 * PratoCard (design system): o prato, o lugar, o relato com mais estrelas e o bom saber. Altura fixa,
 * o card inteiro é o toque (sem botões dentro). O motivo ("Porque …") só aparece quando o concierge escolheu.
 */
@Component({
  selector: 'app-prato-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cc-card',
    role: 'link',
    tabindex: '0',
    '[attr.aria-label]': 'label()',
    '(click)': 'open.emit()',
    '(keydown.enter)': 'open.emit()',
  },
  template: `
    @if (why(); as why) {
      <p class="cc-why"><b>Porque</b> {{ why }}</p>
      <div class="cc-rule"></div>
    }
    <div class="cc-head">
      <div class="cc-head-text">
        @if (dish().signature) {
          <span class="cc-badge">Carro-chefe</span>
        }
        <h3 class="cc-dish">{{ dish().name }}</h3>
        <p class="cc-place">{{ place().name }}</p>
        @if (meta(); as meta) {
          <p class="cc-meta">{{ meta }}</p>
        }
      </div>
      <div class="cc-thumb" aria-hidden="true">Foto do prato</div>
    </div>
    <div class="cc-foot">
      @if (report(); as report) {
        <p class="cc-quote">“{{ report.text }}”</p>
        <p class="cc-by">★ Relato com mais estrelas · {{ report.author }}</p>
      }
      @if (place().goodToKnow; as good) {
        <p class="cc-good">{{ good }}</p>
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

  protected readonly report = computed(() => topReport(this.dish()));
  /** Bairro e preço, o que houver. */
  protected readonly meta = computed(() => [this.place().neighborhood, this.dish().priceApprox].filter(Boolean).join(' · '));
  protected readonly label = computed(() => `${this.dish().name} no ${this.place().name}, ver detalhes`);
}
