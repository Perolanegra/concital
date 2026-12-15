import { TestBed } from '@angular/core/testing';
import { Dish } from '../../../catalog/domain/dish';
import { Place } from '../../../catalog/domain/place';
import { Report } from '../../../catalog/domain/report';
import { type BallPhase, BolaConcierge } from './bola-concierge';

const place = Place.create({ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: 'Pituba', address: null, payment: null, goodToKnow: 'Só Pix e dinheiro' });
const dishNamed = (name: string): Dish =>
  Dish.create({ id: 'd', name, placeId: 'piaui', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [Report.create({ id: 'r', text: 'Sinistra.', author: 'Igor', stars: 5 })] });

function render(name: string, phase: BallPhase): HTMLElement {
  const fixture = TestBed.createComponent(BolaConcierge);
  fixture.componentRef.setInput('dish', dishNamed(name));
  fixture.componentRef.setInput('place', place);
  fixture.componentRef.setInput('phase', phase);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('BolaConcierge', () => {
  it('na frase, diz o prato antes do lugar', () => {
    const el = render('Lambreta', 'phrase');
    const text = el.textContent ?? '';
    expect(text.indexOf('Lambreta')).toBeLessThan(text.indexOf('no Piauí'));
    expect(el.getAttribute('aria-label')).toBe('Hoje é dia de Lambreta no Piauí. Abrir o prato');
    expect(el.querySelector('.cc-bola__dados')).toBeNull();
  });

  it('nos dados, cresce e mostra o relato e o que pode estragar a ida', () => {
    const el = render('Lambreta', 'facts');
    expect(el.classList).toContain('cc-bola--grown');
    expect(el.querySelector('.cc-bola__onde')?.textContent).toBe('Piauí · Pituba');
    expect(el.querySelector('.cc-bola__citacao')?.textContent).toBe('“Sinistra.”');
    expect(el.querySelector('.cc-bola__aviso')?.textContent).toBe('Só Pix e dinheiro');
  });

  it('reduz só o nome de prato comprido', () => {
    expect(render('Lambreta', 'phrase').querySelector('.cc-bola__prato--long')).toBeNull();
    expect(render('Comida baiana (no geral)', 'phrase').querySelector('.cc-bola__prato--long')).not.toBeNull();
  });
});
