import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { type ConciergeForm, STATES } from './state-look';

/** Sorteia a forma de cada estado, sem repetir a última que aquele estado usou: assim o concierge nunca faz igual. */
export class FormPicker {
  private readonly last = new Map<ConciergeState, ConciergeForm>();

  constructor(private readonly random: () => number = Math.random) {}

  pick(state: ConciergeState): ConciergeForm {
    const { forms } = STATES[state];
    const fresh = forms.filter((form) => form !== this.last.get(state));
    const form = fresh[Math.floor(this.random() * fresh.length)] ?? forms[0];
    this.last.set(state, form);
    return form;
  }
}
