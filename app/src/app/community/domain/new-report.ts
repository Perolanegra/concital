import { DomainError, optionalText, requiredText } from '../../shared/domain-error';

/** Um cadastro que já existe, ou um novo que o relato vai criar. */
export type Subject = { readonly kind: 'known'; readonly id: string } | { readonly kind: 'new'; readonly name: string };

export interface NewReportProps {
  place: Subject | null;
  /** Só vale para lugar novo. */
  neighborhood: string;
  /** null: o relato é só do lugar. */
  dish: Subject | null;
  text: string;
  /** 1 a 5; null enquanto a pessoa não escolhe. */
  rating: number | null;
  /** Como a pessoa digitou (ex.: "59,90"); vazio se não informou. */
  price: string;
}

/** Um relato pronto para publicar. As mensagens de erro são para a pessoa. */
export class NewReport {
  private constructor(
    readonly place: Subject,
    readonly neighborhood: string | null,
    readonly dish: Subject | null,
    readonly text: string,
    readonly rating: number,
    readonly priceCents: number | null,
  ) {}

  static create(props: NewReportProps): NewReport {
    if (!props.place) throw new DomainError('Diga em que lugar foi.');
    if (props.rating === null) throw new DomainError('Dê uma nota de 1 a 5.');
    if (!props.text.trim()) throw new DomainError('Conte como foi, nem que seja numa frase.');
    return new NewReport(
      props.place,
      props.place.kind === 'new' ? optionalText(props.neighborhood) : null,
      props.dish,
      requiredText(props.text, 'relato'),
      props.rating,
      props.dish ? parsePrice(props.price) : null,
    );
  }
}

/** "59,90", "R$ 60" ou "1.200" em centavos; vazio é null. */
export function parsePrice(text: string): number | null {
  const clean = text.replace(/R\$|\s/g, '');
  if (!clean) return null;
  const match = /^(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:[,.](\d{1,2}))?$/.exec(clean);
  const cents = match ? Number(match[1]?.replaceAll('.', '')) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : 0;
  if (cents < 1 || cents > 1_000_000) throw new DomainError('Confira o preço. Ex.: 59,90');
  return cents;
}
