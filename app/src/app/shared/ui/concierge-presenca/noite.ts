import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { STATES } from './state-look';

/**
 * A noite que cai sobre a tela enquanto o concierge raciocina, e amanhece com a resposta. Fica atrás do conteúdo; com ela
 * (`isNight`), a tela passa os textos para `on-ink` e `on-ink-muted`.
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
  readonly state = input.required<ConciergeState>();
  protected readonly night = computed(() => STATES[this.state()].night);
}
