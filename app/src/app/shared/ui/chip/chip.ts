import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Tom do chip: bom saber (aviso), informação (apagado) ou combinação (texto cheio). */
export type ChipTone = 'aviso' | 'info' | 'pair';

/**
 * Chip (design system): pílula curta de informação no detalhe do prato. Todas com a mesma altura, preenchidas e
 * sem contorno. O bom saber leva o ícone de alerta.
 */
@Component({
  selector: 'app-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-chip', '[class.cc-chip--aviso]': "tone() === 'aviso'", '[class.cc-chip--info]': "tone() === 'info'" },
  template: `
    @if (tone() === 'aviso') {
      <svg class="cc-chip__icon" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16.5v.01" />
      </svg>
    }
    <ng-content />
  `,
  styles: `
    // Bloco cc-chip (BEM): as regras do bloco no :host, que leva a classe.
    :host {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      box-sizing: border-box;
      height: 30px;
      padding: 0 12px;
      border-radius: var(--radius-pill);
      background: var(--glass);
      color: var(--ink);
      font: 600 13px/18px var(--font-sans);
      white-space: nowrap;
    }

    :host(.cc-chip--info) {
      color: var(--ink-muted);
    }

    :host(.cc-chip--aviso) {
      background: var(--tint-destaque);
      color: var(--aviso);
    }

    .cc-chip__icon {
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class Chip {
  readonly tone = input<ChipTone>('pair');
}
