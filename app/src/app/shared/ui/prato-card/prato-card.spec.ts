import { TestBed } from '@angular/core/testing';
import { PratoCard } from './prato-card';
import type { Dish, Place } from '../../../core/catalog/catalog.model';

const place: Place = { id: 'piaui', name: 'Piauí', aliases: [], neighborhood: 'Pituba', address: null, payment: null, goodToKnow: null };
const dish: Dish = {
  id: 'piaui--lambreta',
  name: 'Lambreta',
  placeId: 'piaui',
  signature: true,
  priceApprox: null,
  portion: null,
  tags: [],
  listIds: [],
  reports: [
    { id: 'r1', text: 'Boa.', author: 'Ana', stars: 1 },
    { id: 'r2', text: 'Sinistra, muito boa.', author: 'Igor', stars: 5 },
  ],
};

function render(inputs: { dish?: Dish; place?: Place; why?: string | null }) {
  const fixture = TestBed.createComponent(PratoCard);
  fixture.componentRef.setInput('dish', inputs.dish ?? dish);
  fixture.componentRef.setInput('place', inputs.place ?? place);
  if (inputs.why !== undefined) fixture.componentRef.setInput('why', inputs.why);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('PratoCard', () => {
  it('mostra o prato antes do lugar, o selo de carro-chefe e o relato com mais estrelas', () => {
    const el = render({});
    const text = el.textContent ?? '';
    expect(text.indexOf('Lambreta')).toBeLessThan(text.indexOf('Piauí'));
    expect(el.querySelector('.cc-badge')?.textContent).toBe('Carro-chefe');
    expect(el.querySelector('.cc-quote')?.textContent).toBe('“Sinistra, muito boa.”');
    expect(el.querySelector('.cc-by')?.textContent).toContain('Igor');
    expect(el.getAttribute('aria-label')).toBe('Lambreta no Piauí, ver detalhes');
  });

  it('o "Porque" e o bom saber só aparecem quando há', () => {
    let el = render({});
    expect(el.querySelector('.cc-why')).toBeNull();
    expect(el.querySelector('.cc-good')).toBeNull();
    el = render({ why: 'cabe no orçamento.', place: { ...place, goodToKnow: 'Só Pix e dinheiro.' } });
    expect(el.querySelector('.cc-why')?.textContent).toBe('Porque cabe no orçamento.');
    expect(el.querySelector('.cc-good')?.textContent).toBe('Só Pix e dinheiro.');
  });

  it('sem bairro nem preço, não mostra a linha de metadados', () => {
    const el = render({ place: { ...place, neighborhood: null } });
    expect(el.querySelector('.cc-meta')).toBeNull();
  });
});
