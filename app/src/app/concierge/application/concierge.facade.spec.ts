import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, NEVER, Subject, throwError } from 'rxjs';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { BehaviorState } from '../domain/behavior';
import { BEHAVIORS } from '../domain/behaviors.seed';
import { ConciState } from '../domain/conci-state';
import { LockUntil, safetyMs } from '../domain/lock';
import { Motion } from '../domain/motion';
import { ConciOwner, type Owner } from '../domain/owner';
import { Scenario } from '../domain/scenario';
import { Shape } from '../domain/shape';
import { provideConcierge } from '../concierge.providers';
import { ConciergeFacade } from './concierge.facade';

const deciding = BehaviorState.create({ state: ConciState.Deciding, behavior: { shape: Shape.BlackHole, motion: Motion.Leap, scenario: Scenario.Night } });
const answering = BehaviorState.create({ state: ConciState.Answering, behavior: { shape: Shape.Sun2d, motion: Motion.Hop, scenario: Scenario.Day } });
const infinity = BehaviorState.create({
  state: ConciState.Resting,
  behavior: { shape: Shape.Sun, motion: Motion.Infinity, scenario: Scenario.Day },
  lock: { until: LockUntil.MotionEnd },
});
const SAFETY_MS = safetyMs(Motion.Infinity);

const owner = (id: ConciOwner): Owner & { readonly leave: () => void } => {
  const alive = new BehaviorSubject(true);
  return { id, alive, leave: () => alive.next(false) };
};

