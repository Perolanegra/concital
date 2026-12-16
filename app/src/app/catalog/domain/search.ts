import { matchesWords, plainText, wordsOf } from '../../shared/plain-text';
import type { Catalog, DishAtPlace } from './catalog';
import type { DishList } from './dish-list';
import type { Place } from './place';
import type { Report } from './report';

/** O que a busca acha. Cada tipo tem a própria tela. */
export type SearchResult =
  | ({ readonly kind: 'dish' } & DishAtPlace)
  | { readonly kind: 'place'; readonly place: Place }
  | { readonly kind: 'list'; readonly list: DishList }
  /** dish é null quando o relato é só do lugar. */
  | { readonly kind: 'report'; readonly report: Report; readonly dish: DishAtPlace['dish'] | null; readonly place: Place };

interface Candidate {
  readonly result: SearchResult;
  /** O que aparece em destaque no resultado. */
  readonly title: string;
  /** O resto em que também vale procurar. */
  readonly rest: readonly (string | null)[];
}

/**
 * Procura por trecho, sem acento nem maiúscula, com as palavras em qualquer ordem ("lambreta piaui"). Primeiro vem o
 * que se chama exatamente assim; em seguida, o que tem a busca no título; por fim, o que a tem em volta (o lugar de um prato, o bairro, o autor). Em cada parte, o
 * prato vem antes do lugar, e listas e relatos fecham.
 */
export function searchCatalog(catalog: Catalog, query: string): readonly SearchResult[] {
  const words = wordsOf(query);
  if (!words.length) return [];
  const found = candidates(catalog).filter((c) => matchesWords([c.title, ...c.rest].join(' '), query));
  const rank = ({ title }: Candidate): number => {
    const plain = plainText(title);
    if (plain === words.join(' ')) return 0;
    return words.some((word) => plain.includes(word)) ? 1 : 2;
  };
  return [...found].sort((a, b) => rank(a) - rank(b)).map((c) => c.result);
}

function candidates(catalog: Catalog): readonly Candidate[] {
  const { items, places, lists } = catalog;
  return [
    ...items.map(({ dish, place }) => ({
      result: { kind: 'dish' as const, dish, place },
      title: dish.name,
      rest: [...dish.tags, place.name, ...place.aliases, place.neighborhood],
    })),
    ...places.map((place) => ({
      result: { kind: 'place' as const, place },
      title: place.name,
      rest: [...place.aliases, place.neighborhood, place.address],
    })),
    ...lists.map((list) => ({ result: { kind: 'list' as const, list }, title: list.name, rest: [list.description] })),
    ...items.flatMap(({ dish, place }) =>
      dish.reports.map((report) => ({ result: { kind: 'report' as const, report, dish, place }, title: report.text, rest: [report.author] })),
    ),
    ...places.flatMap((place) =>
      place.reports.map((report) => ({ result: { kind: 'report' as const, report, dish: null, place }, title: report.text, rest: [report.author] })),
    ),
  ];
}
