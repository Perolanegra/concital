import { ChangeDetectionStrategy, Component, output } from '@angular/core';

/** Microfone (design system): o jeito principal de falar com o concierge; pulsa para chamar o toque. */
@Component({
  selector: 'app-microfone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-mic' },
  template: `
    <button type="button" class="cc-mic__button" aria-label="Falar com o concierge" (click)="speak.emit()">
      <svg class="cc-mic__icon" width="31" height="31" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
    </button>
    <p class="cc-mic__hint">Me pergunte qualquer coisa</p>
  `,
  styles: `
    // Bloco cc-mic (BEM): as regras do bloco no :host, que leva a classe.
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    .cc-mic {
      // Cheio em destaque, sem contorno nem relevo: separa-se da tela pela sombra da própria cor.
      &__button {
        position: relative;
        isolation: isolate;
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--size-acao);
        height: var(--size-acao);
        padding: 0;
        border: none;
        border-radius: var(--radius-pill);
        background: var(--destaque);
        box-shadow: var(--shadow-acao);
        color: var(--on-destaque);
        cursor: pointer;
        transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1);

        // No toque, o círculo cresce um pouco.
        &:hover,
        &:active {
          transform: scale(1.04);
        }

        // Duas ondas preenchidas que saem dele e somem (2,8 s, uma a cada 1,4 s), sem linha.
        &::before,
        &::after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -1;
          border-radius: var(--radius-pill);
          background: var(--pulse-destaque);
          animation: cc-mic-pulse 2.8s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
          pointer-events: none;
        }

        &::after {
          animation-delay: 1.4s;
        }
      }

      &__icon {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      // Acima das ondas, que passam por trás do texto.
      &__hint {
        position: relative;
        margin: 0;
        font: var(--text-hint);
        color: var(--ink-muted);
      }
    }

    @keyframes cc-mic-pulse {
      from {
        transform: scale(1);
        opacity: 1;
      }
      to {
        transform: scale(1.5);
        opacity: 0;
      }
    }
  `,
})
export class Microfone {
  readonly speak = output<void>();
}
