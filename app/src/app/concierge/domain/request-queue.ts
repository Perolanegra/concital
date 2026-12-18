import type { ConciOwner } from './owner';

/**
 * A fila dos pedidos que chegam com o Conci travado. De cada dono fica só o mais novo; ao destravar, vale o mais novo de
 * todos, e os outros já não descrevem o momento.
 */
export class RequestQueue<T> {
  private readonly waiting = new Map<ConciOwner, T>();

  /** Guarda o pedido e devolve o que ele substituiu, do mesmo dono. */
  put(owner: ConciOwner, request: T): T | undefined {
    const replaced = this.waiting.get(owner);
    this.waiting.delete(owner);
    this.waiting.set(owner, request);
    return replaced;
  }

  /** Tira o pedido do dono que deixou de valer. */
  drop(owner: ConciOwner): T | undefined {
    const dropped = this.waiting.get(owner);
    this.waiting.delete(owner);
    return dropped;
  }

  /** O mais novo de todos, e a fila fica vazia. Devolve também os descartados. */
  takeNewest(): { readonly newest: T | undefined; readonly discarded: readonly T[] } {
    const all = [...this.waiting.values()];
    this.waiting.clear();
    return { newest: all.at(-1), discarded: all.slice(0, -1) };
  }
}
