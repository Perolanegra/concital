import type { Catalog } from '../../catalog/domain/catalog';
import { neighborhoodOf, neighborhoodsOf } from '../../catalog/domain/neighborhood';
import type { SearchResult } from '../../catalog/domain/search';
import { type TextPart, splitMatches } from '../../shared/plain-text';

/** Um resultado como aparece na lista: o nome, o que é e onde fica, e mais um dado. E a tela que ele abre. */
export interface SearchRow {
  readonly key: string;
  readonly kind: SearchResult['kind'];
  readonly title: readonly TextPart[];
  readonly where: string;
  readonly more: string;
  readonly path: readonly string[];
  readonly params?: Readonly<Record<string, string>>;
}

const NAMES = new Intl.ListFormat('pt-BR');
/** Quanto do relato aparece antes do trecho achado, para ele não ficar escondido no fim da linha. */
const LEAD = 12;

const join = (...parts: readonly (string | null | undefined | false)[]): string => parts.filter(Boolean).join(' · ');
const dishCount = (n: number): string => (n === 1 ? '1 prato' : `${n} pratos`);

export function toRow(result: SearchResult, query: string, catalog: Pick<Catalog, 'dishesOf' | 'itemsOf' | 'reportsAt'>): SearchRow {
  switch (result.kind) {
    case 'dish': {
      const { dish, place } = result;
      const top = dish.topReport();
      return {
        key: `dish-${dish.id}`,
        kind: 'dish',
        title: splitMatches(dish.name, query),
        where: join('Prato', [place.name, ...neighborhoodsOf(place, dish.reports)].join(', ')),
        more: join(dish.signature && 'Carro-chefe', top && `“${top.text}”`),
        path: ['/prato', dish.id],
      };
    }
    case 'place': {
      const { place } = result;
      const dishes = catalog.dishesOf(place.id);
      const signature = dishes.find((d) => d.signature);
      return {
        key: `place-${place.id}`,
        kind: 'place',
        title: splitMatches(place.name, query),
        where: join('Lugar', neighborhoodsOf(place, catalog.reportsAt(place)).join(', ')),
        more: join(dishes.length > 0 && dishCount(dishes.length), signature && `carro-chefe: ${signature.name}`),
        path: ['/lugar', place.id],
      };
    }
    case 'list': {
      const items = catalog.itemsOf(result.list);
      return {
        key: `list-${result.list.id}`,
        kind: 'list',
        title: splitMatches(result.list.name, query),
        where: 'Lista',
        more: join(dishCount(items.length), NAMES.format(new Set(items.map((i) => i.place.name)))),
        path: ['/lista', result.list.id],
      };
    }
    case 'report': {
      const { report, dish, place } = result;
      return {
        key: `report-${report.id}`,
        kind: 'report',
        title: excerpt(splitMatches(`“${report.text}”`, query)),
        where: join('Relato', [dish?.name, place.name, neighborhoodOf(report, place)].filter(Boolean).join(', ')),
        more: `Por ${report.author}`,
        path: dish ? ['/prato', dish.id] : ['/lugar', place.id],
        ...(dish && { params: { relatos: '' } }),
      };
    }
  }
}

/** Se o trecho achado está longe do começo, corta o que vem antes, numa palavra inteira. */
function excerpt(parts: readonly TextPart[]): readonly TextPart[] {
  const [first, ...rest] = parts;
  if (!first || first.match || !rest.length || first.text.length <= LEAD * 2) return parts;
  const tail = first.text.slice(-LEAD);
  return [{ text: `“…${tail.slice(tail.indexOf(' ') + 1)}`, match: false }, ...rest];
}
