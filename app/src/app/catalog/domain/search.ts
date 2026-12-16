import { matchesWords, plainText, wordsOf } from '../../shared/plain-text';
import type { Catalog, DishAtPlace } from './catalog';
import type { DishList } from './dish-list';
import { neighborhoodOf, neighborhoodsOf } from './neighborhood';
import type { Place } from './place';
import type { Report } from './report';

interface Found {
  readonly dish: DishAtPlace;
  readonly place: { readonly place: Place };
  readonly list: { readonly list: DishList };
  /** dish é null quando o relato é só do lugar. */
  readonly report: { readonly report: Report; readonly dish: DishAtPlace['dish'] | null; readonly place: Place };
}

export type SearchKind = keyof Found;
/** O que a busca acha. Cada tipo tem a própria tela. */
export type SearchResult<K extends SearchKind = SearchKind> = { [P in K]: { readonly kind: P } & Found[P] }[K];

interface Candidate {
  readonly result: SearchResult;
  /** O que aparece em destaque no resultado. */
  readonly title: string;
  /** O resto em que também vale procurar. */
  readonly rest: readonly (string | null)[];
}

/**
 * Procura por trecho, sem acento nem maiúscula, com as palavras em qualquer ordem ("lambreta piaui"). Primeiro vem o
 * que se chama exatamente assim; em seguida, o que tem a busca no título; depois, se a busca é um bairro, as
 * experiências de lá; por fim, o que a tem em volta (o lugar de um prato, o bairro, o autor). Em cada parte, o prato
 * vem antes do lugar, e listas e relatos fecham.
 */
export function searchCatalog(catalog: Catalog, query: string): readonly SearchResult[] {
  const words = wordsOf(query);
  if (!words.length) return [];
  const found = candidates(catalog).filter((c) => matchesWords([c.title, ...c.rest].join(' '), query));
  const rank = ({ title, result }: Candidate): number => {
    const plain = plainText(title);
    if (plain === words.join(' ')) return 0;
    if (words.some((word) => plain.includes(word))) return 1;
    return result.kind === 'report' && matchesWords(neighborhoodOf(result.report, result.place) ?? '', query) ? 2 : 3;
  };
  return [...found].sort((a, b) => rank(a) - rank(b)).map((c) => c.result);
}

function candidates(catalog: Catalog): readonly Candidate[] {
  const { items, places, lists } = catalog;
  return [
    ...items.map(({ dish, place }) => ({
      result: { kind: 'dish' as const, dish, place },
      title: dish.name,
      rest: [...dish.tags, place.name, ...place.aliases, ...neighborhoodsOf(place, dish.reports)],
    })),
    ...places.map((place) => ({
      result: { kind: 'place' as const, place },
      title: place.name,
      rest: [...place.aliases, ...neighborhoodsOf(place, catalog.reportsAt(place)), place.address],
    })),
    ...lists.map((list) => ({ result: { kind: 'list' as const, list }, title: list.name, rest: [list.description] })),
    ...items.flatMap(({ dish, place }) =>
      dish.reports.map((report) => ({
        result: { kind: 'report' as const, report, dish, place },
        title: report.text,
        rest: [report.author, neighborhoodOf(report, place)],
      })),
    ),
    ...places.flatMap((place) =>
      place.reports.map((report) => ({
        result: { kind: 'report' as const, report, dish: null, place },
        title: report.text,
        rest: [report.author, neighborhoodOf(report, place)],
      })),
    ),
  ];
}
