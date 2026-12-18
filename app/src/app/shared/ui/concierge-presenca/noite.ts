import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SCENARIOS, type Scenario } from '../../../concierge/domain/scenario';

/**
 * A noite que cai sobre a tela num cenário escuro, e amanhece no claro. Fica atrás do conteúdo; com ela (`isDark`), a
 * tela passa os textos para `on-ink` e `on-ink-muted`.
 */
@Component({
  selector: 'app-noite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-noite', 'aria-hidden': 'true', '[style.opacity]': 'night()' },
  template: '',
  styles: `
    // Bloco cc-noite (BEM). Só a opacidade muda.
    :host {
      position: absolute;
      inset: 0;
      background: var(--noite);
      pointer-events: none;
      transition: opacity 720ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
  `,
})
export class Noite {
  readonly scenario = input.required<Scenario>();
  protected readonly night = computed(() => SCENARIOS[this.scenario()].veil);
}
