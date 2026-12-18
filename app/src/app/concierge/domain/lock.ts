import type { Observable } from 'rxjs';
import { FINITE_SECONDS, type FiniteMotion } from './motion';

export const LockUntil = {
  /** Até o movimento acabar. Só com um movimento que termina sozinho. */
  MotionEnd: 'motion-end',
} as const;

/** Trava até o fluxo emitir, completar ou falhar: por exemplo, até a resposta chegar. */
export interface FlowLock {
  readonly until: Observable<unknown>;
}

export interface MotionEndLock {
  readonly until: typeof LockUntil.MotionEnd;
}

/** Enquanto o Conci está travado, nenhum pedido o interrompe: eles esperam na fila do motor. */
export type Lock = MotionEndLock | FlowLock;

/** Uma trava nunca prende para sempre: se o movimento não avisar o fim, ela solta no dobro da duração dele. */
export const safetyMs = (motion: FiniteMotion): number => 2 * FINITE_SECONDS[motion] * 1000;
