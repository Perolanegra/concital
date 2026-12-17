import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { provideIonicAngular } from '@ionic/angular/provide';
import { type Observable, Subject, of } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import { CommunityFacade } from '../../community/application/community.facade';
import type { PublishResult } from '../../community/domain/community.repository';
import type { NewReport } from '../../community/domain/new-report';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { provideConcierge } from '../../concierge/concierge.providers';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { NovoRelatoPage } from './novo-relato-page';
import { CROSSING_MS, REACTION_MS } from './report-form.facade';
import { MUSINGS } from './report-form.seed';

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

function setup(query: Record<string, string>, results: (PublishResult | Observable<PublishResult>)[] = [], canGoBack = true, started = true) {
  const sent: { report: NewReport; confirmed: boolean }[] = [];
  const pop = vi.fn().mockResolvedValue(canGoBack);
  const navigateBack = vi.fn().mockResolvedValue(true);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIonicAngular(),
      provideConcierge(),
      { provide: REDUCED_MOTION, useValue: false },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query) } } },
      { provide: NavController, useValue: { pop, navigateBack } },
      { provide: IdentityFacade, useValue: { available: true, user: signal({ id: 'u1', name: 'Igor Souza' }) } },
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
            return 'kind' in result ? of(result) : result;
          },
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(NovoRelatoPage);
  fixture.componentInstance.ionViewWillEnter();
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
    const first = el.querySelector('h1')?.textContent === 'Me conta: onde foi?';
    button.click();
    fixture.detectChanges();
    // A reação dele, antes da próxima pergunta. Depois da primeira, ele ainda cruza a tela.
    vi.advanceTimersByTime(REACTION_MS + (first ? CROSSING_MS : 0));
    fixture.detectChanges();
  };
  const rate = (n: number): void => {
    el.querySelectorAll('.cc-nota__input')[n - 1]?.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };
  const back = (): void => {
    el.querySelector<HTMLElement>('.novo-relato-page__previous')?.click();
    fixture.detectChanges();
  };
  const hasButton = (text: string): boolean => [...el.querySelectorAll('button')].some((b) => b.textContent?.includes(text));
  const enter = (): void => {
    el.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  };
  if (started) click('Deixa eu contar');
  const title = (): string => el.querySelector('h1')?.textContent ?? '';
  return { fixture, el, sent, pop, navigateBack, type, click, rate, title, back, enter, hasButton, conci: TestBed.inject(ConciergeFacade).state };
}

