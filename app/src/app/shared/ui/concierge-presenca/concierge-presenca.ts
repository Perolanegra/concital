import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, interval, map, merge, startWith, switchMap } from 'rxjs';
import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { REDUCED_MOTION } from '../../reduced-motion';
import { BolaFundo } from '../bola-fundo/bola-fundo';
import { ConciergeMovimento } from '../concierge-movimento/concierge-movimento';
import type { ConciergeMotion } from '../concierge-movimento/motions/motions';
import { FormaBuraco } from './formas/forma-buraco';
import { FormaFogo } from './formas/forma-fogo';
import { FormaNeutrons } from './formas/forma-neutrons';
import { FormaSolzinho } from './formas/forma-solzinho';
import { FormaUniverso } from './formas/forma-universo';
import { Picker } from './picker';
import { type ConciergeForm, STATES, holdsWords, needsNight } from './state-look';

interface Look {
  readonly form: ConciergeForm;
  readonly motion: ConciergeMotion;
}

/** Se o estado demora, outra forma dele assume. É uma volta inteira dos nêutrons, a mais longa. */
const SWAP_MS = 12_000;

/**
 * ConciergePresenca (design system): o corpo do concierge, que muda com o que ele está fazendo. A cada troca, a forma se
 * recolhe até uma faísca do sol e a próxima nasce dela. Cada estado também tem o seu jeito de se mover. É só o desenho: quem diz em palavras o que acontece é a tela.
 * O tamanho vem de fora, em `--bola`.
 */
@Component({
  selector: 'app-concierge-presenca',
  imports: [BolaFundo, ConciergeMovimento, FormaBuraco, FormaFogo, FormaNeutrons, FormaSolzinho, FormaUniverso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-presenca', 'aria-hidden': 'true', '[class.cc-presenca--disagreeing]': "state() === 'disagreeing'", '[style.--intensity]': 'intensity()' },
  template: `
    <app-concierge-movimento [motion]="motion()" [reach]="reach()">
      <span class="cc-presenca__aura"></span>
      @for (shown of [form()]; track shown) {
        <span class="cc-presenca__faisca"></span>
        <span class="cc-presenca__forma" animate.enter="cc-presenca__forma--entering" animate.leave="cc-presenca__forma--leaving">
          @if (hasSky()) {
            <span class="cc-presenca__ceu"></span>
          }
          @switch (shown) {
            @case ('sun') {
              <app-bola-fundo />
            }
            @case ('fire') {
              <app-forma-fogo />
            }
            @case ('universe') {
              <app-forma-universo />
            }
            @case ('neutrons') {
              <app-forma-neutrons />
            }
            @case ('black-hole') {
              <app-forma-buraco />
            }
            @case ('confused') {
              <app-forma-solzinho mood="confused" />
            }
            @case ('sad') {
              <app-forma-solzinho mood="sad" />
            }
          }
        </span>
      }
    </app-concierge-movimento>
  `,
  styleUrl: './concierge-presenca.scss',
})
export class ConciergePresenca {
  readonly state = input<ConciergeState>('resting');
  /** A tela não anoitece: a forma que precisa do escuro traz um pedaço de noite com ela. */
  readonly ownNight = input(false, { transform: booleanAttribute });

  /** A tela escreve em cima dele: nas formas que levam palavras, ele não se mexe. */
  readonly withWords = input(false, { transform: booleanAttribute });
  /** Até onde ele se move, de 0 a 1. O normal cabe na folga que já existe em volta da bola. */
  readonly reach = input(0.09);
  /** O movimento que a tela pede para este momento, no lugar do que o estado daria. Quem pede garante que não há palavras em cima dele. */
  readonly wander = input<ConciergeMotion | null>(null);

  private readonly still = inject(REDUCED_MOTION);
  private readonly forms = new Picker<ConciergeForm>();
  private readonly motions = new Picker<ConciergeMotion>();
  private readonly again = new Subject<void>();

  protected readonly intensity = computed(() => STATES[this.state()].intensity);

  /** A forma e o movimento de agora: sorteados ao entrar no estado, e de novo se ele demora ou se a tela pede outros. */
  private readonly look = toSignal(
    toObservable(this.state).pipe(
      switchMap((state) =>
        merge(this.again, this.still ? EMPTY : interval(SWAP_MS)).pipe(
          startWith(null),
          map((): Look => ({ form: this.forms.pick(state, STATES[state].forms), motion: this.motions.pick(state, STATES[state].motions) })),
        ),
      ),
    ),
    { initialValue: { form: 'sun', motion: 'drift' } satisfies Look },
  );
  readonly form = computed(() => this.look().form);
  /** `null` quando ele fica parado. */
  readonly motion = computed(() => this.wander() ?? (this.withWords() && holdsWords(this.form()) ? null : this.look().motion));

  protected readonly hasSky = computed(() => this.ownNight() && needsNight(this.form()));

  /** Outra forma e outro movimento do mesmo estado, se houver. */
  swap(): void {
    this.again.next();
  }
}
