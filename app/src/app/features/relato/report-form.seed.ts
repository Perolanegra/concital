import type { ExperienceKind, ReportStep } from '../../community/domain/new-report';
import type { ConciergeMotion } from '../../shared/ui/concierge-movimento/motions/motions';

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

/** Como o Conci passeia atrás de cada pergunta. Nas que não estão aqui, ele fica parado: o passeio é para ser notado. */
export const STEP_MOTIONS: Readonly<Partial<Record<ReportStep, ConciergeMotion>>> = {
  place: 'comet', // corre a cidade à procura do lugar
  experience: 'hop', // pula de uma opção para a outra
  dish: 'spiral', // ronda o prato
  story: 'drift', // só flutua: é hora de escutar
  rating: 'shooting-star', // por causa das estrelas da nota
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