describe('ConciergeFacade', () => {
  const setup = (still = false): ConciergeFacade => {
    TestBed.configureTestingModule({ providers: [provideConcierge(), { provide: REDUCED_MOTION, useValue: still }] });
    return TestBed.inject(ConciergeFacade);
  };
  const lab = owner(ConciOwner.Lab);

  it('começa em repouso', () => {
    expect(setup().current()).toBe(BEHAVIORS.calmDrift);
  });

  it('mostra exatamente o comportamento pedido', () => {
    const conci = setup();
    conci.change(deciding, lab);
    expect(conci.state()).toBe(ConciState.Deciding);
    expect(conci.behavior()).toBe(deciding.behavior);
  });

  it('segue os passos do raciocínio, na ordem em que chegam', () => {
    const conci = setup();
    const steps = new Subject<BehaviorState>();
    conci.follow(steps, lab);
    const seen = [BEHAVIORS.cometSearch, deciding, answering].map((step) => {
      steps.next(step);
      return conci.current();
    });
    expect(seen).toEqual([BEHAVIORS.cometSearch, deciding, answering]);
  });

  it('vale quem falou por último: o fluxo antigo não mexe mais nele', () => {
    const conci = setup();
    const old = new Subject<BehaviorState>();
    conci.follow(old, lab);
    conci.change(answering, lab);
    old.next(deciding);
    expect(conci.current()).toBe(answering);
  });

  it('para de seguir o fluxo de um dono que deixou de valer', () => {
    const conci = setup();
    const report = owner(ConciOwner.Report);
    const steps = new Subject<BehaviorState>();
    conci.follow(steps, report);
    report.leave();
    steps.next(deciding);
    expect(conci.current()).toBe(BEHAVIORS.calmDrift);
  });

  it('se o fluxo quebra, volta ao repouso e continua atendendo', () => {
    const conci = setup();
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    conci.change(BEHAVIORS.cometSearch, lab);
    conci.follow(throwError(() => new Error('caiu')), lab);
    expect(conci.current()).toBe(BEHAVIORS.calmDrift);
    conci.change(answering, lab);
    expect(conci.current()).toBe(answering);
    log.mockRestore();
  });

  describe('recorrência, no desenvolvimento', () => {
    it('avisa uma vez quando a mesma combinação criada na hora chega de uma segunda origem', () => {
      const conci = setup();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      conci.change(answering, owner(ConciOwner.Report));
      conci.change(answering, owner(ConciOwner.Report));
      expect(warn).not.toHaveBeenCalled();
      conci.change(answering, owner(ConciOwner.Home));
      conci.change(answering, owner(ConciOwner.Search));
      expect(warn).toHaveBeenCalledOnce();
      expect(warn.mock.calls[0]?.[0]).toContain('candidato a compartilhar');
      warn.mockRestore();
    });

    it('avisa quando a combinação criada na hora já tem nome no seed', () => {
      const conci = setup();
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const { state, behavior } = BEHAVIORS.cometSearch;
      conci.change(BehaviorState.create({ state, behavior }), lab);
      expect(warn).not.toHaveBeenCalled(); // o lab mexe em tudo: não conta
      conci.change(BehaviorState.create({ state, behavior }), owner(ConciOwner.Home));
      expect(warn.mock.calls[0]?.[0]).toContain('BEHAVIORS.cometSearch');
      conci.change(BEHAVIORS.cometSearch, owner(ConciOwner.Search));
      expect(warn).toHaveBeenCalledOnce();
      warn.mockRestore();
    });
  });

  describe('trava e fila', () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    it('travado até o fim do movimento, guarda os pedidos e, ao soltar, vale o mais novo', () => {
      const conci = setup();
      const released: BehaviorState[] = [];
      conci.released.subscribe((ended) => released.push(ended));
      conci.change(infinity, lab);
      conci.change(deciding, owner(ConciOwner.Search));
      conci.change(answering, owner(ConciOwner.Home));
      expect(conci.current()).toBe(infinity);
      conci.motionEnded(infinity);
      expect(conci.current()).toBe(answering);
      expect(released).toEqual([infinity]);
    });

    it('de cada dono fica só o pedido mais novo', () => {
      const conci = setup();
      const home = owner(ConciOwner.Home);
      conci.change(infinity, lab);
      conci.change(answering, home);
      conci.change(deciding, owner(ConciOwner.Search));
      conci.change(BEHAVIORS.cometSearch, home);
      conci.motionEnded(infinity);
      expect(conci.current()).toBe(BEHAVIORS.cometSearch);
    });

    it('o pedido de um dono que deixou de valer sai da fila', () => {
      const conci = setup();
      const home = owner(ConciOwner.Home);
      conci.change(infinity, lab);
      conci.change(deciding, owner(ConciOwner.Search));
      conci.change(answering, home);
      home.leave();
      conci.motionEnded(infinity);
      expect(conci.current()).toBe(deciding);
    });

    it('o fim de outro movimento não solta a trava', () => {
      const conci = setup();
      conci.change(infinity, lab);
      conci.change(answering, owner(ConciOwner.Home));
      conci.motionEnded(answering);
      expect(conci.current()).toBe(infinity);
    });

    it('nunca prende para sempre: sem o aviso do fim, solta no limite de segurança', () => {
      const conci = setup();
      conci.change(infinity, lab);
      conci.change(answering, owner(ConciOwner.Home));
      vi.advanceTimersByTime(SAFETY_MS - 1);
      expect(conci.current()).toBe(infinity);
      vi.advanceTimersByTime(1);
      expect(conci.current()).toBe(answering);
    });

    it('com "reduzir movimento", não há o que esperar: solta na hora', () => {
      const conci = setup(true);
      const released: BehaviorState[] = [];
      conci.released.subscribe((ended) => released.push(ended));
      conci.change(infinity, lab);
      expect(released).toEqual([infinity]);
      conci.change(answering, owner(ConciOwner.Home));
      expect(conci.current()).toBe(answering);
    });

    it('travado por um fluxo, solta quando ele emite', () => {
      const conci = setup();
      const answer = new Subject<void>();
      const waiting = BehaviorState.create({
        state: ConciState.Searching,
        behavior: { shape: Shape.Neutrons, motion: Motion.Comet, scenario: Scenario.Night },
        lock: { until: answer },
      });
      conci.change(waiting, lab);
      conci.change(answering, owner(ConciOwner.Home));
      expect(conci.current()).toBe(waiting);
      answer.next();
      expect(conci.current()).toBe(answering);
    });

    it('a trava por um fluxo dura o que o fluxo durar: não tem limite de segurança', () => {
      const conci = setup();
      const forever = BehaviorState.create({ state: ConciState.Searching, behavior: { shape: Shape.Neutrons, motion: Motion.Comet, scenario: Scenario.Night }, lock: { until: NEVER } });
      conci.change(forever, lab);
      expect(conci.current()).toBe(forever);
      conci.change(answering, lab);
      expect(conci.current()).toBe(forever);
    });
  });
});
