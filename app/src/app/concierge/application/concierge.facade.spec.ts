import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';
import { provideConcierge } from '../concierge.providers';
import { ConciergeFacade } from './concierge.facade';

describe('ConciergeFacade', () => {
  const setup = (): ConciergeFacade => {
    TestBed.configureTestingModule({ providers: [provideConcierge()] });
    return TestBed.inject(ConciergeFacade);
  };

  it('segue os passos do raciocínio, na ordem em que chegam', () => {
    const conci = setup();
    expect(conci.state()).toBe('resting');
    const steps = new Subject<string>();
    conci.follow(steps);
    const seen = ['understanding', 'searching', 'deciding', 'answering'].map((step) => {
      steps.next(step);
      return conci.state();
    });
    expect(seen).toEqual(['understanding', 'searching', 'deciding', 'answering']);
  });

  it('ignora um passo que este app não conhece', () => {
    const conci = setup();
    conci.follow(of('searching', 'comparing-prices'));
    expect(conci.state()).toBe('searching');
  });

  it('vale quem falou por último: o fluxo antigo não mexe mais nele', () => {
    const conci = setup();
    const old = new Subject<string>();
    conci.follow(old);
    conci.next('listening');
    old.next('deciding');
    expect(conci.state()).toBe('listening');
  });

  it('se o fluxo quebra, volta ao repouso e continua atendendo', () => {
    const conci = setup();
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    conci.next('searching');
    conci.follow(throwError(() => new Error('caiu')));
    expect(conci.state()).toBe('resting');
    conci.next('answering');
    expect(conci.state()).toBe('answering');
    log.mockRestore();
  });
});
