import { TestBed } from '@angular/core/testing';
import { provideIonicAngular } from '@ionic/angular/provide';
import { provideConcierge } from '../../concierge/concierge.providers';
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
      seen.push(`${state()}${el.classList.contains('lab-concierge--night') ? ' de noite' : ''}`);
    }
    expect(seen).toEqual(['Entendendo de noite', 'Procurando de noite', 'Decidindo de noite', 'Respondendo', 'Em repouso']);
  });
});
