import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { Dish } from '../../../catalog/domain/dish';
import type { Place } from '../../../catalog/domain/place';

/** O que a bola mostra: a frase, ou os dados do prato (e aí ela cresce). */
export type BallPhase = 'phrase' | 'facts';

/** Acima disto, o nome do prato não cabe na bola em `bola-prato` e cai para `display`. */
const LONG_NAME = 16;

/**
 * BolaConcierge (design system), no tamanho da tela inicial: a presença do concierge. A bola inteira é o toque que
 * abre o prato. O fundo é provisório e mora só em cc-bola__fundo.
 */
@Component({
  selector: 'app-bola-concierge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cc-bola',
    role: 'link',
    tabindex: '0',
    '[class.cc-bola--grown]': "phase() === 'facts'",
    '[attr.aria-label]': 'label()',
    '(click)': 'open.emit()',
    '(keydown.enter)': 'open.emit()',
  },
  template: `
    <span class="cc-bola__fundo">
      <span class="cc-bola__tom cc-bola__tom--cobre"></span>
      <span class="cc-bola__tom cc-bola__tom--acafrao"></span>
      <span class="cc-bola__giro"></span>
      <span class="cc-bola__brilho"></span>
      <span class="cc-bola__luz"></span>
    </span>
    @if (phase() === 'phrase') {
      <span class="cc-bola__fala" animate.enter="cc-bola__fala--entering" animate.leave="cc-bola__fala--leaving">
        <span class="cc-bola__abre">Hoje é dia de</span>
        <span class="cc-bola__prato" [class.cc-bola__prato--long]="longName()">{{ dish().name }}</span>
        <span class="cc-bola__lugar" [class.cc-bola__lugar--compact]="longName()">no {{ place().name }}</span>
      </span>
    } @else {
      <span class="cc-bola__dados" animate.leave="cc-bola__dados--leaving">
        @if (dish().signature) {
          <span class="cc-bola__dado cc-bola__selo" animate.enter="cc-bola__dado--entering">Carro-chefe</span>
        }
        <span class="cc-bola__dado cc-bola__nome" animate.enter="cc-bola__dado--entering">{{ dish().name }}</span>
        <span class="cc-bola__dado cc-bola__onde" animate.enter="cc-bola__dado--entering">{{ where() }}</span>
        @if (dish().topReport(); as report) {
          <span class="cc-bola__dado cc-bola__relato" animate.enter="cc-bola__dado--entering">
            <svg class="cc-bola__estrela" viewBox="0 0 24 24"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" /></svg>
            <span class="cc-bola__citacao">“{{ report.text }}”</span>
          </span>
        }
        @if (place().goodToKnow; as good) {
          <span class="cc-bola__dado cc-bola__aviso" animate.enter="cc-bola__dado--entering">{{ good }}</span>
        }
        <span class="cc-bola__dado cc-bola__ver" animate.enter="cc-bola__dado--entering">Ver o prato</span>
      </span>
    }
  `,
  styleUrl: './bola-concierge.scss',
})
export class BolaConcierge {
  readonly dish = input.required<Dish>();
  readonly place = input.required<Place>();
  readonly phase = input<BallPhase>('phrase');
  readonly open = output<void>();

  protected readonly longName = computed(() => this.dish().name.length > LONG_NAME);
  protected readonly where = computed(() => [this.place().name, this.place().neighborhood].filter(Boolean).join(' · '));
  protected readonly label = computed(() => `Hoje é dia de ${this.dish().name} no ${this.place().name}. Abrir o prato`);
}
