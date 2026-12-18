import type { Glow } from './glow';
import { type Frame, Still } from './motion';
import { FINITE_SECONDS, Motion, endsByItself } from '../../../../concierge/domain/motion';
import { MOTIONS } from './motions';

const DT = 1 / 60;

/** Um acaso que se repete, para o teste dar sempre igual. */
const seeded = (seed = 7): (() => number) => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

const play = (name: Motion, seconds: number): Frame[] => {
  const motion = MOTIONS[name].create(seeded());
  return Array.from({ length: Math.round(seconds / DT) }, () => motion.advance(DT));
};
const spread = (values: readonly number[]): number => Math.max(...values) - Math.min(...values);
const kinds = (frames: readonly Frame[]): Set<string> => new Set(frames.flatMap((frame): readonly Glow[] => [...frame.behind, ...frame.front]).map((glow) => glow.kind));

/** Os que andam: o parado tem o próprio teste. */
const names = Object.values(Motion).filter((name) => name !== Motion.Still);

describe('MOTIONS', () => {
  it.each(names)('%s anda pelo palco, sem sair dele', (name) => {
    const frames = play(name, 30);
    expect(spread(frames.map((frame) => frame.at.x))).toBeGreaterThan(40);
    expect(frames.every(({ at }) => at.x > -60 && at.x < 420 && (name === Motion.Infinity || (at.y > -80 && at.y < 280)))).toBe(true);
  });

  it.each(names)('%s começa de onde o outro parou e não salta', (name) => {
    const first = MOTIONS[name].create(seeded()).startFrom({ x: 180, y: 100 }).advance(DT);
    expect(Math.hypot(first.at.x - 180, first.at.y - 100)).toBeLessThan(20);
  });

  it('rola no chão: a superfície só anda de lado', () => {
    expect(play(Motion.Roll, 5).every((frame) => Math.abs(frame.roll.y) < 0.001)).toBe(true);
  });

  it('os rastros são os de cada movimento', () => {
    expect([...kinds(play(Motion.Drift, 10))]).toEqual([]);
    expect([...kinds(play(Motion.Comet, 2))]).toEqual(['trail']);
    expect([...kinds(play(Motion.Leap, 4))].sort()).toEqual(['ring', 'spark', 'streak']);
    expect([...kinds(play(Motion.Teleport, 4))].sort()).toEqual(['dot', 'halo', 'ring', 'spark', 'target']);
    expect([...kinds(play(Motion.ShootingStar, 3))].sort()).toEqual(['core', 'spark', 'tail']);
  });

  it('no infinito, desenha um infinito em pé, e o traço só apaga com ele completo', () => {
    const side = ({ at }: Frame): string => (at.x < 180 ? 'esquerda' : 'direita');
    const height = ({ at }: Frame): string => (at.y < 100 ? 'alto' : 'baixo');
    // Onde a curva é mais larga: duas vezes na volta de baixo, duas na de cima.
    const ends = [0.22, 0.4, 0.55, 0.73].map((seconds) => play(Motion.Infinity, seconds).at(-1)).filter((frame) => frame !== undefined);
    expect(ends.map((frame) => `${height(frame)} ${side(frame)}`)).toEqual(['baixo esquerda', 'baixo direita', 'alto esquerda', 'alto direita']);

    const drawn = (play(Motion.Infinity, 0.95).at(-1)?.behind ?? []).map((glow) => glow.at);
    expect(spread(drawn.map((at) => at.y))).toBeGreaterThan(1.8 * spread(drawn.map((at) => at.x)));
    expect([...kinds(play(Motion.Infinity, 3))].sort()).toEqual(['spark', 'trail']);
  });

  it('depois do infinito, gira no meio soltando brilhos, e sossega', () => {
    const twirling = play(Motion.Infinity, 1.7).slice(-25);
    expect(twirling.every(({ at }) => Math.hypot(at.x - 180, at.y - 100) < 1)).toBe(true);
    expect(twirling.every((frame) => frame.behind.length === 0 && frame.front.length > 0)).toBe(true);
    expect(spread(twirling.map((frame) => frame.spin))).toBeGreaterThan(180);
    expect(play(Motion.Infinity, 3).at(-1)?.front).toEqual([]);
  });

  it('no teleporte, muda de lugar só quando não está em nenhum', () => {
    const frames = play(Motion.Teleport, 20);
    const jumps = frames.filter((frame, i) => i > 0 && Math.abs(frame.at.x - (frames[i - 1]?.at.x ?? 0)) > 30);
    expect(jumps.length).toBeGreaterThan(0);
    expect(jumps.every((frame) => frame.scale.y < 0.01)).toBe(true);
  });

  it('só os movimentos finitos terminam o desenho, no tempo que o domínio conta', () => {
    for (const name of Object.values(Motion)) {
      const motion = MOTIONS[name].create(seeded());
      const seconds = endsByItself(name) ? FINITE_SECONDS[name] : 20;
      const frames = Math.floor(seconds / DT) - 2;
      for (let i = 0; i < frames; i++) motion.advance(DT);
      expect(motion.finished).toBe(false);
      motion.advance(4 * DT);
      expect(motion.finished).toBe(endsByItself(name));
    }
  });

  it('parado, volta ao meio e termina', () => {
    const still = new Still(seeded()).startFrom({ x: 300, y: 40 });
    const frames = Array.from({ length: 120 }, () => still.advance(DT));
    expect(still.settled).toBe(true);
    expect(frames.at(-1)?.at.x).toBeCloseTo(180, 0);
  });
});
