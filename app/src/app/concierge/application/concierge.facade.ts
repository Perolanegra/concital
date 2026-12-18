import { Injectable, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type Observable, Subject, catchError, of, switchMap } from 'rxjs';
import type { BehaviorState } from '../domain/behavior';
import { BEHAVIORS } from '../domain/behaviors.seed';

const RESTING = BEHAVIORS.calmDrift;

/**
 * O motor do Conci, num lugar só: ele é um, em qualquer tela. Quem chama diz o estado e o comportamento inteiro (forma,
 * movimento e cenário), com `change` (um passo) ou `follow` (um fluxo de passos). Vale sempre quem falou por último.
 */
@Injectable()
export class ConciergeFacade {
  private readonly sources = new Subject<Observable<BehaviorState>>();

  /** O que está valendo agora. */
  readonly current = toSignal(
    this.sources.pipe(
      switchMap((steps) =>
        steps.pipe(
          catchError((e: unknown) => {
            console.error('conci', e);
            return of(RESTING);
          }),
        ),
      ),
    ),
    { initialValue: RESTING },
  );
  readonly state = computed(() => this.current().state);
  readonly behavior = computed(() => this.current().behavior);

  change(next: BehaviorState): void {
    this.sources.next(of(next));
  }

  /** Acompanha os passos até o fluxo acabar ou alguém pedir outra coisa; o último passo fica. */
  follow(steps: Observable<BehaviorState>): void {
    this.sources.next(steps);
  }
}
