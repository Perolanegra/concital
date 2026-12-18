import { BehaviorState } from '../../concierge/domain/behavior';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { ConciState } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';
import { EMPTY_DRAFT, build, candidates, draftOf, legend, lockProblem, matches, nameProblem, seedEntry, shapeProblem, twinOf, twins } from './behavior-lab';
import type { BehaviorUsage } from './behavior-usage';
import { PROBLEMS } from './lab-concierge.seed';

const usage: BehaviorUsage = {
  used: { calmDrift: ['features/busca/search.facade.ts'] },
  created: [
    { state: ConciState.Listening, shape: Shape.Sun2d, motion: Motion.Spring, scenario: Scenario.Day, places: ['a.ts', 'b.ts'] },
    { state: ConciState.Answering, shape: Shape.Sun2d, motion: Motion.Hop, scenario: Scenario.Day, places: ['c.ts'] },
    { state: ConciState.Searching, shape: Shape.Neutrons, motion: Motion.Comet, scenario: Scenario.Night, places: ['d.ts', 'e.ts'] },
  ],
};

describe('o lab dos comportamentos', () => {
  it('a legenda tem todos os compartilháveis, com onde são usados, e filtra', () => {
    const rows = legend(usage);
    expect(rows.map(({ name }) => name)).toEqual(Object.keys(BEHAVIORS));
    expect(rows.find(({ name }) => name === 'calmDrift')?.places).toEqual(['features/busca/search.facade.ts']);
    expect(rows.find(({ name }) => name === 'fallingLeaf')?.places).toEqual([]);
    const night = rows.filter(matches({ state: null, shape: null, motion: null, scenario: Scenario.Night }));
    expect(night.map(({ name }) => name)).toEqual(['cometSearch']);
  });

  it('desliga o que não existe, com o motivo, pela mesma regra da factory', () => {
    expect(shapeProblem(Shape.Universe, Scenario.Day)).toBe(PROBLEMS.darkShape);
    expect(shapeProblem(Shape.Universe, Scenario.Night)).toBeNull();
    expect(lockProblem(Motion.Drift)).toBe(PROBLEMS.endlessMotion);
    expect(lockProblem(Motion.Infinity)).toBeNull();
    expect(build({ ...EMPTY_DRAFT, shape: Shape.Universe })).toBeNull();
    expect(build({ ...EMPTY_DRAFT, locked: true })).toBeNull();
    expect(build({ ...EMPTY_DRAFT, motion: Motion.Infinity, locked: true })?.lock).toBeDefined();
  });

  it('mostra o compartilhável que já tem a combinação, a não ser o que está sendo editado', () => {
    const { state, behavior } = BEHAVIORS.calmDrift;
    const key = BehaviorState.create({ state, behavior }).key;
    expect(twinOf(key, null)).toBe('calmDrift');
    expect(twinOf(key, 'calmDrift')).toBeNull();
  });

  it('o nome é camelCase e novo, a não ser o do próprio editado', () => {
    expect(nameProblem('Calm', null)).toBe(PROBLEMS.noName);
    expect(nameProblem('calmDrift', null)).toBe(PROBLEMS.takenName);
    expect(nameProblem('calmDrift', 'calmDrift')).toBeNull();
    expect(nameProblem('happyHop', null)).toBeNull();
  });

  it('gera a entrada no formato do seed, com os nomes tipados', () => {
    const entry = seedEntry({ ...EMPTY_DRAFT, name: 'happyHop', description: "O fogo aos pulinhos, d'alegria.", state: ConciState.Answering, shape: Shape.Sun2d, motion: Motion.Hop });
    expect(entry).toBe(
      [
        '  happyHop: BehaviorState.share({',
        "    description: 'O fogo aos pulinhos, d\\'alegria.',",
        '    state: ConciState.Answering,',
        '    behavior: { shape: Shape.Sun2d, motion: Motion.Hop, scenario: Scenario.Day },',
        '  }),',
      ].join('\n'),
    );
    expect(seedEntry({ ...EMPTY_DRAFT, name: 'cross', description: 'x', motion: Motion.Infinity, locked: true })).toContain('lock: { until: LockUntil.MotionEnd },');
  });

  it('abre um compartilhável no montador com tudo o que ele tem', () => {
    expect(draftOf('fallingLeaf')).toEqual({
      name: 'fallingLeaf',
      description: BEHAVIORS.fallingLeaf.description,
      state: ConciState.Empty,
      shape: Shape.PixelSunSad,
      motion: Motion.Leaf,
      scenario: Scenario.Dusk,
      locked: false,
    });
  });

  it('candidatos: repetidos em mais de um arquivo e ainda sem nome; gêmeos: iguais a um do seed', () => {
    expect(candidates(usage).map(({ places }) => places)).toEqual([['a.ts', 'b.ts']]);
    expect(twins(usage)).toEqual([{ name: 'cometSearch', places: ['d.ts', 'e.ts'] }]);
  });
});
