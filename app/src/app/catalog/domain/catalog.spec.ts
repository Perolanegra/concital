import { Catalog } from './catalog';
import { Dish, type DishProps } from './dish';
import { DomainError } from '../../shared/domain-error';
import { Place } from './place';
import { Report } from './report';

const place = Place.create({ id: 'piaui', name: ' Piauí ', aliases: [' ', 'Bar do Piauí'], neighborhood: '', address: null, payment: null, goodToKnow: null });
const dishProps = (over: Partial<DishProps> = {}): DishProps => ({
  id: 'piaui--lambreta',
  name: 'Lambreta',
  placeId: 'piaui',
  signature: true,
  priceApprox: null,
  portion: null,
  tags: [],
  listIds: [],
  reports: [],
  ...over,
});

describe('domínio do catálogo', () => {
  it('factories normalizam texto e rejeitam o que é obrigatório e vazio', () => {
    expect(place.name).toBe('Piauí');
    expect(place.neighborhood).toBeNull();
    expect(place.aliases).toEqual(['Bar do Piauí']);
    expect(() => Dish.create(dishProps({ name: '  ' }))).toThrow(DomainError);
    expect(() => Report.create({ id: 'r', text: 'ok', author: 'Ana', stars: -1 })).toThrow(/estrelas inválidas/);
  });

  it('topReport: o relato com mais estrelas; no empate, o primeiro', () => {
    const a = Report.create({ id: 'a', text: 'A', author: 'Ana', stars: 2 });
    const b = Report.create({ id: 'b', text: 'B', author: 'Bia', stars: 2 });
    const c = Report.create({ id: 'c', text: 'C', author: 'Cid', stars: 1 });
    expect(Dish.create(dishProps({ reports: [c, a, b] })).topReport()).toBe(a);
    expect(Dish.create(dishProps()).topReport()).toBeNull();
  });

  it('o catálogo liga prato e lugar, descarta prato de lugar inexistente e separa os carros-chefes', () => {
    const catalog = Catalog.create({
      city: 'Salvador',
      places: [place],
      lists: [],
      dishes: [
        Dish.create(dishProps()),
        Dish.create(dishProps({ id: 'piaui--caranguejo', name: 'Caranguejo', signature: false })),
        Dish.create(dishProps({ id: 'x--fantasma', name: 'Fantasma', placeId: 'x' })),
      ],
    });
    expect(catalog.items.map((i) => `${i.dish.name}@${i.place.name}`)).toEqual(['Lambreta@Piauí', 'Caranguejo@Piauí']);
    expect(catalog.signatures().map((i) => i.dish.name)).toEqual(['Lambreta']);
  });
  it('reportsBy: mais estrelas primeiro; recentes do mais novo ao mais antigo, sem data no fim', () => {
    const velho = Report.create({ id: 'v', text: 'V', author: 'Ana', stars: 5, createdAt: '2026-01-10T12:00:00Z' });
    const novo = Report.create({ id: 'n', text: 'N', author: 'Bia', stars: 1, createdAt: '2026-12-01T12:00:00Z' });
    const semData = Report.create({ id: 's', text: 'S', author: 'Cid', stars: 3 });
    const dish = Dish.create(dishProps({ reports: [semData, velho, novo] }));
    expect(dish.reportsBy('stars').map((r) => r.id)).toEqual(['v', 's', 'n']);
    expect(dish.reportsBy('recent').map((r) => r.id)).toEqual(['n', 'v', 's']);
    expect(dish.reports.map((r) => r.id)).toEqual(['s', 'v', 'n']);
    expect(() => Report.create({ id: 'x', text: 'X', author: 'Ana', stars: 0, createdAt: 'ontem' })).toThrow(/data inválida/);
    expect(semData.initial()).toBe('C');
  });

  it('find: o prato com o lugar pelo id, ou null', () => {
    const catalog = Catalog.create({ city: 'Salvador', places: [place], lists: [], dishes: [Dish.create(dishProps())] });
    expect(catalog.find('piaui--lambreta')?.place.name).toBe('Piauí');
    expect(catalog.find('nao-existe')).toBeNull();
  });
});
