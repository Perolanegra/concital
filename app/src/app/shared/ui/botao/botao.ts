import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/**
 * Botão de texto do design system: pílula translúcida de destaque, da largura do bloco. Com `solid`, é a ação das
 * conversas com o Conci: cheio em destaque, da largura do texto.
 */
@Component({
  selector: 'button[app-botao], a[app-botao]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-botao', '[class.cc-botao--solid]': 'solid()' },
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

    :host(.cc-botao--solid) {
      --glint: color-mix(in srgb, var(--on-destaque) 45%, transparent);
      align-self: center;
      width: auto;
      min-width: 132px;
      padding-inline: var(--space-8);
      border-radius: var(--radius-lg);
      background: var(--destaque);
      box-shadow: var(--shadow-acao);
      color: var(--on-destaque);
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
  readonly solid = input(false, { transform: booleanAttribute });
}
