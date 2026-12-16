import { plainText } from '../../shared/plain-text';
import type { Place } from './place';
import type { Report } from './report';

/** Onde foi a experiência: o bairro que o relato diz ou, sem ele, o do lugar. */
export function neighborhoodOf(report: Report, place: Place): string | null {
  return report.neighborhood ?? place.neighborhood;
}

/** Os bairros de um lugar: o do cadastro e os dos relatos, sem repetir ("pituba" e "Pituba" são o mesmo). */
export function neighborhoodsOf(place: Place, reports: readonly Report[]): readonly string[] {
  const names = [place.neighborhood, ...reports.map((r) => r.neighborhood)].filter((n) => n !== null);
  return names.filter((name, i) => names.findIndex((n) => plainText(n) === plainText(name)) === i);
}
