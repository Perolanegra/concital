import type { BehaviorName } from '../../concierge/domain/behaviors.seed';
import type { ConciState } from '../../concierge/domain/conci-state';
import type { Motion } from '../../concierge/domain/motion';
import type { Scenario } from '../../concierge/domain/scenario';
import type { Shape } from '../../concierge/domain/shape';

/** Uma combinação criada na hora no código, com os arquivos onde aparece. */
export interface CreatedCombo {
  readonly state: ConciState;
  readonly shape: Shape;
  readonly motion: Motion;
  readonly scenario: Scenario;
  readonly places: readonly string[];
}

/** O que `npm run behaviors` acha no código (behavior-usage.generated.ts). */
export interface BehaviorUsage {
  /** Onde cada compartilhável é usado, fora do seed e do lab. */
  readonly used: Readonly<Partial<Record<BehaviorName, readonly string[]>>>;
  readonly created: readonly CreatedCombo[];
}
