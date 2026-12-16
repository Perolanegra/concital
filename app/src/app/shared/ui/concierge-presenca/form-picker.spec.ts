import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { FormPicker } from './form-picker';
import { STATES } from './state-look';

describe('FormPicker', () => {
  it('não repete a forma quando o estado volta', () => {
    const picker = new FormPicker(() => 0);
    const picks = [picker.pick('deciding'), picker.pick('deciding'), picker.pick('deciding')];
    expect(picks).toEqual(['black-hole', 'neutrons', 'black-hole']);
  });

  it('lembra a última forma de cada estado, mesmo passando por outros', () => {
    const picker = new FormPicker(() => 0);
    const first = picker.pick('searching');
    picker.pick('deciding');
    expect(picker.pick('searching')).not.toBe(first);
  });

  it('com uma forma só, fica nela', () => {
    const picker = new FormPicker();
    expect([picker.pick('resting'), picker.pick('resting')]).toEqual(['sun', 'sun']);
  });

  it('sorteia a primeira forma', () => {
    expect(new FormPicker(() => 0.99).pick('searching')).toBe('universe');
  });
});

describe('STATES', () => {
  it('ou é dia, ou é noite de verdade: no meio do caminho o texto perde o contraste', () => {
    const nights = Object.values(STATES).map((look) => look.night);
    expect(nights.every((night) => night === 0 || night >= 0.82)).toBe(true);
  });

  it('a intensidade cresce conforme ele raciocina', () => {
    const path: ConciergeState[] = ['resting', 'listening', 'understanding', 'searching', 'deciding'];
    const steps = path.map((state) => STATES[state].intensity);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
  });
});
