import { splitMatches } from '../../shared/plain-text';
import { Catalog } from './catalog';
import { Dish } from './dish';
import { DishList } from './dish-list';
import { Place } from './place';
import { Report } from './report';
import type { SearchResult } from './search';

const report = (id: string, text: string, neighborhood?: string): Report => Report.create({ id, text, author: 'Igor', stars: 0, neighborhood });
const dish = (id: string, name: string, placeId: string, reports: readonly Report[] = []): Dish =>
  Dish.create({ id, name, placeId, signature: false, priceApprox: null, portion: null, tags: [], listIds: [], reports });
const place = (id: string, name: string, neighborhood: string | null, reports: readonly Report[] = []): Place =>
  Place.create({ id, name, aliases: [], neighborhood, address: null, payment: null, goodToKnow: null, reports });

const catalog = Catalog.create({
  city: 'Salvador',
  places: [place('piaui', 'Piauí', 'Pituba'), place('lambao', 'Dom Lambão', null, [report('r3', 'Chegue cedo.')])],
  dishes: [
    dish('l1', 'Lambreta', 'piaui', [report('r1', 'Sinistra.')]),
    dish('l2', 'Lambreta', 'lambao', [report('r2', 'Lambretas grandes.', 'Barra')]),
    dish('s', 'Caldo de sururu', 'lambao'),
  ],
  lists: [DishList.create({ id: 'lista', name: 'Lambretas de Salvador', description: null, dishIds: ['l1', 'l2'] })],
});

const idOf = (r: SearchResult): string => (r.kind === 'report' ? r.report.id : r.kind === 'dish' ? r.dish.id : r.kind === 'place' ? r.place.id : r.list.id);
const ids = (query: string): string[] => catalog.search(query).map(idOf);

describe('busca no catálogo', () => {
  it('acha por trecho em tudo: o que tem a busca no título vem antes, e o prato antes do lugar', () => {
    expect(ids('lam')).toEqual(['l1', 'l2', 'lambao', 'lista', 'r2', 's']);
  });

  it('ignora acento e maiúscula, e cruza prato, lugar e bairro', () => {
    expect(ids('LAMBRETA piaui')).toEqual(['l1']);
    expect(ids('pituba')).toEqual(['r1', 'l1', 'piaui']);
    expect(ids('cedo')).toEqual(['r3']);
    expect(ids('dom lambao')[0]).toBe('lambao');
  });

  it('um bairro traz as experiências de lá, pelo relato, e depois o prato e o lugar delas', () => {
    expect(ids('barra')).toEqual(['r2', 'l2', 'lambao']);
  });

  it('sem letra nem número, não acha nada', () => {
    expect(ids('')).toEqual([]);
    expect(ids(' “!” ')).toEqual([]);
  });

  it('sugere para começar só o que se repete', () => {
    expect(catalog.popularTerms(3)).toEqual(['Lambreta']);
    const pituba = ['Pituba', 'pituba'].map((hood, i) => dish(`d${i}`, `Prato ${i}`, 'lambao', [report(`x${i}`, 'Bom.', hood)]));
    expect(Catalog.create({ city: 'Salvador', places: catalog.places, dishes: pituba, lists: [] }).popularTerms(3)).toEqual(['Pituba']);
  });
});

describe('splitMatches', () => {
  it('marca o trecho com os acentos e a pontuação do original', () => {
    expect(splitMatches('Boteco do França', 'franca')).toEqual([
      { text: 'Boteco do ', match: false },
      { text: 'França', match: true },
    ]);
    expect(splitMatches('Dom Lambão', 'LAMBAO dom').map((p) => p.match)).toEqual([true, false, true]);
    expect(splitMatches('Piauí', 'x')).toEqual([{ text: 'Piauí', match: false }]);
  });
});
