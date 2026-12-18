import type { ExperienceKind, ReportStep } from '../../community/domain/new-report';
import { BehaviorState } from '../../concierge/domain/behavior';
import { ConciState } from '../../concierge/domain/conci-state';
import { LockUntil } from '../../concierge/domain/lock';
import { Motion } from '../../concierge/domain/motion';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';

const still = (state: ConciState, shape: Shape, scenario: Scenario = Scenario.Day): BehaviorState =>
  BehaviorState.create({ state, behavior: { shape, motion: Motion.Still, scenario } });

/** Como o Conci está em cada momento do relato. Aqui ele fica parado, do tamanho da tela: só sai dela no infinito. */
export const CONCI = {
  resting: still(ConciState.Resting, Shape.Sun),
  listening: still(ConciState.Listening, Shape.Sun2d),
  replying: still(ConciState.Answering, Shape.Sun2d),
  publishing: still(ConciState.Searching, Shape.Neutrons, Scenario.Night),
  doubting: still(ConciState.Doubting, Shape.PixelSunConfused, Scenario.Dusk),
  /**
   * Depois da primeira resposta, ele desenha o infinito com a própria luz e volta. É o sol do começo ao fim, e nada o
   * interrompe até o desenho acabar.
   */
  infinity: BehaviorState.create({
    state: ConciState.Resting,
    behavior: { shape: Shape.Sun, motion: Motion.Infinity, scenario: Scenario.Day },
    lock: { until: LockUntil.MotionEnd },
  }),
} as const satisfies Record<string, BehaviorState>;

/** O que o Conci pergunta em cada passo do relato. */
export const QUESTIONS: Readonly<Record<ReportStep, string>> = {
  place: 'Me conta: onde foi?',
  neighborhood: 'Em que bairro?',
  experience: 'Que tipo de experiência foi?',
  dish: 'Qual foi o prato?',
  price: 'Quanto custou?',
  story: 'Conte sua experiência',
  rating: 'Agora é hora de avaliar',
};

/** Como ele abre a conversa. A quebra de linha é da fala: ela encolhe inteira, sem mudar as linhas. */
export const GREETING = 'E aí, qual\no relato de hoje?';

/** O que ele diz para puxar conversa enquanto a pessoa não começa, uma frase por vez. Até umas 90 letras, para caber nele. */
export const MUSINGS: readonly string[] = [
  'Tem algum relato daquela experiência inenarrável? Ou melhor, narrável até demais?',
  'Sabe aquele prato que você defende em mesa de bar? Defende aqui também.',
  'Quem come e não conta deixa o próximo pedir errado.',
  'Teve fila? Então me diz se valeu a espera.',
  'Se foi ruim, conta também. Alguém vai lhe agradecer.',
  'Aquele lugar que você só fala para os íntimos: já somos íntimos?',
];

/** Depois destas respostas, ele cruza a tela antes de falar, e é o sol do começo ao fim. É só na primeira, para não cansar. */
export const CROSSES: Readonly<Partial<Record<ReportStep, boolean>>> = { place: true };

/** O que ele diz ao receber cada resposta, antes da próxima pergunta. Serve para experiência boa e ruim. */
export const REACTIONS: Readonly<Record<ReportStep, string>> = {
  place: 'Legal.\nQuero saber.',
  neighborhood: 'Certo.',
  experience: 'Anotei.',
  dish: 'Guardei aqui.',
  price: 'Entendi.',
  story: 'Obrigado por contar.',
  rating: '',
};

export interface ExperienceOption {
  readonly kind: ExperienceKind;
  readonly label: string;
}

export const EXPERIENCES: Readonly<Record<ExperienceKind, ExperienceOption>> = {
  food: { kind: 'food', label: 'Gastronômica' },
  service: { kind: 'service', label: 'Serviço' },
  custom: { kind: 'custom', label: 'Personalizada' },
};

/** Quando o nome parece com um cadastro que já existe. */
export const SIMILAR = {
  place: { question: 'É algum destes lugares?', other: 'Não, é outro lugar' },
  dish: { question: 'É algum destes pratos?', other: 'Não, é outro prato' },
} as const;

export const PUBLISH_FAILED = 'Não deu para publicar agora. Seu texto continua aqui: tente de novo em instantes.';
