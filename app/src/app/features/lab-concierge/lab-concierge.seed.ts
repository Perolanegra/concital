import { BehaviorState } from '../../concierge/domain/behavior';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { ConciState } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';

export const LABELS: Readonly<Record<ConciState, string>> = {
  [ConciState.Resting]: 'Em repouso',
  [ConciState.Listening]: 'Ouvindo',
  [ConciState.Understanding]: 'Entendendo',
  [ConciState.Searching]: 'Procurando',
  [ConciState.Deciding]: 'Decidindo',
  [ConciState.Answering]: 'Respondendo',
  [ConciState.Doubting]: 'Em dúvida',
  [ConciState.Disagreeing]: 'Discordando',
  [ConciState.Empty]: 'Não encontrei nada',
};

export const LINES: Readonly<Record<ConciState, string>> = {
  [ConciState.Resting]: 'Onde comer hoje?',
  [ConciState.Listening]: 'Pode falar, estou ouvindo.',
  [ConciState.Understanding]: 'Lambreta, perto e sem fila. Entendi.',
  [ConciState.Searching]: 'Procurando entre os relatos de quem foi.',
  [ConciState.Deciding]: 'Ficaram dois. Escolhendo um.',
  [ConciState.Answering]: 'Vá de lambreta no Piauí.',
  [ConciState.Doubting]: 'Perto de onde você está ou de casa?',
  [ConciState.Disagreeing]: 'Hoje eu não iria nesse. Só aceita dinheiro.',
  [ConciState.Empty]: 'Ninguém contou sobre esse prato ainda.',
};

export const SHAPE_LABELS: Readonly<Record<Shape, string>> = {
  [Shape.Sun]: 'Sol',
  [Shape.Sun2d]: 'Anel de fogo',
  [Shape.Universe]: 'Universo',
  [Shape.Neutrons]: 'Nêutrons',
  [Shape.BlackHole]: 'Buraco negro',
  [Shape.PixelSunConfused]: 'Solzinho confuso',
  [Shape.PixelSunSad]: 'Solzinho triste',
};

export const SCENARIO_LABELS: Readonly<Record<Scenario, string>> = {
  [Scenario.Day]: 'Dia',
  [Scenario.Dusk]: 'Entardecer',
  [Scenario.Night]: 'Noite',
};

export const LOCK_LABELS = {
  none: 'Sem trava',
  motionEnd: 'Até o fim do movimento',
  flow: 'Até um fluxo',
} as const;

/** Por que uma escolha do montador não serve: a mesma regra da factory do app. */
export const PROBLEMS = {
  darkShape: 'Esta forma só aparece no escuro.',
  brightScenario: 'A forma escolhida só aparece no escuro.',
  endlessMotion: 'Só um movimento que termina sozinho trava até o fim.',
  noName: 'Dê um nome em camelCase, como calmDrift.',
  takenName: 'Já existe um compartilhável com esse nome.',
  noDescription: 'Diga em uma frase o que se vê.',
} as const;

