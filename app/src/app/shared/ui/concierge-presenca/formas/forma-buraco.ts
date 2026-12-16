import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * O buraco negro: tudo converge para uma escolha. É o auge do raciocínio, e também quando o concierge discorda. Adaptado
 * do loader de necatimertmetin (https://uiverse.io/necatimertmetin/tidy-falcon-23), com as luzes mais lentas: no
 * original elas cruzavam o disco em meio segundo, rápido demais para quem é sensível a luz piscando.
 */
@Component({
  selector: 'app-forma-buraco',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-forma-buraco' },
  template: `
    <span class="cc-forma-buraco__brilho"></span>
    <span class="cc-forma-buraco__vazio"></span>
    <span class="cc-forma-buraco__plano">
      @for (delay of delays; track delay) {
        <span class="cc-forma-buraco__braco" [style.animation-delay.ms]="delay">
          <span class="cc-forma-buraco__luz"></span>
        </span>
      }
    </span>
  `,
  styleUrl: './forma-buraco.scss',
})
export class FormaBuraco {
  /** As seis luzes, uma atrás da outra ao longo de uma volta de 2,4 s. */
  protected readonly delays = [0, -400, -800, -1200, -1600, -2000];
}
