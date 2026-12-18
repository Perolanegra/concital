import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { BehaviorState } from '../domain/behavior';
import { BEHAVIORS } from '../domain/behaviors.seed';
import { ConciState } from '../domain/conci-state';
import { Motion } from '../domain/motion';
import { Scenario } from '../domain/scenario';
import { Shape } from '../domain/shape';
import { provideConcierge } from '../concierge.providers';
import { ConciergeFacade } from './concierge.facade';

const deciding = BehaviorState.create({ state: ConciState.Deciding, behavior: { shape: Shape.BlackHole, motion: Motion.Leap, scenario: Scenario.Night } });
const answering = BehaviorState.create({ state: ConciState.Answering, behavior: { shape: Shape.Sun2d, motion: Motion.Hop, scenario: Scenario.Day } });

describe('ConciergeFacade', () => {
  const setup = (): ConciergeFacade => {
    TestBed.configureTestingModule({ providers: [provideConcierge()] });
    return TestBed.inject(ConciergeFacade);
  };

  it('começa em repouso', () => {
    expect(setup().current()).toBe(BEHAVIORS.calmDrift);
  });

  it('mostra exatamente o comportamento pedido', () => {
    const conci = setup();
    conci.change(deciding);
    expect(conci.state()).toBe(ConciState.Deciding);
    expect(conci.behavior()).toBe(deciding.behavior);
  });

  it('segue os passos do raciocínio, na ordem em que chegam', () => {
    const conci = setup();
    const steps = new Subject<BehaviorState>();
    conci.follow(steps);
    const seen = [BEHAVIORS.cometSearch, deciding, answering].map((step) => {
      steps.next(step);
      return conci.current();
    });
    expect(seen).toEqual([BEHAVIORS.cometSearch, deciding, answering]);
  });

  it('vale quem falou por último: o fluxo antigo não mexe mais nele', () => {
    const conci = setup();
    const old = new Subject<BehaviorState>();
    conci.follow(old);
    conci.change(answering);
    old.next(deciding);
    expect(conci.current()).toBe(answering);
  });

  it('se o fluxo quebra, volta ao repouso e continua atendendo', () => {
    const conci = setup();
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    conci.change(BEHAVIORS.cometSearch);
    conci.follow(throwError(() => new Error('caiu')));
    expect(conci.current()).toBe(BEHAVIORS.calmDrift);
    conci.change(answering);
    expect(conci.current()).toBe(answering);
    log.mockRestore();
  });
});
