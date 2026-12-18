// npm run test:scripts — o índice de uso dos comportamentos do Conci.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { TARGET, current, render, scan } from './behavior-usage.mjs';

const create = (shape) =>
  `BehaviorState.create({ state: ConciState.Listening, behavior: { shape: Shape.${shape}, motion: Motion.Spring, scenario: Scenario.Day } })`;

test('onde cada compartilhável é usado; o seed e o lab não contam', () => {
  const { used } = scan([
    { path: 'concierge/domain/behaviors.seed.ts', text: 'BEHAVIORS.calmDrift' },
    { path: 'features/lab-concierge/lab-concierge-page.ts', text: 'BEHAVIORS.calmDrift' },
    { path: 'features/busca/search.facade.ts', text: 'BEHAVIORS.calmDrift; BEHAVIORS.fallingLeaf; BEHAVIORS.calmDrift' },
    { path: 'features/concierge/home.facade.ts', text: 'BEHAVIORS.calmDrift' },
  ]);
  assert.deepEqual(used, [
    { name: 'calmDrift', places: ['features/busca/search.facade.ts', 'features/concierge/home.facade.ts'] },
    { name: 'fallingLeaf', places: ['features/busca/search.facade.ts'] },
  ]);
});

test('as combinações criadas na hora, agrupadas, mesmo quebradas em linhas', () => {
  const { created } = scan([
    { path: 'a.ts', text: create('Sun2d') },
    { path: 'b.ts', text: create('Sun2d').replaceAll(', ', ',\n    ') },
    { path: 'c.ts', text: create('Sun') },
    { path: 'd.ts', text: 'BehaviorState.create({ state, behavior: { shape, motion: Motion.Still, scenario } })' },
  ]);
  assert.deepEqual(created, [
    { state: 'Listening', shape: 'Sun', motion: 'Spring', scenario: 'Day', places: ['c.ts'] },
    { state: 'Listening', shape: 'Sun2d', motion: 'Spring', scenario: 'Day', places: ['a.ts', 'b.ts'] },
  ]);
});

test('o arquivo gerado usa os nomes tipados, não texto solto', () => {
  const ts = render({ used: [{ name: 'calmDrift', places: ['x.ts'] }], created: [{ state: 'Listening', shape: 'Sun2d', motion: 'Spring', scenario: 'Day', places: ['a.ts'] }] });
  assert.match(ts, /calmDrift: \['x\.ts'\]/);
  assert.match(ts, /state: ConciState\.Listening, shape: Shape\.Sun2d, motion: Motion\.Spring, scenario: Scenario\.Day/);
});

test('o índice gravado está em dia com o código (rode `npm run behaviors`)', () => {
  const saved = readFileSync(fileURLToPath(new URL(`../src/app/${TARGET}`, import.meta.url)), 'utf8');
  assert.equal(saved, current());
});
