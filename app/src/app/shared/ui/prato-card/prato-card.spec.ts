import { TestBed } from '@angular/core/testing';
import { PratoCard } from './prato-card';
import { Dish } from '../../../catalog/domain/dish';
import { Place } from '../../../catalog/domain/place';
import { Report } from '../../../catalog/domain/report';

const place = Place.create({ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: 'Pituba', address: null, payment: null, goodToKnow: null });
const dish = Dish.create({
  id: 'piaui--lambreta',
  name: 'Lambreta',
  placeId: 'piaui',
  signature: true,
  priceApprox: null,
  portion: null,
  tags: [],
  listIds: [],
  reports: [Report.create({ id: 'r1', text: 'Boa.', author: 'Ana', stars: 1 }), Report.create({ id: 'r2', text: 'Sinistra, muito boa.', author: 'Igor', stars: 5 })],
});

function render(inputs: { dish?: Dish; place?: Place; why?: string | null }): HTMLElement {
  const fixture = TestBed.createComponent(PratoCard);
  fixture.componentRef.setInput('dish', inputs.dish ?? dish);
  fixture.componentRef.setInput('place', inputs.place ?? place);
  if (inputs.why !== undefined) fixture.componentRef.setInput('why', inputs.why);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const withPlace = (changes: Partial<Parameters<typeof Place.create>[0]>): Place =>
  Place.create({ id: place.id, name: place.name, aliases: place.aliases, neighborhood: place.neighborhood, address: place.address, payment: place.payment, goodToKnow: place.goodToKnow, ...changes });

describe('PratoCard', () => {
  it('mostra o prato antes do lugar, o selo de carro-chefe e o relato com mais estrelas', () => {
    const el = render({});
    const text = el.textContent ?? '';
    expect(text.indexOf('Lambreta')).toBeLessThan(text.indexOf('Piauí'));
    expect(el.querySelector('.cc-prato-card__badge')?.textContent).toBe('Carro-chefe');
    expect(el.querySelector('.cc-prato-card__quote')?.textContent).toBe('“Sinistra, muito boa.”');
    expect(el.querySelector('.cc-prato-card__by')?.textContent).toContain('Igor');
    expect(el.getAttribute('aria-label')).toBe('Lambreta no Piauí, ver detalhes');
  });

  it('o "Porque" e o bom saber só aparecem quando há', () => {
    let el = render({});
    expect(el.querySelector('.cc-prato-card__why')).toBeNull();
    expect(el.querySelector('.cc-prato-card__good')).toBeNull();
    el = render({ why: 'cabe no orçamento.', place: withPlace({ goodToKnow: 'Só Pix e dinheiro.' }) });
    expect(el.querySelector('.cc-prato-card__why')?.textContent).toBe('Porque cabe no orçamento.');
    expect(el.querySelector('.cc-prato-card__good')?.textContent).toBe('Só Pix e dinheiro.');
  });

  it('sem bairro nem preço, não mostra a linha de metadados', () => {
    const el = render({ place: withPlace({ neighborhood: null }) });
    expect(el.querySelector('.cc-prato-card__meta')).toBeNull();
  });
});
