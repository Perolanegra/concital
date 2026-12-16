import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, viewChild } from '@angular/core';
import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { ConciergePresenca } from '../concierge-presenca/concierge-presenca';

/**
 * ConciergeFala: a bola do concierge conduz uma operação. A fala é o título da tela; quando muda, a bola fica e só o
 * texto troca. O que ela apresenta vem embaixo, com cc-motion--rise, dentro de um cc-stage (theme/motion.scss). Um ícone pode vir acima da
 * fala, como conteúdo. O corpo acompanha o `state`; só o sol e o anel de fogo têm lugar para o texto. Nas outras formas a
 * fala fica só para o leitor de tela, e quem usa diz na tela o que está acontecendo.
 */
@Component({
  selector: 'app-concierge-fala',
  imports: [ConciergePresenca],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-fala cc-motion cc-motion--ball', '[class.cc-fala--on-light]': "form() === 'fire'", '[class.cc-fala--silent]': 'silent()' },
  template: `
    <app-concierge-presenca class="cc-fala__body" ownNight [state]="state()" />
    <div class="cc-fala__words">
      <ng-content />
      @for (line of [fala()]; track line) {
        <h1 class="cc-fala__text cc-motion cc-motion--speech" tabindex="-1">{{ line }}</h1>
      }
    </div>
  `,
  styles: `
    // Bloco cc-fala (BEM). Do tamanho da bola da tela inicial; dentro de um cc-stage, quem manda é ele.
    :host {
      --bola: var(--stage-ball, var(--size-bola-hero));
      position: relative;
      isolation: isolate;
      display: flex;
      flex: none;
      align-items: center;
      justify-content: center;
      align-self: center;
      box-sizing: border-box;
      width: var(--bola);
      height: var(--bola);
      padding-inline: calc(var(--bola) * 0.1);
      border-radius: var(--radius-pill);
    }

    .cc-fala__body {
      position: absolute;
      inset: 0;
      z-index: -1;
      transition: transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    // A cor espera a forma nova nascer. Fica aqui, e não na fala, porque a fala nova já nasceria com a cor seguinte.
    .cc-fala__words {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      color: var(--on-bola);
      text-align: center;
      text-shadow: var(--shadow-bola-texto);
      transition:
        color 0s 320ms,
        text-shadow 0s 320ms;
    }

    // O miolo do anel de fogo é claro, e o anel cresce para a fala caber nele.
    :host(.cc-fala--on-light) {
      .cc-fala__body {
        transform: scale(1.28);
      }

      .cc-fala__words {
        color: var(--ink);
        text-shadow: none;
      }
    }

    :host(.cc-fala--silent) .cc-fala__text {
      opacity: 0;
    }

    .cc-fala__text {
      margin: 0;
      outline: none; // recebe o foco só para ser anunciado
      font: var(--text-title);
      text-wrap: balance;
      white-space: pre-line;
      animation-delay: var(--speech-delay, 0ms);
    }
  `,
})
export class ConciergeFala {
  readonly fala = input.required<string>();
  readonly state = input<ConciergeState>('resting');
  private readonly body = viewChild.required(ConciergePresenca);
  protected readonly form = computed(() => this.body().form());
  protected readonly silent = computed(() => this.form() !== 'sun' && this.form() !== 'fire');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Leva o foco à fala, para o leitor de tela anunciar a pergunta nova. */
  focus(): void {
    this.host.nativeElement.querySelector('h1')?.focus({ preventScroll: true });
  }
}
