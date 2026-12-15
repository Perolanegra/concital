import { optionalText, requiredText } from './domain-error';
import type { Report } from './report';

export interface DishProps {
  id: string;
  name: string;
  placeId: string;
  signature: boolean;
  priceApprox: string | null;
  portion: string | null;
  tags: readonly string[];
  listIds: readonly string[];
  reports: readonly Report[];
}

/** Um prato, sempre de um lugar. Os relatos ficam pendurados nele. */
export class Dish {
  private constructor(
    readonly id: string,
    readonly name: string,
    readonly placeId: string,
    /** Carro-chefe da casa. */
    readonly signature: boolean,
    readonly priceApprox: string | null,
    /** Ex.: serve dois. */
    readonly portion: string | null,
    readonly tags: readonly string[],
    readonly listIds: readonly string[],
    readonly reports: readonly Report[],
  ) {}

  static create(props: DishProps): Dish {
    return new Dish(
      requiredText(props.id, 'id do prato'),
      requiredText(props.name, 'nome do prato'),
      requiredText(props.placeId, 'lugar do prato'),
      props.signature,
      optionalText(props.priceApprox),
      optionalText(props.portion),
      [...props.tags],
      [...props.listIds],
      [...props.reports],
    );
  }

  /** O relato que aparece no card: o com mais estrelas (o primeiro, no empate). */
  topReport(): Report | null {
    return this.reports.reduce<Report | null>((best, r) => (!best || r.stars > best.stars ? r : best), null);
  }
}
