import type { ConciergeState } from '../../../concierge/domain/concierge-state';

/** Sorteia uma das opções de cada estado, sem repetir a última que aquele estado usou: assim o concierge nunca faz igual. */
export class Picker<T> {
  private readonly last = new Map<ConciergeState, T>();

  constructor(private readonly random: () => number = Math.random) {}

  pick(state: ConciergeState, options: readonly [T, ...T[]]): T {
    const fresh = options.filter((option) => option !== this.last.get(state));
    const option = fresh[Math.floor(this.random() * fresh.length)] ?? options[0];
    this.last.set(state, option);
    return option;
  }
}