export const COPY = {
  stories: 'Conversas',
  states: 'Estados',
  statesHint: 'Toque de novo no mesmo estado para ver outro exemplo dele, quando houver. Aqui ele se move mais do que nas telas, para dar para ver.',
  legend: 'Compartilháveis',
  legendHint: 'Tocar no nome mostra o Conci assim. O que alguma tela usa não se edita nem se apaga: crie outro e troque a tela para ele.',
  all: 'Todos',
  usedIn: 'Em uso em',
  unused: 'Nenhuma tela usa',
  edit: 'Editar',
  remove: 'Apagar',
  builder: 'Montar',
  builderHint: 'O Conci muda na hora. Com nome e descrição, sai a entrada pronta para o seed (behaviors.seed.ts), que muda por PR.',
  editing: 'Editando',
  newBehavior: 'Novo',
  state: 'Estado',
  shape: 'Forma',
  motion: 'Movimento',
  scenario: 'Cenário',
  lock: 'Trava',
  lockUntilEnd: 'Travar até o fim do movimento',
  name: 'Nome',
  description: 'Descrição',
  twin: 'Essa combinação já existe:',
  entry: 'Entrada para o seed',
  replaces: 'Substitui a entrada',
  removeEntry: 'Para apagar, tire do seed a entrada',
  saveDraft: 'Guardar rascunho',
  drafts: 'Rascunhos',
  draftsHint: 'Ficam neste navegador até entrarem no seed.',
  open: 'Abrir',
  discard: 'Descartar',
  candidates: 'Candidatos a compartilhar',
  candidatesHint: 'A mesma combinação criada na hora em mais de um arquivo (npm run behaviors).',
  noCandidates: 'Nenhuma combinação se repete hoje.',
  twins: 'Iguais a um compartilhável',
  twinsHint: 'Criados na hora com a combinação de um que já tem nome: troque pelo nome.',
  build: 'Montar com esta',
  use: 'Use',
} as const;

const sample = (state: ConciState, shape: Shape, motion: Motion, scenario: Scenario): BehaviorState => BehaviorState.create({ state, behavior: { shape, motion, scenario } });

/** Exemplos para ver cada estado aqui; tocar de novo no mesmo estado passa para o próximo. Nas telas, quem escolhe é quem chama. */
export const SAMPLES: Readonly<Record<ConciState, readonly [BehaviorState, ...BehaviorState[]]>> = {
  [ConciState.Resting]: [BEHAVIORS.calmDrift],
  [ConciState.Listening]: [sample(ConciState.Listening, Shape.Sun2d, Motion.Spring, Scenario.Day)],
  [ConciState.Understanding]: [sample(ConciState.Understanding, Shape.Universe, Motion.Spiral, Scenario.Dusk)],
  [ConciState.Searching]: [BEHAVIORS.cometSearch, sample(ConciState.Searching, Shape.Universe, Motion.Comet, Scenario.Night)],
  [ConciState.Deciding]: [sample(ConciState.Deciding, Shape.BlackHole, Motion.Leap, Scenario.Night), sample(ConciState.Deciding, Shape.Neutrons, Motion.Leap, Scenario.Night)],
  [ConciState.Answering]: [sample(ConciState.Answering, Shape.Sun2d, Motion.Hop, Scenario.Day), sample(ConciState.Answering, Shape.Sun, Motion.ShootingStar, Scenario.Day)],
  [ConciState.Doubting]: [sample(ConciState.Doubting, Shape.PixelSunConfused, Motion.Roll, Scenario.Dusk)],
  [ConciState.Disagreeing]: [sample(ConciState.Disagreeing, Shape.BlackHole, Motion.Teleport, Scenario.Night)],
  [ConciState.Empty]: [BEHAVIORS.fallingLeaf],
};

export interface Story {
  readonly name: string;
  /** Os passos, como a API os mandaria, e quanto cada um dura. */
  readonly steps: readonly (readonly [state: ConciState, ms: number])[];
}

const OPENING: Story['steps'] = [
  [ConciState.Listening, 3500],
  [ConciState.Understanding, 4500],
  [ConciState.Searching, 6000],
];
const ENDING: Story['steps'] = [
  [ConciState.Answering, 5000],
  [ConciState.Resting, 0],
];

export const STORIES: readonly Story[] = [
  { name: 'Ele encontra', steps: [...OPENING, [ConciState.Deciding, 5000], ...ENDING] },
  { name: 'Ele pergunta', steps: [...OPENING, [ConciState.Doubting, 4500], [ConciState.Listening, 3500], [ConciState.Deciding, 5000], ...ENDING] },
  { name: 'Ele discorda', steps: [...OPENING, [ConciState.Disagreeing, 5000], ...ENDING] },
  { name: 'Ele não acha', steps: [...OPENING, [ConciState.Empty, 5000], [ConciState.Resting, 0]] },
];
