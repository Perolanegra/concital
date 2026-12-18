import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import type { BehaviorState } from '../../../concierge/domain/behavior';
import { ConciState, REASONING } from '../../../concierge/domain/conci-state';
import { SHAPE_RULES } from '../../../concierge/domain/shape';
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
  host: { class: 'cc-presenca', 'aria-hidden': 'true', '[class.cc-presenca--disagreeing]': 'disagreeing()', '[style.--intensity]': 'intensity()' },
  template: `
    <app-concierge-movimento [motion]="motion()" [reach]="reach()">
      <span class="cc-presenca__aura"></span>
      @for (shown of [shape()]; track shown) {
        <span class="cc-presenca__faisca"></span>
        <span class="cc-presenca__forma" animate.enter="cc-presenca__forma--entering" animate.leave="cc-presenca__forma--leaving">
          @if (hasSky()) {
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
  /** A tela não anoitece: a forma que precisa do escuro traz um pedaço de noite com ela. */
  readonly ownNight = input(false, { transform: booleanAttribute });
  /** Até onde ele se move, de 0 a 1. O normal cabe na folga que já existe em volta da bola. */
  readonly reach = input(0.09);

  protected readonly shapes = SHAPES;
  readonly shape = computed(() => this.behaviorState().behavior.shape);
  readonly motion = computed(() => this.behaviorState().behavior.motion);
  protected readonly intensity = computed(() => REASONING[this.behaviorState().state]);
  protected readonly disagreeing = computed(() => this.behaviorState().state === ConciState.Disagreeing);
  protected readonly hasSky = computed(() => this.ownNight() && SHAPE_RULES[this.shape()].darkOnly);
}
