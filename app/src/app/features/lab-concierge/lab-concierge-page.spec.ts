import { TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular/provide';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { provideConcierge } from '../../concierge/concierge.providers';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { Shape } from '../../concierge/domain/shape';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { LabConciergePage } from './lab-concierge-page';

describe('LabConciergePage', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('toca a conversa: anoitece ao raciocinar e amanhece com a resposta', () => {
    TestBed.configureTestingModule({ providers: [provideIonicAngular(), provideConcierge(), { provide: REDUCED_MOTION, useValue: false }] });
    const fixture = TestBed.createComponent(LabConciergePage);
    const el: HTMLElement = fixture.nativeElement;
    const settle = (): void => {
      fixture.detectChanges();
      fixture.detectChanges();
    };
    const state = (): string | undefined => el.querySelector('.lab-concierge__state')?.textContent ?? undefined;
    settle();
    expect(state()).toBe('Em repouso');

    el.querySelector<HTMLButtonElement>('.lab-concierge__option')?.click();
    settle();
    expect(state()).toBe('Ouvindo');

    const seen: (string | undefined)[] = [];
    for (const ms of [3500, 4500, 6000, 5000, 5000]) {
      vi.advanceTimersByTime(ms);
      settle();
      seen.push(`${state()}${el.dataset['scenario'] === 'day' ? '' : ' de noite'}`);
    }
    expect(seen).toEqual(['Entendendo de noite', 'Procurando de noite', 'Decidindo de noite', 'Respondendo', 'Em repouso']);
  });
});

describe('LabConciergePage, os compartilháveis', () => {
  const render = () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideIonicAngular(), provideConcierge(), { provide: REDUCED_MOTION, useValue: true }] });
    const fixture = TestBed.createComponent(LabConciergePage);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const conci = TestBed.inject(ConciergeFacade);
    return { fixture, el, conci };
  };

  it('o que uma tela usa não oferece editar nem apagar; tocar no nome mostra o Conci assim', () => {
    const { fixture, el, conci } = render();
    const rows = [...el.querySelectorAll<HTMLElement>('.lab-concierge__row')];
    const row = (name: string): HTMLElement | undefined => rows.find((r) => r.querySelector('.lab-concierge__name')?.textContent?.trim() === name);
    expect(row('calmDrift')?.textContent).not.toContain('Editar');
    row('cometSearch')?.querySelector<HTMLButtonElement>('.lab-concierge__name')?.click();
    fixture.detectChanges();
    expect(conci.current()).toBe(BEHAVIORS.cometSearch);
  });

  it('o montador muda o Conci na hora e gera a entrada quando tem nome e descrição', () => {
    const { fixture, el, conci } = render();
    const fields = el.querySelectorAll<HTMLSelectElement | HTMLInputElement>('.lab-concierge__field .lab-concierge__input');
    const shape = fields[1];
    if (!(shape instanceof HTMLSelectElement)) throw new Error('sem a forma');
    shape.selectedIndex = Object.values(Shape).indexOf(Shape.Sun2d);
    shape.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(conci.behavior().shape).toBe(Shape.Sun2d);
    expect(el.querySelector('.lab-concierge__code')).toBeNull();
    const [name, description] = [fields[4], fields[5]];
    if (!name || !description) throw new Error('sem nome e descrição');
    name.value = 'sunnyDrift';
    name.dispatchEvent(new Event('input'));
    description.value = 'O anel de fogo flutuando, de dia.';
    description.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('.lab-concierge__code')?.textContent).toContain('sunnyDrift: BehaviorState.share({');
  });
});
