// Gerado por `npm run behaviors` (app/scripts/behavior-usage.mjs). Não edite à mão.
import { ConciState } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';
import type { BehaviorUsage } from './behavior-usage';

export const BEHAVIOR_USAGE: BehaviorUsage = {
  used: {
    calmDrift: ['concierge/application/concierge.facade.ts', 'features/busca/search.facade.ts', 'features/concierge/home.facade.ts'],
    cometSearch: ['concierge/domain/guide.seed.ts', 'features/busca/search.facade.ts', 'features/concierge/home.facade.ts'],
    fallingLeaf: ['concierge/domain/guide.seed.ts', 'features/busca/search.facade.ts', 'features/concierge/home.facade.ts'],
  },
  created: [
    { state: ConciState.Answering, shape: Shape.Sun2d, motion: Motion.Hop, scenario: Scenario.Day, places: ['concierge/domain/guide.seed.ts'] },
    { state: ConciState.Listening, shape: Shape.Sun2d, motion: Motion.Spring, scenario: Scenario.Day, places: ['features/busca/search.facade.ts'] },
    { state: ConciState.Resting, shape: Shape.Sun, motion: Motion.Infinity, scenario: Scenario.Day, places: ['features/relato/report-form.seed.ts'] },
  ],
};
