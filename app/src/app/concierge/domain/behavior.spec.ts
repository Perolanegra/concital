import { BehaviorState, ConciBehavior, defineBehaviors } from './behavior';
import { BEHAVIORS } from './behaviors.seed';
import { ConciState, REASONING } from './conci-state';
import { Motion } from './motion';
import { SCENARIOS, Scenario } from './scenario';
import { Shape } from './shape';

const listening = { state: ConciState.Listening, behavior: { shape: Shape.Sun2d, motion: Motion.Spring, scenario: Scenario.Day } };

describe('ConciBehavior', () => {
  it('recusa forma de luz clara num cenário claro', () => {
    expect(() => ConciBehavior.create({ shape: Shape.Universe, motion: Motion.Spiral, scenario: Scenario.Day })).toThrow('só aparece no escuro');
    expect(ConciBehavior.create({ shape: Shape.Universe, motion: Motion.Spiral, scenario: Scenario.Dusk }).shape).toBe(Shape.Universe);
  });
});

describe('BehaviorState', () => {
  it('a mesma combinação é o mesmo comportamento, compartilhado ou não', () => {
    const typed = BehaviorState.create(listening);
    expect(typed.key).toBe('listening.sun2d.spring.day');
    expect(BehaviorState.share({ ...listening, description: 'Ouvindo.' }).key).toBe(typed.key);
    expect(BehaviorState.create({ ...listening, state: ConciState.Answering }).key).not.toBe(typed.key);
  });

  it('compartilhável sem descrição não existe', () => {
    expect(() => BehaviorState.share({ ...listening, description: ' ' })).toThrow('precisa de descrição');
  });

  it('não muda depois de criado', () => {
    expect(Object.isFrozen(BehaviorState.create(listening))).toBe(true);
  });
});

describe('defineBehaviors', () => {
  it('para ao carregar se uma combinação se repete, dizendo qual usar', () => {
    const ear = BehaviorState.share({ ...listening, description: 'Ouvindo.' });
    const twin = BehaviorState.share({ ...listening, description: 'Ouvindo, de novo.' });
    expect(() => defineBehaviors({ ear, twin })).toThrow('"twin" repete a combinação de "ear"');
  });

  it('o seed carrega: os compartilháveis são todos diferentes', () => {
    expect(new Set(Object.values(BEHAVIORS).map((behavior) => behavior.key)).size).toBe(Object.keys(BEHAVIORS).length);
  });
});

describe('estados e cenários', () => {
  it('o brilho cresce conforme ele raciocina', () => {
    const path = [ConciState.Resting, ConciState.Listening, ConciState.Understanding, ConciState.Searching, ConciState.Deciding];
    const glow = path.map((state) => REASONING[state]);
    expect(glow).toEqual([...glow].sort((a, b) => a - b));
  });

  it('ou é dia, ou é escuro de verdade: no meio do caminho o texto perde o contraste', () => {
    expect(Object.values(SCENARIOS).every(({ veil }) => veil === 0 || veil >= 0.82)).toBe(true);
  });
});
