import type { ExperienceKind, ReportStep } from '../../community/domain/new-report';

/** O que o Conci pergunta em cada passo do relato. */
export const QUESTIONS: Readonly<Record<ReportStep, string>> = {
  place: 'Me conta: onde foi?',
  neighborhood: 'Em que bairro?',
  experience: 'Que tipo de experiência foi?',
  story: 'Conte sua experiência',
  rating: 'Agora é hora de avaliar',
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
