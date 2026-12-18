import { TestBed } from '@angular/core/testing';
import { BehaviorState } from '../../../concierge/domain/behavior';
import { BEHAVIORS } from '../../../concierge/domain/behaviors.seed';
import { ConciState } from '../../../concierge/domain/conci-state';
import { Motion } from '../../../concierge/domain/motion';
import { Scenario } from '../../../concierge/domain/scenario';
import { Shape } from '../../../concierge/domain/shape';
import { REDUCED_MOTION } from '../../reduced-motion';
import { ConciergePresenca } from './concierge-presenca';

const listening = BehaviorState.create({ state: ConciState.Listening, behavior: { shape: Shape.Sun2d, motion: Motion.Spring, scenario: Scenario.Day } });
const doubting = BehaviorState.create({ state: ConciState.Doubting, behavior: { shape: Shape.PixelSunConfused, motion: Motion.Roll, scenario: Scenario.Dusk } });
const thinkingStill = BehaviorState.create({ state: ConciState.Searching, behavior: { shape: Shape.Neutrons, motion: Motion.Still, scenario: Scenario.Night } });

function render(still = false) {
  TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: still }] });
  const fixture = TestBed.createComponent(ConciergePresenca);
  const el: HTMLElement = fixture.nativeElement;
  const show = (behavior: BehaviorState): void => {
    fixture.componentRef.setInput('behaviorState', behavior);
    fixture.detectChanges();
    fixture.detectChanges();
  };
  show(BEHAVIORS.calmDrift);
  const body = (): string | undefined => el.querySelector<HTMLElement>('.cc-movimento__corpo')?.style.transform;
  return { fixture, show, el, body };
}

describe('ConciergePresenca', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('desenha a forma pedida', () => {
    const { el, show } = render();
    expect(el.querySelector('app-bola-fundo')).not.toBeNull();
    show(listening);
    expect(el.querySelector('app-forma-fogo')).not.toBeNull();
    show(doubting);
    expect(el.querySelector('app-forma-solzinho')).not.toBeNull();
  });

  it('o brilho em volta vem do estado', () => {
    const { el, show } = render();
    show(listening);
    expect(el.style.getPropertyValue('--intensity')).toBe('0.25');
  });

  it('não troca sozinho: fica no comportamento pedido', () => {
    const { fixture, show } = render();
    show(BEHAVIORS.cometSearch);
    vi.advanceTimersByTime(60_000);
    expect(fixture.componentInstance.shape()).toBe(Shape.Neutrons);
    expect(fixture.componentInstance.motion()).toBe(Motion.Comet);
  });

  it('onde a tela não anoitece, o cenário vale só em volta dele, com o próprio pedaço de noite', () => {
    const { fixture, el, show } = render();
    show(doubting);
    expect(el.dataset['scenario']).toBeUndefined();
    expect(el.querySelector('.cc-presenca__ceu')).toBeNull();
    fixture.componentRef.setInput('ownScenario', true);
    fixture.detectChanges();
    expect(el.dataset['scenario']).toBe(Scenario.Dusk);
    expect(el.querySelector('.cc-presenca__ceu')).not.toBeNull();
    show(listening);
    expect(el.dataset['scenario']).toBe(Scenario.Day);
  });

  it('se move como o movimento pedido', () => {
    const { fixture, show, body } = render();
    show(BEHAVIORS.cometSearch);
    const before = body();
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(body()).not.toBe(before);
  });

  it('parado, não sai do meio', () => {
    const { fixture, show, body } = render();
    show(thinkingStill);
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(body()).toContain('translate(0%, 0%)');
  });

  it('com "reduzir movimento", o corpo não sai do lugar', () => {
    const { fixture, show, body } = render(true);
    show(BEHAVIORS.cometSearch);
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(body()).toContain('translate(0%, 0%)');
  });
});
