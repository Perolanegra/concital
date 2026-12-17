import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { Picker } from './picker';
import { MOTIONS } from '../concierge-movimento/motions/motions';
import { STATES } from './state-look';

describe('Picker', () => {
  it('não repete a forma quando o estado volta', () => {
    const picker = new Picker(() => 0);
    const picks = [picker.pick('deciding', STATES.deciding.forms), picker.pick('deciding', STATES.deciding.forms), picker.pick('deciding', STATES.deciding.forms)];
    expect(picks).toEqual(['black-hole', 'neutrons', 'black-hole']);
  });

  it('lembra a última forma de cada estado, mesmo passando por outros', () => {
    const picker = new Picker(() => 0);
    const first = picker.pick('searching', STATES.searching.forms);
    picker.pick('deciding', STATES.deciding.forms);
    expect(picker.pick('searching', STATES.searching.forms)).not.toBe(first);
  });

  it('com uma forma só, fica nela', () => {
    const picker = new Picker();
    expect([picker.pick('resting', STATES.resting.forms), picker.pick('resting', STATES.resting.forms)]).toEqual(['sun', 'sun']);
  });

  it('sorteia a primeira forma', () => {
    expect(new Picker(() => 0.99).pick('searching', STATES.searching.forms)).toBe('universe');
  });
});

describe('STATES', () => {
  it('ou é dia, ou é noite de verdade: no meio do caminho o texto perde o contraste', () => {
    const nights = Object.values(STATES).map((look) => look.night);
    expect(nights.every((night) => night === 0 || night >= 0.82)).toBe(true);
  });

  it('todo movimento é de um estado, e de um só; a travessia é das telas', () => {
    const used = Object.values(STATES).flatMap((look) => [...look.motions]);
    expect([...used, 'crossing'].sort()).toEqual(Object.keys(MOTIONS).sort());
  });

  it('a intensidade cresce conforme ele raciocina', () => {
    const path: ConciergeState[] = ['resting', 'listening', 'understanding', 'searching', 'deciding'];
    const steps = path.map((state) => STATES[state].intensity);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
  });
});
