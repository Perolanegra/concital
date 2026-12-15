import { toCatalog } from './catalog.mapper';
import type { CatalogDto, DishDto } from './catalog.dto';

const lambreta: DishDto = {
  id: 'piaui--lambreta',
  name: 'Lambreta',
  placeId: 'piaui',
  signature: true,
  priceApprox: null,
  portion: null,
  tags: [],
  listIds: ['lambretas-de-salvador'],
  reports: [{ id: 'r1', text: 'Sinistra.', author: 'Equipe Concital', stars: 0 }],
};
const dto: CatalogDto = {
  city: 'Salvador',
  places: [{ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: null, address: null, payment: null, goodToKnow: null }],
  dishes: [lambreta],
  lists: [{ id: 'lambretas-de-salvador', name: 'Lambretas de Salvador', description: null, dishIds: ['piaui--lambreta'] }],
};

describe('toCatalog (DTO → domínio)', () => {
  it('cria as entidades com comportamento', () => {
    const catalog = toCatalog(dto);
    expect(catalog.city).toBe('Salvador');
    expect(catalog.lists[0]?.name).toBe('Lambretas de Salvador');
    expect(catalog.items[0]?.dish.topReport()?.author).toBe('Equipe Concital');
  });

  it('cada entidade passa pela factory: dado inválido não entra', () => {
    expect(() => toCatalog({ ...dto, dishes: [{ ...lambreta, name: ' ' }] })).toThrow(/nome do prato é obrigatório/);
  });
});
