import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, interval, map, merge, startWith, switchMap } from 'rxjs';
import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { REDUCED_MOTION } from '../../reduced-motion';
import { BolaFundo } from '../bola-fundo/bola-fundo';
import { FormPicker } from './form-picker';
import { FormaBuraco } from './formas/forma-buraco';
import { FormaFogo } from './formas/forma-fogo';
import { FormaNeutrons } from './formas/forma-neutrons';
import { FormaSolzinho } from './formas/forma-solzinho';
import { FormaUniverso } from './formas/forma-universo';
import { type ConciergeForm, STATES, needsNight } from './state-look';

/** Se o estado demora, outra forma dele assume. É uma volta inteira dos nêutrons, a mais longa. */
const SWAP_MS = 12_000;

/**
 * ConciergePresenca (design system): o corpo do concierge, que muda com o que ele está fazendo. A cada troca, a forma se
 * recolhe até uma faísca do sol e a próxima nasce dela. É só o desenho: quem diz em palavras o que acontece é a tela.
 * O tamanho vem de fora, em `--bola`.
 */
@Component({
  selector: 'app-concierge-presenca',
  imports: [BolaFundo, FormaBuraco, FormaFogo, FormaNeutrons, FormaSolzinho, FormaUniverso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-presenca', 'aria-hidden': 'true', '[class.cc-presenca--disagreeing]': "state() === 'disagreeing'", '[style.--intensity]': 'intensity()' },
  template: `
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
  `,
  styleUrl: './concierge-presenca.scss',
})
export class ConciergePresenca {
  readonly state = input<ConciergeState>('resting');
  /** A tela não anoitece: a forma que precisa do escuro traz um pedaço de noite com ela. */
  readonly ownNight = input(false, { transform: booleanAttribute });

  private readonly still = inject(REDUCED_MOTION);
  private readonly picker = new FormPicker();
  private readonly again = new Subject<void>();

  protected readonly intensity = computed(() => STATES[this.state()].intensity);

  /** A forma de agora: sorteada ao entrar no estado, e de novo se ele demora ou se a tela pede outra. */
  readonly form = toSignal(
    toObservable(this.state).pipe(
      switchMap((state) =>
        merge(this.again, this.still ? EMPTY : interval(SWAP_MS)).pipe(
          startWith(null),
          map(() => this.picker.pick(state)),
        ),
      ),
    ),
    { initialValue: 'sun' satisfies ConciergeForm },
  );

  protected readonly hasSky = computed(() => this.ownNight() && needsNight(this.form()));

  /** Outra forma do mesmo estado, se houver. */
  swap(): void {
    this.again.next();
  }
}
