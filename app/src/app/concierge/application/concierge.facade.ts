import { DestroyRef, Injectable, computed, inject, isDevMode, signal } from '@angular/core';
import { type Observable, Subject, Subscription, catchError, filter, of, take, takeUntil, timer } from 'rxjs';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import type { BehaviorKey, BehaviorState } from '../domain/behavior';
import { BEHAVIORS } from '../domain/behaviors.seed';
import { safetyMs } from '../domain/lock';
import { endsByItself } from '../domain/motion';
import { ConciOwner, type Owner } from '../domain/owner';
import { RequestQueue } from '../domain/request-queue';

const RESTING = BEHAVIORS.calmDrift;

interface Pending {
  readonly next: BehaviorState;
  readonly watch: Subscription;
}

/** O nome de cada compartilhável, pela combinação. */
const SHARED = new Map<BehaviorKey, string>(Object.entries(BEHAVIORS).map(([name, { key }]) => [key, name]));

const dead = (owner: Owner): Observable<boolean> => owner.alive.pipe(filter((alive) => !alive), take(1));

/**
 * O motor do Conci, num lugar só: ele é um, em qualquer tela. Quem chama diz o estado e o comportamento inteiro (forma,
 * movimento e cenário), com `change` (um passo) ou `follow` (um fluxo de passos), e quem está pedindo (`Owner`).
 * Sem trava, vale quem falou por último. Com trava, os pedidos esperam na fila e, ao destravar, vale o mais novo que ainda
 * faz sentido (docs/plano-comportamento-do-conci.md, seção 6).
 */
@Injectable()
export class ConciergeFacade {
  private readonly still = inject(REDUCED_MOTION);
  private readonly shown = signal<BehaviorState>(RESTING);
  private readonly queue = new RequestQueue<Pending>();
  private readonly releases = new Subject<BehaviorState>();
  private flow = Subscription.EMPTY;
  private lock = Subscription.EMPTY;
  /** O BehaviorState travado agora; null, sem trava. */
  private locked: BehaviorState | null = null;
  /** No desenvolvimento: quem já pediu cada combinação criada na hora, para notar a recorrência. */
  private readonly askers = isDevMode() ? new Map<BehaviorKey, Set<ConciOwner>>() : null;

  /** O que está valendo agora. */
  readonly current = this.shown.asReadonly();
  readonly state = computed(() => this.current().state);
  readonly behavior = computed(() => this.current().behavior);
  /** Avisa qual BehaviorState travado acabou de soltar. */
  readonly released: Observable<BehaviorState> = this.releases.asObservable();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.flow.unsubscribe();
      this.lock.unsubscribe();
      this.queue.takeNewest().discarded.forEach(({ watch }) => watch.unsubscribe());
    });
  }

  change(next: BehaviorState, owner: Owner): void {
    this.flow.unsubscribe();
    this.request(next, owner);
  }

  /** Acompanha os passos até o fluxo acabar, o dono deixar de valer ou alguém pedir outra coisa; o último passo fica. */
  follow(steps: Observable<BehaviorState>, owner: Owner): void {
    this.flow.unsubscribe();
    this.flow = steps
      .pipe(
        takeUntil(dead(owner)),
        catchError((e: unknown) => {
          console.error('conci', e);
          return of(RESTING);
        }),
      )
      .subscribe((next) => this.request(next, owner));
  }

  /** O corpo avisa que o movimento acabou: solta a trava `motion-end` dele. */
  motionEnded(ended: BehaviorState): void {
    if (this.locked === ended && typeof ended.lock?.until === 'string') this.release(ended);
  }

  private request(next: BehaviorState, owner: Owner): void {
    this.notice(next, owner);
    if (!this.locked) return this.show(next);
    const pending: Pending = { next, watch: new Subscription() };
    this.queue.put(owner.id, pending)?.watch.unsubscribe();
    pending.watch.add(dead(owner).subscribe(() => this.queue.drop(owner.id)));
  }

  /**
   * No desenvolvimento, avisa uma vez quando uma combinação criada na hora já tem nome no seed, ou quando ela chega de uma
   * segunda origem: é candidata a compartilhar (docs/plano-comportamento-do-conci.md, seção 4). O lab mexe em tudo e não
   * conta como origem, como no `npm run behaviors`.
   */
  private notice(next: BehaviorState, owner: Owner): void {
    if (!this.askers || next.isShareable || owner.id === ConciOwner.Lab) return;
    const askers = this.askers.get(next.key) ?? new Set<ConciOwner>();
    if (askers.has(owner.id)) return;
    askers.add(owner.id);
    this.askers.set(next.key, askers);
    const name = SHARED.get(next.key);
    if (name && askers.size === 1) console.warn(`conci: ${next.key} já é BEHAVIORS.${name}; use o nome.`);
    else if (!name && askers.size === 2) console.warn(`conci: ${next.key} pedido por ${[...askers].join(' e ')}: candidato a compartilhar.`);
  }

  private show(next: BehaviorState): void {
    this.shown.set(next);
    const until = this.until(next);
    if (!until) return;
    this.locked = next;
    const done = (): void => this.release(next);
    const lock = until.pipe(take(1)).subscribe({ next: done, complete: done, error: done });
    // Um fluxo que já tinha emitido solta na hora, antes de a assinatura voltar.
    if (this.locked === next) this.lock = lock;
  }

  /** Até quando ele fica travado. Com "reduzir movimento" não há animação para esperar: solta na hora. */
  private until(next: BehaviorState): Observable<unknown> | null {
    const lock = next.lock;
    if (!lock) return null;
    if (typeof lock.until !== 'string') return lock.until;
    const { motion } = next.behavior;
    return this.still || !endsByItself(motion) ? of(true) : timer(safetyMs(motion));
  }

  private release(ended: BehaviorState): void {
    if (this.locked !== ended) return;
    this.locked = null;
    this.lock.unsubscribe();
    const { newest, discarded } = this.queue.takeNewest();
    [newest, ...discarded].forEach((pending) => pending?.watch.unsubscribe());
    if (newest) this.show(newest.next);
    this.releases.next(ended);
  }
}
