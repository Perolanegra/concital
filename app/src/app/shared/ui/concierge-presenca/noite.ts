import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * A noite que cai sobre a tela num cenário escuro, e amanhece no claro. Fica atrás do conteúdo e escurece o quanto o
 * cenário em volta (`data-scenario`) pede.
 */
@Component({
  selector: 'app-noite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-noite', 'aria-hidden': 'true' },
  template: '',
  styles: `
    // Bloco cc-noite (BEM). Só a opacidade muda.
    :host {
      position: absolute;
      inset: 0;
      background: var(--noite);
      opacity: var(--scenario-veil);
      pointer-events: none;
      transition: opacity 720ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
  `,
})
export class Noite {}
