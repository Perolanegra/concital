import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TextoDigitado } from '../texto-digitado/texto-digitado';

/** Do botão pequeno, escrevendo, até o texto começar: a soma das etapas no CSS. */
const WRITING_MS = 1640;

/**
 * Convite: o botão que abre uma conversa com o Conci. Nasce pequeno, com três pontos de quem está escrevendo, cresce até
 * o tamanho dele, e só então o texto é digitado. Depois respira, com uma onda suave como a do microfone.
 */
@Component({
  selector: 'button[app-convite]',
  imports: [TextoDigitado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-convite', '[style.--espera.ms]': 'espera()' },
  template: `
    <span class="cc-convite__body" aria-hidden="true"></span>
    <span class="cc-convite__dots" aria-hidden="true">
      <span class="cc-convite__dot"></span>
      <span class="cc-convite__dot"></span>
      <span class="cc-convite__dot"></span>
    </span>
    <app-texto-digitado [texto]="texto()" [espera]="espera() + writing" />
  `,
  styles: `
    // Bloco cc-convite (BEM). Sem movimento, o que sobra é o botão pronto: as etapas só existem nas animações.
    $ease: cubic-bezier(0.2, 0.8, 0.2, 1);

    :host {
      --grow: calc(var(--espera) + 1220ms);
      --ready: calc(var(--grow) + 420ms);
      position: relative;
      isolation: isolate;
      min-height: 52px;
      padding: var(--space-3) var(--space-8);
      border: 0;
      border-radius: var(--radius-lg);
      background: none;
      color: var(--on-destaque);
      font: 700 16px/22px var(--font-sans);
      white-space: nowrap;
      cursor: pointer;
      animation: cc-convite-arrive 320ms $ease var(--espera) backwards;
      -webkit-tap-highlight-color: transparent;
    }

    // A sombra quente, e a onda que sai dele e some.
    :host::before,
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -2;
      border-radius: inherit;
      pointer-events: none;
    }

    :host::before {
      box-shadow: var(--shadow-acao);
      animation: cc-convite-appear 320ms ease-out var(--ready) backwards;
    }

    :host::after {
      box-shadow:
        0 0 0 7px var(--pulse-destaque),
        0 0 26px 8px var(--pulse-destaque);
      opacity: 0;
      animation: cc-convite-breathe 2.8s ease-in-out calc(var(--ready) + 320ms) infinite;
    }

    .cc-convite__body {
      position: absolute;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      border-radius: inherit;
      background: var(--destaque);
      animation: cc-convite-grow 420ms $ease var(--grow) backwards;
    }

    // O reflexo, uma vez, com o texto já escrito.
    .cc-convite__body::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--on-destaque) 45%, transparent) 50%, transparent 70%);
      transform: translateX(-100%);
      animation: cc-convite-glint 640ms $ease calc(var(--ready) + 560ms);
    }

    .cc-convite__dots {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      opacity: 0;
      animation: cc-convite-dots 1280ms linear var(--espera);
    }

    .cc-convite__dot {
      width: 6px;
      height: 6px;
      border-radius: var(--radius-pill);
      background: currentColor;
      animation: cc-convite-write 640ms ease-in-out infinite;
    }

    .cc-convite__dot:nth-child(2) {
      animation-delay: 120ms;
    }

    .cc-convite__dot:nth-child(3) {
      animation-delay: 240ms;
    }

    @keyframes cc-convite-arrive {
      from {
        transform: scale(0.3);
        opacity: 0;
      }
    }

    @keyframes cc-convite-grow {
      from {
        clip-path: inset(0 calc(50% - 30px) round 12px);
      }
      to {
        clip-path: inset(0 round 12px);
      }
    }

    @keyframes cc-convite-dots {
      0%,
      90% {
        opacity: 1;
      }
    }

    @keyframes cc-convite-write {
      0%,
      60%,
      100% {
        transform: none;
        opacity: 0.6;
      }
      30% {
        transform: translateY(-5px);
        opacity: 1;
      }
    }

    @keyframes cc-convite-appear {
      from {
        opacity: 0;
      }
    }

    @keyframes cc-convite-breathe {
      0%,
      100% {
        transform: scale(0.97, 0.9);
        opacity: 0;
      }
      50% {
        transform: none;
        opacity: 0.8;
      }
    }

    @keyframes cc-convite-glint {
      to {
        transform: translateX(100%);
      }
    }
  `,
})
export class Convite {
  readonly texto = input.required<string>();
  /** Quanto esperar antes de ele aparecer, em ms. */
  readonly espera = input(0);
  protected readonly writing = WRITING_MS;
}
