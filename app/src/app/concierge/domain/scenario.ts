/** O ambiente em volta do Conci. */
export const Scenario = {
  Day: 'day',
  Dusk: 'dusk',
  Night: 'night',
} as const;

export type Scenario = (typeof Scenario)[keyof typeof Scenario];

interface ScenarioRule {
  /** O quanto a tela escurece. É 0 ou pelo menos 0,82: no meio do caminho, nenhum texto teria contraste. */
  readonly veil: number;
}

export const SCENARIOS: Readonly<Record<Scenario, ScenarioRule>> = {
  [Scenario.Day]: { veil: 0 },
  [Scenario.Dusk]: { veil: 0.82 },
  [Scenario.Night]: { veil: 0.96 },
};

export const isDark = (scenario: Scenario): boolean => SCENARIOS[scenario].veil > 0;
