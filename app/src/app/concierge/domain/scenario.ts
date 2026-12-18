/** O ambiente em volta do Conci. */
export const Scenario = {
  Day: 'day',
  Dusk: 'dusk',
  Night: 'night',
} as const;

export type Scenario = (typeof Scenario)[keyof typeof Scenario];

interface ScenarioRule {
  /** A tela escurece e o texto passa para o claro. O quanto escurece, e cada cor, ficam em `theme/scenario.scss`. */
  readonly dark: boolean;
}

export const SCENARIOS: Readonly<Record<Scenario, ScenarioRule>> = {
  [Scenario.Day]: { dark: false },
  [Scenario.Dusk]: { dark: true },
  [Scenario.Night]: { dark: true },
};

export const isDark = (scenario: Scenario): boolean => SCENARIOS[scenario].dark;
