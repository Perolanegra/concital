import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type Observable, Subject, catchError, filter, of, switchMap } from 'rxjs';
import { type ConciergeState, isConciergeState } from '../domain/concierge-state';

const RESTING: ConciergeState = 'resting';

/**
 * O estado do Conci, num lugar só: ele é um, em qualquer tela. As telas leem `state` e dizem o que vem depois, com `next`
 * (um passo) ou `follow` (um fluxo de passos, como o do raciocínio que vem da API). Vale sempre quem falou por último.
 */
@Injectable()
export class ConciergeFacade {
  private readonly sources = new Subject<Observable<string>>();

  readonly state = toSignal(
    this.sources.pipe(
      switchMap((steps) =>
        steps.pipe(
          catchError((e: unknown) => {
            console.error('conci', e);
            return of(RESTING);
          }),
        ),
      ),
      // Um passo desconhecido não muda nada: ele segue no que estava fazendo.
      filter(isConciergeState),
    ),
    { initialValue: RESTING },
  );

  next(state: ConciergeState): void {
    this.sources.next(of(state));
  }

  /** Acompanha os passos até o fluxo acabar ou alguém pedir outra coisa; o último passo fica. */
  follow(steps: Observable<string>): void {
    this.sources.next(steps);
  }
}
