import { optionalText, requiredText } from '../../shared/domain-error';
import { matchesWords } from '../../shared/plain-text';
import { type Rating, ratingOf } from './rating';
import type { Report } from './report';

export interface PlaceProps {
  id: string;
  name: string;
  aliases: readonly string[];
  neighborhood: string | null;
  address: string | null;
  payment: string | null;
  goodToKnow: string | null;
  reports?: readonly Report[];
}

/** Um lugar de Salvador. O que ainda não se sabe fica null. */
export class Place {
  private constructor(
    readonly id: string,
    readonly name: string,
    /** Outros nomes pelos quais o lugar é conhecido (ex.: Bar do Ney). */
    readonly aliases: readonly string[],
    readonly neighborhood: string | null,
    readonly address: string | null,
    /** Formas de pagamento aceitas. */
    readonly payment: string | null,
    /** O que pode estragar a ida (ex.: só Pix e dinheiro): aparece no card. */
    readonly goodToKnow: string | null,
    /** Os relatos só do lugar, sem prato, do mais antigo ao mais novo. */
    readonly reports: readonly Report[],
  ) {}

  static create(props: PlaceProps): Place {
    return new Place(
      requiredText(props.id, 'id do lugar'),
      requiredText(props.name, 'nome do lugar'),
      props.aliases.map((a) => a.trim()).filter(Boolean),
      optionalText(props.neighborhood),
      optionalText(props.address),
      optionalText(props.payment),
      optionalText(props.goodToKnow),
      [...(props.reports ?? [])],
    );
  }

  /** A nota média do lugar, só dos relatos sobre ele. */
  rating(): Rating | null {
    return ratingOf(this.reports);
  }

  /** O que a pessoa digitou pode ser este lugar, pelo nome ou por um apelido. */
  matches(query: string): boolean {
    return [this.name, ...this.aliases].some((name) => matchesWords(name, query));
  }
}
