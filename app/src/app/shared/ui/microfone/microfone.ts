import { ChangeDetectionStrategy, Component, output } from '@angular/core';

/** Microfone (design system): o jeito principal de falar com o concierge; pulsa para chamar o toque. */
@Component({
  selector: 'app-microfone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="cc-mic" aria-label="Falar com o concierge" (click)="speak.emit()">
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
    </button>
    <p class="cc-mic-hint">Toque e fale o que você quer</p>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
    }
    .cc-mic {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      padding: 0;
      border: 1.5px solid var(--mar);
      border-radius: var(--radius-pill);
      background: var(--surface-raised);
      color: var(--mar);
      cursor: pointer;
    }
    .cc-mic::before,
    .cc-mic::after {
      content: '';
      position: absolute;
      inset: -1.5px;
      border: 1.5px solid var(--mar);
      border-radius: var(--radius-pill);
      animation: cc-pulse 2.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
      pointer-events: none;
    }
    .cc-mic::after {
      animation-delay: 1.2s;
    }
    svg {
      fill: none;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .cc-mic-hint {
      margin: 0;
      font: var(--text-caption);
      color: var(--ink-muted);
    }
    @keyframes cc-pulse {
      0% {
        transform: scale(1);
        opacity: 0.55;
      }
      100% {
        transform: scale(1.7);
        opacity: 0;
      }
    }
  `,
})
export class Microfone {
  readonly speak = output<void>();
}
