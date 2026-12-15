import { DomainError, requiredText } from './domain-error';

export interface ReportProps {
  id: string;
  text: string;
  author: string;
  stars: number;
  /** Quando foi escrito (ISO 8601). A semente ainda não tem a data: fica null. */
  createdAt?: string | null;
}

/** Relato de alguém sobre um prato. */
export class Report {
  private constructor(
    readonly id: string,
    readonly text: string,
    readonly author: string,
    /** Estrelas que o relato recebeu da comunidade. */
    readonly stars: number,
    readonly createdAt: Date | null,
  ) {}

  static create(props: ReportProps): Report {
    if (!Number.isInteger(props.stars) || props.stars < 0) throw new DomainError(`estrelas inválidas no relato ${props.id}`);
    return new Report(
      requiredText(props.id, 'id do relato'),
      requiredText(props.text, 'texto do relato'),
      requiredText(props.author, 'autor do relato'),
      props.stars,
      parseDate(props.createdAt, props.id),
    );
  }

  /** A inicial do autor, para o avatar. */
  initial(): string {
    return this.author.charAt(0).toLocaleUpperCase('pt-BR');
  }
}

function parseDate(value: string | null | undefined, id: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new DomainError(`data inválida no relato ${id}`);
  return date;
}
