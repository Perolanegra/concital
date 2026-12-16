import type { Catalog } from '../../catalog/domain/catalog';
import { neighborhoodOf, neighborhoodsOf } from '../../catalog/domain/neighborhood';
import type { SearchKind, SearchResult } from '../../catalog/domain/search';
import { type TextPart, splitMatches } from '../../shared/plain-text';

/** Um resultado como aparece na lista: o nome, o que é e onde fica, e mais um dado. E a tela que ele abre. */
export interface SearchRow {
  readonly key: string;
  readonly kind: SearchKind;
  /** O desenho do tipo: o `d` de um path em 24 × 24. */
  readonly icon: string;
  readonly title: readonly TextPart[];
  readonly where: string;
  readonly more: string;
  readonly path: readonly string[];
  readonly params?: Readonly<Record<string, string>>;
}

const ICONS: Readonly<Record<SearchKind, string>> = {
  dish: 'M4 18h16M6 18a6 6 0 0 1 12 0M12 9V7M10 7h4',
  place: 'M12 21s6.5-5.7 6.5-11a6.5 6.5 0 0 0-13 0c0 5.3 6.5 11 6.5 11zM12 7.8a2.2 2.2 0 1 0 0 4.4a2.2 2.2 0 1 0 0-4.4',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  report: 'M4 5h16v12h-9l-5 4v-4H4z',
};
const NAMES = new Intl.ListFormat('pt-BR');
/** Quanto do relato aparece antes do trecho achado, para ele não ficar escondido no fim da linha. */
const LEAD = 12;

const join = (...parts: readonly (string | null | undefined | false)[]): string => parts.filter(Boolean).join(' · ');
const dishCount = (n: number): string => (n === 1 ? '1 prato' : `${n} pratos`);

type Source = Pick<Catalog, 'dishesOf' | 'itemsOf' | 'reportsAt'>;
type RowContent = Omit<SearchRow, 'kind' | 'icon'>;

/** Como cada tipo de resultado aparece. Um tipo novo não compila até ganhar o seu. */
const ROWS: { readonly [K in SearchKind]: (result: SearchResult<K>, query: string, catalog: Source) => RowContent } = {
  dish: ({ dish, place }, query) => {
    const top = dish.topReport();
    return {
      key: `dish-${dish.id}`,
      title: splitMatches(dish.name, query),
      where: join('Prato', [place.name, ...neighborhoodsOf(place, dish.reports)].join(', ')),
      more: join(dish.signature && 'Carro-chefe', top && `“${top.text}”`),
      path: ['/prato', dish.id],
    };
  },
  place: ({ place }, query, catalog) => {
    const dishes = catalog.dishesOf(place.id);
    const signature = dishes.find((d) => d.signature);
    return {
      key: `place-${place.id}`,
      title: splitMatches(place.name, query),
      where: join('Lugar', neighborhoodsOf(place, catalog.reportsAt(place)).join(', ')),
      more: join(dishes.length > 0 && dishCount(dishes.length), signature && `carro-chefe: ${signature.name}`),
      path: ['/lugar', place.id],
    };
  },
  list: ({ list }, query, catalog) => {
    const items = catalog.itemsOf(list);
    return {
      key: `list-${list.id}`,
      title: splitMatches(list.name, query),
      where: 'Lista',
      more: join(dishCount(items.length), NAMES.format(new Set(items.map((i) => i.place.name)))),
      path: ['/lista', list.id],
    };
  },
  report: ({ report, dish, place }, query) => ({
    key: `report-${report.id}`,
    title: excerpt(splitMatches(`“${report.text}”`, query)),
    where: join('Relato', [dish?.name, place.name, neighborhoodOf(report, place)].filter(Boolean).join(', ')),
    more: `Por ${report.author}`,
    path: dish ? ['/prato', dish.id] : ['/lugar', place.id],
    ...(dish && { params: { relatos: '' } }),
  }),
};

export function toRow<K extends SearchKind>(result: SearchResult<K>, query: string, catalog: Source): SearchRow {
  const kind: K = result.kind;
  return { kind, icon: ICONS[kind], ...ROWS[kind](result, query, catalog) };
}

/** Se o trecho achado está longe do começo, corta o que vem antes, numa palavra inteira. */
function excerpt(parts: readonly TextPart[]): readonly TextPart[] {
  const [first, ...rest] = parts;
  if (!first || first.match || !rest.length || first.text.length <= LEAD * 2) return parts;
  const tail = first.text.slice(-LEAD);
  return [{ text: `“…${tail.slice(tail.indexOf(' ') + 1)}`, match: false }, ...rest];
}
