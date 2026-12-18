import { BehaviorState, ConciBehavior, defineBehaviors } from './behavior';
import { BEHAVIORS } from './behaviors.seed';
import { ConciState, REASONING } from './conci-state';
import { LockUntil } from './lock';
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

  it('só trava até o fim um movimento que termina sozinho, e a trava não muda quem ele é', () => {
    const behavior = { shape: Shape.Sun, motion: Motion.Infinity, scenario: Scenario.Day };
    const locked = BehaviorState.create({ state: ConciState.Resting, behavior, lock: { until: LockUntil.MotionEnd } });
    expect(locked.key).toBe(BehaviorState.create({ state: ConciState.Resting, behavior }).key);
    const wide = (motion: Motion): Motion => motion; // largo assim, o tipo não alcança: a factory barra
    expect(() => BehaviorState.create({ state: ConciState.Resting, behavior: { ...behavior, motion: wide(Motion.Drift) }, lock: { until: LockUntil.MotionEnd } })).toThrow(
      /não termina sozinho/,
    );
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

  it('só o dia é claro', () => {
    expect(Object.values(Scenario).filter((scenario) => !SCENARIOS[scenario].dark)).toEqual([Scenario.Day]);
  });
});
