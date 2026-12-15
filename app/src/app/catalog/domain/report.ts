import { DomainError, requiredText } from './domain-error';

export interface ReportProps {
  id: string;
  text: string;
  author: string;
  stars: number;
}

/** Relato de alguém sobre um prato. */
export class Report {
  private constructor(
    readonly id: string,
    readonly text: string,
    readonly author: string,
    readonly stars: number,
  ) {}

  static create(props: ReportProps): Report {
    if (!Number.isInteger(props.stars) || props.stars < 0) throw new DomainError(`estrelas inválidas no relato ${props.id}`);
    return new Report(requiredText(props.id, 'id do relato'), requiredText(props.text, 'texto do relato'), requiredText(props.author, 'autor do relato'), props.stars);
  }
}
