import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { provideIonicAngular } from '@ionic/angular/provide';
import { type Observable, of } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import { CommunityFacade } from '../../community/application/community.facade';
import type { PublishResult } from '../../community/domain/community.repository';
import type { NewReport } from '../../community/domain/new-report';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { NovoRelatoPage } from './novo-relato-page';

const place = { aliases: [], address: null, payment: null, goodToKnow: null };
const catalog = toCatalog({
  city: 'Salvador',
  places: [
    { ...place, id: 'franca', name: 'Boteco do França', neighborhood: 'Rio Vermelho' },
    { ...place, id: 'piaui', name: 'Piauí', neighborhood: null },
  ],
  dishes: [{ id: 'arroz', name: 'Arroz de polvo', placeId: 'franca', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] }],
  lists: [],
});

function setup(query: Record<string, string>, ...results: PublishResult[]) {
  const sent: { report: NewReport; confirmed: boolean }[] = [];
  const navigateRoot = vi.fn().mockResolvedValue(true);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIonicAngular(),
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query) } } },
      { provide: NavController, useValue: { navigateRoot } },
      { provide: IdentityFacade, useValue: { available: true } },
      {
        provide: CatalogFacade,
        useValue: { places: signal(catalog.places), find: (id: string) => catalog.find(id), findPlace: (id: string) => catalog.findPlace(id), dishesOf: (id: string) => catalog.dishesOf(id) },
      },
      {
        provide: CommunityFacade,
        useValue: {
          publish: (report: NewReport, confirmed: boolean): Observable<PublishResult> => {
            sent.push({ report, confirmed });
            const result = results.shift();
            if (!result) throw new Error('publicação inesperada');
            return of(result);
          },
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(NovoRelatoPage);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const type = (id: string, value: string): void => {
    const field = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`);
    if (!field) throw new Error(`sem o campo ${id}`);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const click = (text: string): void => {
    const button = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(text));
    if (!button) throw new Error(`sem o botão ${text}`);
    button.click();
    fixture.detectChanges();
  };
  const rate = (n: number): void => {
    el.querySelectorAll('.cc-nota__input')[n - 1]?.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };
  return { el, sent, navigateRoot, type, click, rate };
}

describe('NovoRelatoPage', () => {
  it('sugere o lugar que já existe e os pratos dele, e publica com os ids', () => {
    const { sent, navigateRoot, type, click, rate } = setup({}, { kind: 'published', placeId: 'franca', dishId: 'arroz' });
    type('relato-lugar', 'boteco franca');
    click('Boteco do França');
    type('relato-bairro', 'Ribeira');
    type('relato-prato', 'arroz');
    click('Arroz de polvo');
    rate(4);
    type('relato-texto', 'Sinistro.');
    click('Publicar');
    expect(sent[0]?.report).toMatchObject({ place: { kind: 'known', id: 'franca' }, dish: { kind: 'known', id: 'arroz' }, neighborhood: 'Ribeira', rating: 4 });
    expect(navigateRoot).toHaveBeenCalledWith(['/prato', 'arroz']);
  });

  it('nome parecido: pergunta antes, e escolher um publica nele', () => {
    const { el, sent, navigateRoot, type, click, rate } = setup(
      {},
      { kind: 'similar', places: [{ id: 'piaui', name: 'Piauí', neighborhood: null }], dishes: [] },
      { kind: 'published', placeId: 'piaui', dishId: null },
    );
    type('relato-lugar', 'Piauhy');
    rate(5);
    type('relato-texto', 'Chegue cedo.');
    click('Publicar');
    expect(el.textContent).toContain('É algum destes lugares?');
    click('Piauí');
    expect(sent.map((s) => [s.report.place.kind, s.confirmed])).toEqual([
      ['new', false],
      ['known', false],
    ]);
    expect(navigateRoot).toHaveBeenCalledWith(['/lugar', 'piaui']);
  });

  it('diz o que falta e não envia', () => {
    const { el, sent, click } = setup({ prato: 'arroz' });
    expect(el.querySelector('.cc-sugestao__chosen')?.textContent).toContain('Boteco do França');
    click('Publicar');
    expect(el.querySelector('[role=alert]')?.textContent).toBe('Dê uma nota de 1 a 5.');
    expect(sent).toEqual([]);
  });
});