describe('NovoRelatoPage', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('pergunta uma coisa por vez, publica, confirma e volta para onde a pessoa estava', async () => {
    const { fixture, el, sent, pop, navigateBack, type, click, rate, title, hasButton } = setup({}, [{ kind: 'published', placeId: 'franca', dishId: 'arroz' }]);
    expect(title()).toBe('Me conta: onde foi?');
    expect(hasButton('Avançar')).toBe(false);
    type('relato-lugar', 'boteco franca');
    click('Boteco do França');
    click('Avançar');
    expect(title()).toBe('Que tipo de experiência foi?'); // o bairro, o catálogo já sabe
    click('Gastronômica'); // tocar já responde
    expect(title()).toBe('Qual foi o prato?');
    type('relato-prato', 'arroz');
    click('Arroz de polvo');
    click('Avançar');
    expect(title()).toBe('Quanto custou?');
    type('relato-preco', '59,90');
    click('Avançar');
    expect(title()).toBe('Conte sua experiência');
    type('relato-texto', 'Sinistro.');
    click('Avançar');
    rate(4);
    click('Finalizar relato');
    expect(sent[0]?.report).toMatchObject({
      place: { kind: 'known', id: 'franca' },
      neighborhood: null,
      experience: 'food',
      dish: { kind: 'known', id: 'arroz' },
      priceCents: 5990,
      rating: 4,
    });
    expect(el.querySelector('[role=status]')?.textContent).toContain('Relato publicado');
    expect(pop).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    fixture.detectChanges();
    expect(pop).toHaveBeenCalledOnce();
    expect(navigateBack).not.toHaveBeenCalled();
  });

  it('abre com o Conci puxando conversa, e a pergunta só vem depois de começar', () => {
    const { fixture, el, title, click } = setup({}, [], true, false);
    expect(title()).toBe('E aí, qual\no relato de hoje?');
    vi.advanceTimersByTime(4000);
    fixture.detectChanges();
    expect(el.querySelector('.cc-fala__phrase')?.textContent).toBe(MUSINGS[0]);
    expect(el.querySelector('input')).toBeNull();
    click('Deixa eu contar');
    expect(el.querySelector('.cc-fala__phrase')).toBeNull();
    expect(title()).toBe('Me conta: onde foi?');
    expect(el.querySelector('#relato-lugar')).not.toBeNull();
  });

  it('fechar a pergunta, pela seta ou tocando fora, não sai da tela nem perde as respostas', () => {
    const { fixture, el, title, click, type, pop, navigateBack } = setup({});
    type('relato-lugar', 'Mar de Dentro');
    click('Avançar');
    for (const way of ['.novo-relato-page__back', '.novo-relato-page__veil']) {
      el.querySelector<HTMLElement>(way)?.click();
      fixture.detectChanges();
      expect(el.querySelector('form')).toBeNull();
      expect(title()).toBe('E aí, qual\no relato de hoje?');
      click('Deixa eu contar');
      expect(title()).toBe('Em que bairro?');
    }
    click('Anterior');
    expect(el.querySelector<HTMLInputElement>('#relato-lugar')?.value).toBe('Mar de Dentro');
    expect([pop, navigateBack].some((leave) => leave.mock.calls.length > 0)).toBe(false);
    const arrow = (): void => el.querySelector<HTMLElement>('.novo-relato-page__back')?.click();
    arrow();
    expect(pop).not.toHaveBeenCalled();
    arrow(); // sem pergunta aberta, sai
    expect(pop).toHaveBeenCalledOnce();
  });

  it('reage à resposta antes da próxima pergunta, e só depois da primeira cruza a tela', () => {
    const { fixture, el, type, enter, title, conci } = setup({});
    const motion = (): string | null => {
      const body: unknown = fixture.debugElement.query(By.directive(ConciergePresenca)).componentInstance;
      return body instanceof ConciergePresenca ? body.motion() : null;
    };
    const wait = (ms: number): void => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
    };
    expect(motion()).toBeNull();
    type('relato-lugar', 'Mar de Dentro');
    enter();
    expect(motion()).toBe('crossing');
    expect(title()).toBe(''); // pequeno, ele não fala
    expect(el.querySelector('input')).toBeNull();
    wait(CROSSING_MS);
    expect(motion()).toBeNull();
    expect(title()).toBe('Legal.\nQuero saber.');
    expect(conci()).toBe('resting'); // não troca de corpo ao pousar
    wait(REACTION_MS);
    expect(title()).toBe('Em que bairro?');
    enter();
    expect(motion()).toBeNull();
    expect(title()).toBe('Certo.');
    expect(conci()).toBe('answering');
    wait(REACTION_MS);
    expect(title()).toBe('Que tipo de experiência foi?');
  });

  it('não avança sem a resposta, diz o que falta, e voltar guarda o que foi escrito', () => {
    const { el, type, click, title, back, enter, hasButton } = setup({});
    const error = (): string | undefined => el.querySelector('[role=alert]')?.textContent ?? undefined;
    expect(hasButton('Avançar')).toBe(false);
    enter();
    expect(error()).toBe('Diga em que lugar foi.');
    type('relato-lugar', 'Mar de Dentro');
    expect(error()).toBeUndefined();
    click('Avançar');
    expect(title()).toBe('Em que bairro?');
    click('Pular');
    click('Gastronômica');
    expect(hasButton('Avançar')).toBe(false);
    type('relato-prato', 'Moqueca');
    click('Avançar');
    expect(hasButton('Pular')).toBe(true);
    type('relato-preco', 'abc');
    click('Avançar');
    expect(error()).toContain('Confira o valor');
    back();
    back();
    expect(el.querySelector('[aria-pressed=true]')?.textContent).toBe('Gastronômica');
    click('Serviço'); // sem prato nem valor, mesmo com um valor errado guardado
    expect(title()).toBe('Conte sua experiência');
    for (let i = 0; i < 3; i++) back();
    expect(title()).toBe('Me conta: onde foi?');
    expect(el.querySelector<HTMLInputElement>('#relato-lugar')?.value).toBe('Mar de Dentro');
  });

  it('nome parecido: pergunta no fim, e escolher um publica nele', async () => {
    const { el, sent, navigateBack, type, click, rate } = setup(
      { lugar: 'nao-existe' },
      [
        { kind: 'similar', places: [{ id: 'piaui', name: 'Piauí', neighborhood: null }], dishes: [] },
        { kind: 'published', placeId: 'piaui', dishId: null },
      ],
      false,
    );
    type('relato-lugar', 'Piauhy');
    click('Avançar');
    click('Pular');
    click('Serviço');
    type('relato-texto', 'Chegue cedo.');
    click('Avançar');
    rate(5);
    click('Finalizar');
    expect(el.textContent).toContain('É algum destes lugares?');
    click('Piauí');
    expect(sent.map((s) => [s.report.place.kind, s.confirmed])).toEqual([
      ['new', false],
      ['known', false],
    ]);
    await vi.advanceTimersByTimeAsync(2000);
    expect(navigateBack).toHaveBeenCalledWith(['/lugar', 'nao-existe']);
  });

  it('aberta por um prato, já vem com o lugar, o tipo e o prato', () => {
    const { el, click } = setup({ prato: 'arroz', texto: 'Muito bom' });
    expect(el.querySelector('.cc-sugestao__chosen')?.textContent).toContain('Boteco do França');
    click('Avançar');
    expect(el.querySelector('[aria-pressed=true]')?.textContent).toBe('Gastronômica');
    click('Avançar');
    expect(el.querySelector('.cc-sugestao__chosen')?.textContent).toContain('Arroz de polvo');
    click('Avançar');
    click('Pular');
    expect(el.querySelector('textarea')?.value).toBe('Muito bom');
  });

  it('o Conci ouve, procura parecidos, pergunta se achou e confirma', () => {
    const publishing = new Subject<PublishResult>();
    const { fixture, el, type, click, rate, conci } = setup({}, [publishing, { kind: 'published', placeId: 'piaui', dishId: null }]);
    const focus = (kind: 'focusin' | 'focusout'): void => {
      el.querySelector('input, textarea')?.dispatchEvent(new FocusEvent(kind, { bubbles: true }));
      fixture.detectChanges();
    };
    expect(conci()).toBe('resting');
    focus('focusin');
    expect(conci()).toBe('resting'); // na primeira, é o sol: dali ele cruza a tela
    type('relato-lugar', 'Piauhy');
    click('Avançar');
    const log: unknown[] = [];
    const snap = (when: string): void => {
      log.push([when, [...el.querySelectorAll('h1')].map((h) => h.textContent), [...el.querySelectorAll('input, textarea')].map((i) => i.id), document.activeElement?.tagName, conci()].flat().join(' | '));
    };
    for (const kind of ['focusin', 'focusout']) el.addEventListener(kind, (e) => log.push(`  ${kind} ${e.target instanceof Element ? e.target.tagName + '#' + e.target.id : ''}`));
    snap('depois do clique');
    fixture.detectChanges();
    snap('depois de mais um CD');
    focus('focusin');
    snap('depois do focusin');
    fixture.detectChanges();
    snap('e mais um CD');
    expect(log).toEqual([]);
    expect(conci()).toBe('listening');
    focus('focusout');
    expect(conci()).toBe('resting');
    click('Pular');
    click('Serviço');
    type('relato-texto', 'Chegue cedo.');
    click('Avançar');
    rate(5);
    click('Finalizar');
    expect(conci()).toBe('searching');
    publishing.next({ kind: 'similar', places: [{ id: 'piaui', name: 'Piauí', neighborhood: null }], dishes: [] });
    publishing.complete();
    fixture.detectChanges();
    expect(conci()).toBe('doubting');
    click('Piauí');
    expect(conci()).toBe('answering');
  });
});
