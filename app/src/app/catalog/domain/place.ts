import { optionalText, requiredText } from './domain-error';

export interface PlaceProps {
  id: string;
  name: string;
  aliases: readonly string[];
  neighborhood: string | null;
  address: string | null;
  payment: string | null;
  goodToKnow: string | null;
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
    );
  }
}
