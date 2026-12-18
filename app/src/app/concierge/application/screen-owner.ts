import { DestroyRef, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import type { ConciOwner, Owner } from '../domain/owner';

/** O dono padrão: os pedidos valem enquanto a tela (ou a facade dela) vive. Chame no contexto de injeção. */
export function screenOwner(id: ConciOwner): Owner {
  const alive = new BehaviorSubject(true);
  inject(DestroyRef).onDestroy(() => {
    alive.next(false);
    alive.complete();
  });
  return { id, alive: alive.asObservable() };
}
