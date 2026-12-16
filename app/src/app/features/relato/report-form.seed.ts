import type { ExperienceKind, ReportStep } from '../../community/domain/new-report';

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

/** Como ele abre a conversa, com o nome de quem já entrou. */
export const OPENING = { named: 'Oi, {name}.\nQual é o relato de hoje?', plain: 'Oi.\nQual é o relato de hoje?' } as const;

/** O que ele diz ao receber cada resposta, antes da próxima pergunta. Serve para experiência boa e ruim. */
export const REACTIONS: Readonly<Record<ReportStep, string>> = {
  place: 'Legal. Quero saber.',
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
