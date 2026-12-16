import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TextoDigitado, typingMs } from '../texto-digitado/texto-digitado';

/** Quanto os três pontos escrevem antes de o texto começar: o mesmo tempo da animação deles. */
const WRITING_MS = 1280;

/**
 * Convite: o botão que abre uma conversa com o Conci. Começa só com três pontos de quem está escrevendo, sem
 * forma de botão; o texto é digitado no lugar deles, e só então a borda se desenha, do meio para as pontas. Sem fundo, ele
 * depois respira, com uma onda suave como a do microfone.
 */
@Component({
  selector: 'button[app-convite]',
  imports: [TextoDigitado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-convite', '[style.--espera.ms]': 'espera()', '[style.--written.ms]': 'written()' },
  template: `
    <span class="cc-convite__frame" aria-hidden="true"></span>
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
      --ready: calc(var(--written) + 420ms); // a borda já fechada
      position: relative;
      isolation: isolate;
      min-height: 52px;
      padding: var(--space-3) var(--space-8);
      border: 0;
      border-radius: var(--radius-4xl);
      background: none;
      color: var(--destaque);
      font: 700 16px/22px var(--font-sans);
      white-space: nowrap;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    // A onda que sai dele e some. Só por fora: dentro, o fundo da tela aparece.
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      z-index: -1;
      border-radius: inherit;
      box-shadow:
        0 0 0 6px var(--pulse-destaque),
        0 0 24px 8px var(--pulse-destaque);
      opacity: 0;
      pointer-events: none;
      animation: cc-convite-breathe 2.8s ease-in-out calc(var(--ready) + 320ms) infinite;
    }

    .cc-convite__frame {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border: 1.5px solid currentColor;
      border-radius: inherit;
      pointer-events: none;
      animation: cc-convite-draw 420ms $ease var(--written) backwards;
    }

    // O reflexo, uma vez, quando a borda fecha.
    .cc-convite__frame::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(100deg, transparent 30%, var(--pulse-destaque) 50%, transparent 70%);
      transform: translateX(-100%);
      animation: cc-convite-glint 640ms $ease calc(var(--ready) - 120ms);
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
      width: 7px;
      height: 7px;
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

    @keyframes cc-convite-draw {
      from {
        clip-path: inset(0 50%);
      }
      to {
        clip-path: inset(0);
      }
    }

    @keyframes cc-convite-dots {
      0% {
        opacity: 0;
      }
      12%,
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
  /** Quando o texto termina de ser digitado. */
  protected readonly written = computed(() => this.espera() + WRITING_MS + typingMs(this.texto()));
}
