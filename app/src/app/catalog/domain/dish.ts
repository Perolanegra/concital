import { optionalText, requiredText } from '../../shared/domain-error';
import { type Rating, ratingOf } from './rating';
import type { Report } from './report';

/** Como o painel de relatos ordena a lista. */
export type ReportOrder = 'stars' | 'recent';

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

  /** A nota média do prato. */
  rating(): Rating | null {
    return ratingOf(this.reports);
  }

  /** O relato que aparece no card: o com mais estrelas (o primeiro, no empate). */
  topReport(): Report | null {
    return this.reports.reduce<Report | null>((best, r) => (!best || r.stars > best.stars ? r : best), null);
  }

  /**
   * Os relatos na ordem pedida. "stars": do que tem mais estrelas ao que tem menos. "recent": do mais novo ao
   * mais antigo; sem data, vai para o fim. No empate, fica a ordem do catálogo.
   */
  reportsBy(order: ReportOrder): readonly Report[] {
    const byStars = (a: Report, b: Report): number => b.stars - a.stars;
    const byDate = (a: Report, b: Report): number => {
      if (!a.createdAt || !b.createdAt) return Number(!a.createdAt) - Number(!b.createdAt);
      return b.createdAt.getTime() - a.createdAt.getTime();
    };
    return [...this.reports].sort(order === 'stars' ? byStars : byDate);
  }
}
