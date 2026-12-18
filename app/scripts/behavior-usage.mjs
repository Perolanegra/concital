// Índice de uso dos comportamentos do Conci (docs/plano-comportamento-do-conci.md, seção 4):
// src/app/**/*.ts → src/app/features/lab-concierge/behavior-usage.generated.ts
//   npm run behaviors
// Acha onde cada compartilhável (BEHAVIORS.nome) é usado e os BehaviorStates criados na hora com nomes literais
// (BehaviorState.create({ state: ConciState.X, behavior: { shape: Shape.Y, motion: Motion.Z, scenario: Scenario.W } })).
// O lab tira daí os candidatos a compartilhar (a mesma combinação em dois arquivos ou mais) e os gêmeos do seed.
// O que é montado por uma função (o `still` do relato, o `sample` do lab) não é lido: os valores só existem ao rodar.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const APP = here('../src/app');
const SEED = 'concierge/domain/behaviors.seed.ts';
export const TARGET = 'features/lab-concierge/behavior-usage.generated.ts';
/** O lab mostra e mexe em tudo: usar lá não conta como uso. */
const IGNORED = ['features/lab-concierge/'];

const USE = /BEHAVIORS\.(\w+)/g;
const CREATE =
  /BehaviorState\.create\(\{\s*state:\s*ConciState\.(\w+),\s*behavior:\s*\{\s*shape:\s*Shape\.(\w+),\s*motion:\s*Motion\.(\w+),\s*scenario:\s*Scenario\.(\w+)\s*\}/g;

const sorted = (set) => [...set].sort();

/**
 * files: [{ path, text }], com o caminho relativo a src/app. Devolve onde cada compartilhável é usado e cada combinação
 * criada na hora, com os arquivos. Quem compara com o seed (candidatos e gêmeos) é o lab, com a mesma factory do app.
 */
export function scan(files) {
  const used = new Map();
  const created = new Map();
  for (const { path, text } of files) {
    if (path === SEED || IGNORED.some((dir) => path.startsWith(dir))) continue;
    for (const [, name] of text.matchAll(USE)) used.set(name, (used.get(name) ?? new Set()).add(path));
    for (const [, state, shape, motion, scenario] of text.matchAll(CREATE)) {
      const key = `${state}.${shape}.${motion}.${scenario}`;
      const entry = created.get(key) ?? { state, shape, motion, scenario, places: new Set() };
      entry.places.add(path);
      created.set(key, entry);
    }
  }
  return {
    used: [...used].sort(([a], [b]) => a.localeCompare(b)).map(([name, places]) => ({ name, places: sorted(places) })),
    created: [...created].sort(([a], [b]) => a.localeCompare(b)).map(([, e]) => ({ ...e, places: sorted(e.places) })),
  };
}

const list = (places) => `[${places.map((p) => `'${p}'`).join(', ')}]`;

export function render({ used, created }) {
  const enums = created.length
    ? [
        "import { ConciState } from '../../concierge/domain/conci-state';",
        "import { Motion } from '../../concierge/domain/motion';",
        "import { Scenario } from '../../concierge/domain/scenario';",
        "import { Shape } from '../../concierge/domain/shape';",
      ]
    : [];
  return [
    '// Gerado por `npm run behaviors` (app/scripts/behavior-usage.mjs). Não edite à mão.',
    ...enums,
    "import type { BehaviorUsage } from './behavior-usage';",
    '',
    'export const BEHAVIOR_USAGE: BehaviorUsage = {',
    '  used: {',
    ...used.map(({ name, places }) => `    ${name}: ${list(places)},`),
    '  },',
    '  created: [',
    ...created.map(
      (c) => `    { state: ConciState.${c.state}, shape: Shape.${c.shape}, motion: Motion.${c.motion}, scenario: Scenario.${c.scenario}, places: ${list(c.places)} },`,
    ),
    '  ],',
    '};',
    '',
  ].join('\n');
}

function read(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return read(full);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [{ path: relative(APP, full), text: readFileSync(full, 'utf8') }] : [];
  });
}

/** O índice do código de agora, pronto para gravar. */
export const current = () => render(scan(read(APP)));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(join(APP, TARGET), current());
  console.log(`behaviors: ${TARGET}`);
}
