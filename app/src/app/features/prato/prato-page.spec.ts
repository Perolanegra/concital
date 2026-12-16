import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, type ParamMap, convertToParamMap, provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/provide';
import { Subject } from 'rxjs';
import { CatalogFacade, type CatalogState } from '../../catalog/application/catalog.facade';
import type { DishAtPlace } from '../../catalog/domain/catalog';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import type { CatalogDto } from '../../catalog/infrastructure/catalog.dto';
import { StarAction } from '../star-action';
import { PratoPage } from './prato-page';
import { RelatosSheet } from './relatos-sheet';

const dto: CatalogDto = {
  city: 'Salvador',
  places: [
    { id: 'piaui', name: 'Piauí', aliases: [], neighborhood: 'Pituba', address: null, payment: 'Pix e dinheiro', goodToKnow: 'Só Pix e dinheiro' },
    { id: 'tete', name: 'Boteco da TêTê', aliases: [], neighborhood: null, address: null, payment: null, goodToKnow: null },
  ],
  dishes: [
    {
      id: 'piaui--lambreta',
      name: 'Lambreta',
      placeId: 'piaui',
      signature: true,
      priceApprox: null,
      portion: null,
      tags: [],
      listIds: [],
      reports: [
        { id: 'r1', text: 'Boa.', author: 'ana', stars: 1, rating: 4, createdAt: '2026-12-01T12:00:00Z' },
        { id: 'r2', text: 'Sinistra, muito boa.', author: 'Igor', stars: 5, rating: 5, createdAt: '2026-11-01T12:00:00Z' },
      ],
    },
    { id: 'tete--moela', name: 'Moela', placeId: 'tete', signature: false, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] },
  ],
  lists: [],
};
const catalog = toCatalog(dto);

/** Facade de mentira com o mesmo contrato que a tela usa. */
class FakeFacade {
  readonly state = signal<CatalogState>({ status: 'ready', catalog });
  readonly city = signal('Salvador');
  find(id: string): DishAtPlace | null {
    const s = this.state();
    return s.status === 'ready' ? s.catalog.find(id) : null;
  }
}

function render(id: string, state?: CatalogState): HTMLElement {
  const facade = new FakeFacade();
  if (state) facade.state.set(state);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIonicAngular(),
      { provide: CatalogFacade, useValue: facade },
      // Como no outlet do Ionic: o paramMap só emite depois; a tela tem de nascer pelo snapshot.
      { provide: ActivatedRoute, useValue: { paramMap: new Subject<ParamMap>(), snapshot: { paramMap: convertToParamMap({ id }), queryParamMap: convertToParamMap({}) } } },
    ],
  });
  TestBed.overrideComponent(PratoPage, { set: { providers: [{ provide: StarAction, useValue: { toggle: () => true } }] } });
  const fixture = TestBed.createComponent(PratoPage);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('PratoPage', () => {
  it('mostra o prato antes do lugar, o bom saber primeiro, o relato com mais estrelas e o endereço que houver', () => {
    const el = render('piaui--lambreta');
    expect(el.querySelector('.prato-page__dish')?.textContent).toBe('Lambreta');
    expect(el.querySelector('.prato-page__place')?.textContent).toContain('Piauí');
    expect(el.querySelector('.prato-page__badge')?.textContent).toBe('Carro-chefe');
    const chips = [...el.querySelectorAll('app-chip')].map((c) => c.textContent?.trim());
    expect(chips).toEqual(['Só Pix e dinheiro', 'Pix e dinheiro']);
    expect(el.querySelector('app-chip')?.classList).toContain('cc-chip--aviso');
    expect(el.querySelector('.cc-top__quote')?.textContent).toBe('“Sinistra, muito boa.”');
    expect(el.querySelector('.cc-top .cc-estrelas__number')?.textContent).toBe('4,5');
    expect(el.querySelector('.cc-top__more')?.textContent).toContain('Ver todos os 2 relatos');
    expect([...el.querySelectorAll('.prato-page__line')].map((l) => l.textContent)).toEqual(['Pituba, Salvador']);
  });

  it('sem relato, sem chips e sem endereço: não mostra as seções vazias', () => {
    const el = render('tete--moela');
    expect(el.querySelector('.prato-page__dish')?.textContent).toBe('Moela');
    expect(el.querySelector('app-relato-destaque')).toBeNull();
    expect(el.querySelector('.prato-page__chips')).toBeNull();
    expect(el.querySelector('.prato-page__section')).toBeNull();
  });

  it('prato que não existe e catálogo carregando', () => {
    expect(render('nao-existe').textContent).toContain('Esse prato não está no catálogo.');
    TestBed.resetTestingModule();
    expect(render('piaui--lambreta', { status: 'loading' }).textContent).toContain('Carregando o prato');
  });
});

describe('RelatosSheet', () => {
  it('ordena por mais estrelas e, nos recentes, do mais novo ao mais antigo; responder mostra a citação', () => {
    TestBed.configureTestingModule({ providers: [provideIonicAngular()] });
    const fixture = TestBed.createComponent(RelatosSheet);
    const dish = catalog.find('piaui--lambreta')?.dish;
    if (!dish) throw new Error('sem prato');
    fixture.componentRef.setInput('dish', dish);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const authors = (): string[] => [...el.querySelectorAll('.cc-post__who')].map((w) => w.firstChild?.textContent?.trim() ?? '');
    expect(el.querySelector('.relatos-sheet__title')?.textContent).toBe('Relatos sobre Lambreta');
    expect(el.querySelector('.relatos-sheet__rating')?.textContent).toContain('2 pessoas deram nota');
    expect(authors()).toEqual(['Igor', 'ana']);
    const segment = el.querySelector('ion-segment');
    segment?.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'recent' } }));
    fixture.detectChanges();
    expect(authors()).toEqual(['ana', 'Igor']);
    el.querySelector<HTMLButtonElement>('[aria-label="Responder a Igor"]')?.click();
    fixture.detectChanges();
    expect(el.querySelector('.cc-reply__quote')?.textContent).toContain('Respondendo a Igor');
  });
});
