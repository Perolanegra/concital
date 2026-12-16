import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/**
 * Botão de texto do design system: pílula translúcida de destaque, da largura do bloco. Cheios em destaque são só o
 * microfone e o losango. Com `square`, os cantos acompanham os campos: é o botão das operações (ConciergeFala).
 */
@Component({
  selector: 'button[app-botao], a[app-botao]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-botao', '[class.cc-botao--square]': 'square()' },
  template: `<ng-content />`,
  styles: `
    // Bloco cc-botao (BEM): as regras do bloco no :host, que leva a classe.
    :host {
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: 100%;
      min-height: var(--size-toque);
      padding: var(--space-3) var(--space-6);
      border: 0;
      border-radius: var(--radius-pill);
      background: var(--tint-destaque);
      color: var(--destaque);
      font: 700 15px/22px var(--font-sans);
      text-align: center;
      text-decoration: none;
      cursor: pointer;
      transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
      -webkit-tap-highlight-color: transparent;
    }

    :host(.cc-botao--square) {
      border-radius: var(--radius-md);
    }

    :host(:active) {
      transform: scale(0.98);
    }

    :host(:disabled) {
      opacity: 0.5;
      cursor: default;
    }
  `,
})
export class Botao {
  readonly square = input(false, { transform: booleanAttribute });
}
