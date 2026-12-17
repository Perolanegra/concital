import { TestBed } from '@angular/core/testing';
import type { ConciergeState } from '../../../concierge/domain/concierge-state';
import { REDUCED_MOTION } from '../../reduced-motion';
import { ConciergePresenca } from './concierge-presenca';

function render(still = false) {
  TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: still }] });
  const fixture = TestBed.createComponent(ConciergePresenca);
  const el: HTMLElement = fixture.nativeElement;
  const show = (state: ConciergeState): void => {
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
    fixture.detectChanges();
  };
  show('resting');
  return { fixture, show, el };
}

describe('ConciergePresenca', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('em repouso é o sol', () => {
    expect(render().el.querySelector('app-bola-fundo')).not.toBeNull();
  });

  it('muda de forma e de intensidade com o estado', () => {
    const { el, show } = render();
    show('listening');
    expect(el.querySelector('app-forma-fogo')).not.toBeNull();
    expect(el.style.getPropertyValue('--intensity')).toBe('0.25');
    show('doubting');
    expect(el.querySelector('app-forma-solzinho')).not.toBeNull();
  });

  it('troca de forma quando o estado demora ou a tela pede', () => {
    const { fixture, show } = render();
    show('searching');
    const first = fixture.componentInstance.form();
    vi.advanceTimersByTime(12_000);
    const second = fixture.componentInstance.form();
    expect(second).not.toBe(first);
    fixture.componentInstance.swap();
    expect(fixture.componentInstance.form()).toBe(first);
  });

  it('com "reduzir movimento", não troca sozinho', () => {
    const { fixture, show } = render(true);
    show('searching');
    const first = fixture.componentInstance.form();
    vi.advanceTimersByTime(60_000);
    expect(fixture.componentInstance.form()).toBe(first);
  });

  it('onde a tela não anoitece, a forma clara traz o próprio pedaço de noite', () => {
    const { fixture, el, show } = render();
    show('doubting');
    expect(el.querySelector('.cc-presenca__ceu')).toBeNull();
    fixture.componentRef.setInput('ownNight', true);
    fixture.detectChanges();
    expect(el.querySelector('.cc-presenca__ceu')).not.toBeNull();
    show('listening');
    expect(el.querySelector('.cc-presenca__forma:not(.cc-presenca__forma--leaving) .cc-presenca__ceu')).toBeNull();
  });

  it('cada estado tem o seu movimento, e ele se mexe', () => {
    const { fixture, el, show } = render();
    const body = (): string | undefined => el.querySelector<HTMLElement>('.cc-movimento__corpo')?.style.transform;
    expect(fixture.componentInstance.motion()).toBe('drift');
    show('searching');
    expect(fixture.componentInstance.motion()).toBe('comet');
    const before = body();
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(body()).not.toBe(before);
  });

  it('com palavras em cima, fica parado', () => {
    const { fixture, show } = render();
    fixture.componentRef.setInput('withWords', true);
    show('listening');
    expect(fixture.componentInstance.motion()).toBeNull();
    show('searching');
    expect(fixture.componentInstance.motion()).toBe('comet');
  });

  it('o movimento que a tela pede vale no lugar do que o estado daria', () => {
    const { fixture, show } = render();
    fixture.componentRef.setInput('withWords', true);
    fixture.componentRef.setInput('wander', 'hop');
    show('listening');
    expect(fixture.componentInstance.motion()).toBe('hop');
    fixture.componentRef.setInput('wander', null);
    expect(fixture.componentInstance.motion()).toBeNull();
  });

  it('com "reduzir movimento", o corpo não sai do lugar', () => {
    const { fixture, el, show } = render(true);
    show('searching');
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(el.querySelector<HTMLElement>('.cc-movimento__corpo')?.style.transform).toContain('translate(0%, 0%)');
  });
});
