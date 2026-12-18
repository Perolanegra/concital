import type { Observable } from 'rxjs';

/** Quem pede ao Conci. Um dono só tem um pedido na fila: o novo substitui o anterior. */
export const ConciOwner = {
  Home: 'home',
  Search: 'search',
  Report: 'report',
  Panel: 'panel',
  Lab: 'lab',
} as const;

export type ConciOwner = (typeof ConciOwner)[keyof typeof ConciOwner];

/** Quem pediu, e se o pedido ainda faz sentido: com `false`, o que estiver na fila sai. */
export interface Owner {
  readonly id: ConciOwner;
  readonly alive: Observable<boolean>;
}
