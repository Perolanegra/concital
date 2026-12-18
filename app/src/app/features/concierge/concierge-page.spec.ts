import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular/nav-controller';
import { provideIonicAngular } from '@ionic/angular/provide';
import { of } from 'rxjs';
import { CatalogFacade, type CatalogState } from '../../catalog/application/catalog.facade';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { provideConcierge } from '../../concierge/concierge.providers';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { ConciOwner } from '../../concierge/domain/owner';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { ConciergePage } from './concierge-page';

const empty = toCatalog({ city: 'Salvador', places: [], dishes: [], lists: [] });

function render() {
  const state = signal<CatalogState>({ status: 'loading' });
  const error = signal<string | null>(null);
  TestBed.configureTestingModule({
    providers: [
      provideIonicAngular(),
      provideConcierge(),
      { provide: REDUCED_MOTION, useValue: true },
      { provide: NavController, useValue: {} },
      { provide: IdentityFacade, useValue: { user: signal(null) } },
      { provide: CatalogFacade, useValue: { state, error, city: signal('Salvador'), signatures: signal([]) } },
    ],
  });
  const fixture = TestBed.createComponent(ConciergePage);
  fixture.componentInstance.ionViewWillEnter();
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el, state, error, conci: TestBed.inject(ConciergeFacade) };
}

describe('ConciergePage', () => {
  it('o Conci procura enquanto o catálogo não chega, e descansa quando chega', () => {
    const { fixture, el, state, conci } = render();
    expect(conci.state()).toBe('searching');
    expect(el.querySelector('[role=status]')?.textContent).toContain('Abrindo o catálogo');
    state.set({ status: 'ready', catalog: empty });
    fixture.detectChanges();
    expect(conci.state()).toBe('resting');
  });

  it('sem o catálogo, ele não finge: diz o erro', () => {
    const { fixture, el, state, error, conci } = render();
    state.set({ status: 'error', message: 'Sem conexão.' });
    error.set('Sem conexão.');
    fixture.detectChanges();
    expect(conci.state()).toBe('empty');
    expect(el.querySelector('[role=status]')?.textContent).toContain('Sem conexão.');
  });

  it('ao voltar para a tela, o estado volta a ser o dela', () => {
    const { fixture, conci } = render();
    conci.change(BEHAVIORS.calmDrift, { id: ConciOwner.Lab, alive: of(true) });
    expect(conci.state()).toBe('resting');
    fixture.componentInstance.ionViewWillEnter();
    expect(conci.state()).toBe('searching');
  });
});
