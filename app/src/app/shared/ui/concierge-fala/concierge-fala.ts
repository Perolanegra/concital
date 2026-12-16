import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { BolaFundo } from '../bola-fundo/bola-fundo';

/**
 * ConciergeFala: a bola do concierge conduz uma operação. A fala é o título da tela; quando muda, a bola fica e só o
 * texto troca. O que ela apresenta vem embaixo, com cc-motion--rise, dentro de um cc-stage (theme/motion.scss). Um ícone pode vir acima da
 * fala, como conteúdo.
 */
@Component({
  selector: 'app-concierge-fala',
  imports: [BolaFundo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-fala cc-motion cc-motion--ball' },
  template: `
    <app-bola-fundo />
    <ng-content />
    @for (line of [fala()]; track line) {
      <h1 class="cc-fala__text cc-motion cc-motion--speech" tabindex="-1">{{ line }}</h1>
    }
  `,
  styles: `
    // Bloco cc-fala (BEM). Do tamanho da bola da tela inicial; dentro de um cc-stage, quem manda é ele.
    :host {
      --bola: var(--stage-ball, var(--size-bola-hero));
      position: relative;
      isolation: isolate;
      display: flex;
      flex: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--space-1);
      align-self: center;
      box-sizing: border-box;
      width: var(--bola);
      height: var(--bola);
      padding-inline: calc(var(--bola) * 0.1);
      border-radius: var(--radius-pill);
      box-shadow: var(--shadow-bola);
      color: var(--on-bola);
      text-align: center;
      text-shadow: var(--shadow-bola-texto);
    }

    .cc-fala__text {
      margin: 0;
      outline: none; // recebe o foco só para ser anunciado
      font: var(--text-title);
      text-wrap: balance;
    }
  `,
})
export class ConciergeFala {
  readonly fala = input.required<string>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Leva o foco à fala, para o leitor de tela anunciar a pergunta nova. */
  focus(): void {
    this.host.nativeElement.querySelector('h1')?.focus({ preventScroll: true });
  }
}
