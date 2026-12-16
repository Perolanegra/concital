import { DomainError, optionalText, requiredText } from '../../shared/domain-error';

/** Um cadastro que já existe, ou um novo que o relato vai criar. */
export type Subject = { readonly kind: 'known'; readonly id: string } | { readonly kind: 'new'; readonly name: string };

/** Gastronômica (sempre de um prato), serviço ou personalizada. */
export type ExperienceKind = 'food' | 'service' | 'custom';

export interface NewReportProps {
  place: Subject | null;
  /** Onde foi a experiência; vazio se a pessoa não disse. */
  neighborhood: string;
  /** null enquanto a pessoa não escolhe. */
  experience: ExperienceKind | null;
  /** Só vale na experiência gastronômica. */
  dish: Subject | null;
  /** Como a pessoa digitou (ex.: "59,90"); vazio se não informou. Só vale na experiência gastronômica. */
  price: string;
  text: string;
  /** 1 a 5; null enquanto a pessoa não escolhe. */
  rating: number | null;
}

/** As perguntas do relato, na ordem em que são feitas. */
export const REPORT_STEPS = ['place', 'neighborhood', 'experience', 'dish', 'price', 'story', 'rating'] as const;
export type ReportStep = (typeof REPORT_STEPS)[number];

const PROBLEMS: Readonly<Record<ReportStep, (props: NewReportProps) => string | null>> = {
  place: ({ place }) => (place ? null : 'Diga em que lugar foi.'),
  neighborhood: () => null,
  experience: ({ experience }) => (experience ? null : 'Escolha o tipo da experiência.'),
  dish: ({ experience, dish }) => (experience !== 'food' || dish ? null : 'Diga qual foi o prato.'),
  price: ({ experience, price }) => (experience === 'food' && parsePrice(price) === 'invalid' ? 'Confira o valor. Ex.: 59,90' : null),
  story: ({ text }) => (text.trim() ? null : 'Conte como foi, nem que seja numa frase.'),
  rating: ({ rating }) => (rating === null ? 'Dê uma nota de 1 a 5.' : null),
};

/** O que falta responder numa pergunta, dito para a pessoa; null quando está tudo certo. */
export const problemIn = (step: ReportStep, props: NewReportProps): string | null => PROBLEMS[step](props);

/** Um relato pronto para publicar. As mensagens de erro são para a pessoa. */
export class NewReport {
  private constructor(
    readonly place: Subject,
    readonly neighborhood: string | null,
    readonly experience: ExperienceKind,
    readonly dish: Subject | null,
    readonly text: string,
    readonly rating: number,
    readonly priceCents: number | null,
  ) {}

  static create(props: NewReportProps): NewReport {
    const problem = REPORT_STEPS.map((step) => problemIn(step, props)).find((p) => p !== null);
    const { place, experience, rating } = props;
    if (problem || !place || !experience || rating === null) throw new DomainError(problem ?? 'relato incompleto');
    const food = experience === 'food';
    const price = food ? parsePrice(props.price) : null;
    return new NewReport(
      place,
      optionalText(props.neighborhood),
      experience,
      food ? props.dish : null,
      requiredText(props.text, 'relato'),
      rating,
      price === 'invalid' ? null : price,
    );
  }
}

/** "59,90", "R$ 60" ou "1.200" em centavos; vazio é null. */
export function parsePrice(text: string): number | null | 'invalid' {
  const clean = text.replace(/R\$|\s/g, '');
  if (!clean) return null;
  const match = /^(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:[,.](\d{1,2}))?$/.exec(clean);
  const cents = match ? Number(match[1]?.replaceAll('.', '')) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : 0;
  return cents < 1 || cents > 1_000_000 ? 'invalid' : cents;
}
