import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output } from '@angular/core';
import type { BehaviorState } from '../../../concierge/domain/behavior';
import { ConciState, REASONING } from '../../../concierge/domain/conci-state';
import { ConciergeMovimento } from '../concierge-movimento/concierge-movimento';
import { SHAPES } from './shapes';

/**
 * ConciergePresenca (design system): o corpo do concierge, desenhado como o comportamento pede: a forma, pela tabela
 * `SHAPES`, e o movimento. A cada troca de forma, ela se recolhe até uma faísca do sol e a próxima nasce dela. É só o
 * desenho: quem diz em palavras o que acontece é a tela. O tamanho vem de fora, em `--bola`.
 */
@Component({
  selector: 'app-concierge-presenca',
  imports: [ConciergeMovimento, NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-presenca', 'aria-hidden': 'true', '[class.cc-presenca--disagreeing]': 'disagreeing()', '[style.--intensity]': 'intensity()', '[attr.data-scenario]': 'ownScenario() ? scenario() : null' },
  template: `
    <app-concierge-movimento [motion]="motion()" [take]="take()" [reach]="reach()" (ended)="ended.emit(behaviorState())">
      <span class="cc-presenca__aura"></span>
      @for (shown of [shape()]; track shown) {
        <span class="cc-presenca__faisca"></span>
        <span class="cc-presenca__forma" animate.enter="cc-presenca__forma--entering" animate.leave="cc-presenca__forma--leaving">
          @if (ownScenario()) {
            <span class="cc-presenca__ceu"></span>
          }
          <ng-container *ngComponentOutlet="shapes[shown].component; inputs: shapes[shown].inputs" />
        </span>
      }
    </app-concierge-movimento>
  `,
  styleUrl: './concierge-presenca.scss',
})
export class ConciergePresenca {
  readonly behaviorState = input.required<BehaviorState>();
  /** A tela não anoitece: o cenário vale só em volta dele, e no escuro ele traz um pedaço de noite. */
  readonly ownScenario = input(false, { transform: booleanAttribute });
  /** Até onde ele se move, de 0 a 1. O normal cabe na folga que já existe em volta da bola. */
  readonly reach = input(0.09);
  /** O movimento terminou: quem mostra o motor avisa a ele (`motionEnded`), para soltar a trava. */
  readonly ended = output<BehaviorState>();

  protected readonly shapes = SHAPES;
  readonly shape = computed(() => this.behaviorState().behavior.shape);
  readonly motion = computed(() => this.behaviorState().behavior.motion);
  /** Cada pedido travado recomeça o movimento, para o fim dele soltar a trava. */
  protected readonly take = computed(() => (this.behaviorState().lock ? this.behaviorState() : null));
  protected readonly intensity = computed(() => REASONING[this.behaviorState().state]);
  protected readonly disagreeing = computed(() => this.behaviorState().state === ConciState.Disagreeing);
  readonly scenario = computed(() => this.behaviorState().behavior.scenario);
}
