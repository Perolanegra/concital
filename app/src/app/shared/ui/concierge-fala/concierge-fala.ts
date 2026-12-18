import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import type { BehaviorState } from '../../../concierge/domain/behavior';
import { Motion } from '../../../concierge/domain/motion';
import { SHAPE_RULES, Shape } from '../../../concierge/domain/shape';
import { REDUCED_MOTION } from '../../reduced-motion';
import { ConciergePresenca } from '../concierge-presenca/concierge-presenca';
import { TextoDigitado } from '../texto-digitado/texto-digitado';
import { ARRIVAL_MS, type Conversa, conversa } from './conversa';

/** Ao voltar, a fala espera ele estar quase inteiro. */
const RETURN_MS = 440;

const QUIET: Conversa = { settled: false, phrase: null };

/**
 * ConciergeFala: a bola do concierge conduz uma operação. A fala é o título da tela, digitada letra a letra; quando
 * muda, a bola fica e só o texto troca. Vazia, ele só está presente. Parado (`Still`), fica do tamanho normal; com outro movimento, encolhe e sai pela tela. Com `frases`, ele puxa conversa: a fala encolhe para o
 * canto de cima, à esquerda, e as frases se revezam embaixo dela. Um ícone pode vir acima da fala, como conteúdo. O corpo é o do `behaviorState`; só o sol e o anel de fogo têm lugar para o texto. Nas outras formas a
 * fala fica só para o leitor de tela, e quem usa diz na tela o que está acontecendo.
 */
@Component({
  selector: 'app-concierge-fala',
  imports: [ConciergePresenca, TextoDigitado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-fala cc-motion cc-motion--ball', '[class.cc-fala--on-light]': 'onLight()', '[class.cc-fala--silent]': 'silent()', '[class.cc-fala--away]': 'away()', '[class.cc-fala--back]': 'back()' },
  template: `
    <app-concierge-presenca class="cc-fala__body" ownScenario [behaviorState]="behaviorState()" [reach]="1" (ended)="ended.emit($event)" />
    @if (frases().length) {
      <div class="cc-fala__opening" animate.leave="cc-motion--fade">
        <h1 class="cc-fala__greeting" [class.cc-fala__greeting--settled]="talk().settled" tabindex="-1">
          <app-texto-digitado [texto]="fala()" [espera]="arrival" />
        </h1>
        @if (talk().phrase; as phrase) {
          <p class="cc-fala__phrase" animate.leave="cc-motion--fade"><app-texto-digitado [texto]="phrase" /></p>
        }
      </div>
    }
    <div class="cc-fala__words">
      <ng-content />
      @if (!frases().length && fala(); as line) {
        <h1 class="cc-fala__text" animate.leave="cc-motion--fade" tabindex="-1"><app-texto-digitado [texto]="line" [espera]="back() ? returning : 200" /></h1>
      }
    </div>
  `,
  styles: `
    // Bloco cc-fala (BEM). Do tamanho da bola da tela inicial; a tela pode dar outro em --bola-fala.
    :host {
      --bola: var(--bola-fala, var(--size-bola-hero));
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
      padding-inline: calc(var(--bola) * 0.16);
      -webkit-text-stroke: var(--traco-bola) currentColor; // a fonte da bola só tem um peso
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
        transform: scale(var(--fire-scale, 1.28));
      }

      .cc-fala__words {
        color: var(--ink);
        text-shadow: none;
      }
    }

    :host(.cc-fala--silent) .cc-fala__text {
      opacity: 0;
    }

    // Em movimento ele fica pequeno, para ter a tela por onde andar.
    :host(.cc-fala--away) .cc-fala__body {
      transform: scale(0.28);
    }

    // Na volta, ele se desfaz em luz e se refaz grande, como num passe de mágica. O clarão abre por trás e some.
    :host(.cc-fala--back) .cc-fala__body {
      animation: cc-fala-magica 640ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    :host(.cc-fala--back)::before {
      content: '';
      position: absolute;
      inset: -20%;
      z-index: -2;
      border-radius: 50%;
      background: radial-gradient(closest-side, var(--astro-luz), var(--bola-aro) 35%, var(--bola-halo) 60%, transparent);
      opacity: 0;
      pointer-events: none;
      animation: cc-fala-clarao 720ms ease-out;
    }

    @keyframes cc-fala-magica {
      from {
        transform: scale(0.28);
      }
      25% {
        transform: scale(0.4);
        opacity: 0.15;
      }
    }

    @keyframes cc-fala-clarao {
      from {
        transform: scale(0.15);
        opacity: 0;
      }
      25% {
        opacity: 0.9;
      }
      to {
        transform: scale(1.15);
        opacity: 0;
      }
    }

    .cc-fala__text {
      margin: 0;
      outline: none; // recebe o foco só para ser anunciado
      font: var(--text-bola-fala);
      text-wrap: balance;
      white-space: pre-line;
    }

    // A abertura: tudo à esquerda, no quadrado que cabe no sol.
    .cc-fala__opening {
      position: absolute;
      inset: 20% 14% 16% 16%;
      container-type: size;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-1);
      color: var(--on-bola);
      text-align: left;
      text-shadow: var(--shadow-bola-texto);
    }

    // Grande e no meio enquanto é digitada; depois encolhe para o canto. As linhas não mudam, então só o transform anima.
    .cc-fala__greeting {
      margin: 0;
      outline: none;
      font: var(--text-bola-abre);
      white-space: pre;
      transform-origin: top left;
      transform: translate(calc(50cqw - 75%), calc(50cqh - 75%)) scale(1.5);
      transition: transform 560ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .cc-fala__greeting--settled {
      transform: scale(0.87);
    }

    .cc-fala__phrase {
      margin: 0;
      font: var(--text-bola-abre);
      text-wrap: pretty;
    }
  `,
})
export class ConciergeFala {
  readonly fala = input.required<string>();
  /** Como ele está. Com um movimento, ele encolhe e sai pela tela: não lhe dê uma fala, que não caberia nele. */
  readonly behaviorState = input.required<BehaviorState>();
  /** O movimento dele terminou (veja `ConciergePresenca.ended`). */
  readonly ended = output<BehaviorState>();
  /** O que ele diz para puxar conversa, enquanto a pessoa não começa. */
  readonly frases = input<readonly string[]>([]);
  private readonly behavior = computed(() => this.behaviorState().behavior);
  /** O miolo do anel de fogo é claro. */
  protected readonly onLight = computed(() => this.behavior().shape === Shape.Sun2d);
  protected readonly silent = computed(() => !SHAPE_RULES[this.behavior().shape].canHoldText);

  private readonly still = inject(REDUCED_MOTION);
  /** Com "reduzir movimento", ele não sai do lugar, então também não encolhe. */
  protected readonly away = computed(() => this.behavior().motion !== Motion.Still && !this.still);
  /** Acabou de voltar: cresce com a mágica. Na primeira vez que aparece, não. */
  protected readonly back = linkedSignal<boolean, boolean>({ source: this.away, computation: (away, before) => !away && (before?.source || before?.value || false) });
  protected readonly returning = RETURN_MS;
  protected readonly arrival = ARRIVAL_MS;
  protected readonly talk = toSignal(
    toObservable(computed(() => ({ fala: this.fala(), frases: this.frases() }))).pipe(
      switchMap(({ fala, frases }) => (frases.length ? conversa(fala, frases, this.still) : of(QUIET))),
    ),
    { initialValue: QUIET },
  );
}
