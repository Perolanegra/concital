import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { provideIonicAngular } from '@ionic/angular/provide';
import { CatalogFacade, type CatalogState } from '../../catalog/application/catalog.facade';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { provideConcierge } from '../../concierge/concierge.providers';
import { FullScreen } from '../../layout/full-screen';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { BuscaPage } from './busca-page';

const place = { aliases: [], address: null, payment: null, goodToKnow: null };
const dish = { signature: true, priceApprox: null, portion: null, tags: [], listIds: [] };
const catalog = toCatalog({
  city: 'Salvador',
  places: [
    { ...place, id: 'piaui', name: 'Piauí', neighborhood: 'Pituba' },
    { ...place, id: 'lambao', name: 'Dom Lambão', neighborhood: null },
  ],
  dishes: [
    { ...dish, id: 'l1', name: 'Lambreta', placeId: 'piaui', reports: [{ id: 'r1', text: 'Sinistra.', author: 'Igor', stars: 1 }] },
    { ...dish, id: 'l2', name: 'Lambreta', placeId: 'lambao', reports: [{ id: 'r2', text: 'O caldo vem limpinho e as lambretas são grandes.', author: 'Ana', stars: 0, neighborhood: 'Barra' }] },
  ],
  lists: [{ id: 'lista', name: 'Lambretas de Salvador', description: null, dishIds: ['l1', 'l2'] }],
});

function render() {
  const catalogState = signal<CatalogState>({ status: 'ready', catalog });
  const navigateForward = vi.fn().mockResolvedValue(true);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIonicAngular(),
      provideConcierge(),
      { provide: REDUCED_MOTION, useValue: false },
      { provide: NavController, useValue: { navigateForward } },
      {
        provide: CatalogFacade,
        useValue: {
          state: catalogState,
          error: signal(null),
          search: (q: string) => (catalogState().status === 'ready' ? catalog.search(q) : []),
          popularTerms: (n: number) => catalog.popularTerms(n),
          dishesOf: (id: string) => catalog.dishesOf(id),
          reportsAt: (p: (typeof catalog.places)[number]) => catalog.reportsAt(p),
          itemsOf: (list: (typeof catalog.lists)[number]) => catalog.itemsOf(list),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(BuscaPage);
  fixture.componentInstance.ionViewWillEnter();
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const input = el.querySelector('input');
  if (!input) throw new Error('sem campo');
  const fire = (event: Event): void => {
    input.dispatchEvent(event);
    fixture.detectChanges();
  };
  const type = (text: string): void => {
    input.value = text;
    fire(new Event('input'));
  };
  const rows = (): string[][] =>
    [...el.querySelectorAll('.busca-page__row')].map((row) => [...row.querySelectorAll('.busca-page__name, .busca-page__where, .busca-page__more')].map((s) => s.textContent?.trim() ?? ''));
  return { fixture, el, fire, type, rows, navigateForward, catalogState, active: TestBed.inject(FullScreen).on, conci: TestBed.inject(ConciergeFacade).state };
}

describe('BuscaPage', () => {
  it('tocar no campo toma a tela; sair dele vazio desfaz, e com texto não', () => {
    const { fire, type, active } = render();
    fire(new Event('focus'));
    expect(active()).toBe(true);
    type('lam');
    fire(new Event('blur'));
    expect(active()).toBe(true);
    type('');
    fire(new Event('blur'));
    expect(active()).toBe(false);
  });

  it('cada resultado diz o nome, o que é e onde fica, e mais um dado', () => {
    const { el, type, rows } = render();
    type('lam');
    expect(rows()).toEqual([
      ['Lambreta', 'Prato · Piauí, Pituba', 'Carro-chefe · “Sinistra.”'],
      ['Lambreta', 'Prato · Dom Lambão, Barra', 'Carro-chefe · “O caldo vem limpinho e as lambretas são grandes.”'],
      ['Dom Lambão', 'Lugar · Barra', '1 prato · carro-chefe: Lambreta'],
      ['Lambretas de Salvador', 'Lista', '2 pratos · Piauí e Dom Lambão'],
      ['“…e as lambretas são grandes.”', 'Relato · Lambreta, Dom Lambão, Barra', 'Por Ana'],
    ]);
    expect(el.querySelector('.busca-page__match')?.textContent).toBe('Lam');
    expect([...el.querySelectorAll('.busca-page__row')].map((a) => a.getAttribute('href'))).toEqual(['/prato/l1', '/prato/l2', '/lugar/lambao', '/lista/lista', '/prato/l2?relatos=']);
  });

  it('o botão de buscar do teclado abre o primeiro resultado', () => {
    const { fire, type, navigateForward } = render();
    type('pituba');
    fire(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(navigateForward).toHaveBeenCalledWith(['/prato', 'l1'], { queryParams: { relatos: '' } });
  });

  it('um termo sugerido já busca; sem resultado, convida a contar', () => {
    const { el, fixture, type, rows, active } = render();
    el.querySelector<HTMLElement>('.busca-page__term')?.click();
    fixture.detectChanges();
    expect(active()).toBe(true);
    expect(rows()).toHaveLength(4);
    type('sushi');
    expect(el.querySelector('.busca-page__none')?.textContent).toContain('Nada com “sushi” por aqui ainda');
  });

  it('o Conci ouve enquanto a pessoa digita, e diz quando não achou', () => {
    const { el, type, conci } = render();
    expect(conci()).toBe('resting');
    type('lam');
    expect(conci()).toBe('listening');
    type('sushi');
    expect(conci()).toBe('empty');
    expect(el.querySelector('.busca-page__none app-concierge-presenca')).not.toBeNull();
    type('');
    expect(conci()).toBe('resting');
  });

  it('sem o catálogo ainda, o Conci procura em vez de dizer que não há nada', () => {
    const { fixture, el, type, conci, catalogState } = render();
    catalogState.set({ status: 'loading' });
    type('lam');
    expect(conci()).toBe('searching');
    expect(el.querySelector('.busca-page__none')?.textContent).toContain('Carregando o catálogo');
    catalogState.set({ status: 'ready', catalog });
    fixture.detectChanges();
    expect(conci()).toBe('listening');
  });
});
