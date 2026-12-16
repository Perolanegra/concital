import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, of, switchMap, take, timer } from 'rxjs';
import { REDUCED_MOTION } from '../../reduced-motion';

const LETTER_MS = 32;

/** Quanto um texto leva para ser digitado. */
export const typingMs = (text: string): number => [...text].length * LETTER_MS;

/**
 * TextoDigitado: o texto aparece letra a letra, como se o Conci o digitasse ali. O texto inteiro já está na tela,
 * transparente: nada se move enquanto ele surge, e o leitor de tela o lê de uma vez.
 */
@Component({
  selector: 'app-texto-digitado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ shown() }}<span class="cc-digitado__rest">{{ rest() }}</span>`,
  styles: `
    // Bloco cc-digitado (BEM).
    .cc-digitado__rest {
      opacity: 0;
    }
  `,
})
export class TextoDigitado {
  readonly texto = input.required<string>();
  /** Quanto esperar antes da primeira letra, em ms. */
  readonly espera = input(0);

  private readonly still = inject(REDUCED_MOTION);
  private readonly letters = computed(() => [...this.texto()]);
  private readonly count = toSignal(
    toObservable(this.letters).pipe(
      switchMap(({ length }) =>
        this.still
          ? of(length)
          : timer(this.espera(), LETTER_MS).pipe(
              take(length),
              map((i) => i + 1),
            ),
      ),
    ),
    { initialValue: 0 },
  );
  protected readonly shown = computed(() => this.letters().slice(0, this.count()).join(''));
  protected readonly rest = computed(() => this.letters().slice(this.count()).join(''));
}
