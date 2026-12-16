import { Guide, counted } from './guide';
import { GUIDES, GUIDE_ACTIONS, GUIDE_FACTS } from './guide.seed';

describe('Guide', () => {
  it('a semente só usa fatos que existem', () => {
    const used = [...JSON.stringify([GUIDES, GUIDE_ACTIONS]).matchAll(/\{(\w+)\}/g)].map(([, name]) => name);
    expect(used.filter((name) => !GUIDE_FACTS.some((fact) => fact === name))).toEqual([]);
  });

  it('a frase e o caminho sem o seu fato ficam de fora', () => {
    const { line, actions } = Guide.create({ key: 'dish', facts: { dish: 'Lambreta', place: 'Piauí', dishId: 'l1', goodToKnow: null } });
    expect(line).toBe('Lambreta, no Piauí.');
    expect(actions.map((action) => action.label)).toEqual(['Contar como foi', 'Procurar outra coisa']);
  });

  it('um fato com chaves no texto sai como foi escrito', () => {
    expect(Guide.create({ key: 'offline', facts: { problem: 'Erro {dish}' } }).line).toBe('Erro {dish}');
  });

  it('conta no singular e no plural', () => {
    expect([counted(0, 'place'), counted(1, 'place'), counted(2, 'place')]).toEqual(['0 lugares', '1 lugar', '2 lugares']);
  });
});
