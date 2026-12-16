import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IonModal } from '@ionic/angular/ion-modal';
import { provideIonicAngular } from '@ionic/angular/provide';
import { CatalogFacade, type CatalogState } from '../../catalog/application/catalog.facade';
import { toCatalog } from '../../catalog/infrastructure/catalog.mapper';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { provideConcierge } from '../../concierge/concierge.providers';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import { Conci } from './conci';

const catalog = toCatalog({
  city: 'Salvador',
  places: [{ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: 'Pituba', address: null, payment: null, goodToKnow: null }],
  dishes: [{ id: 'l1', name: 'Lambreta', placeId: 'piaui', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] }],
  lists: [],
});

function call(id: string) {
  const state = signal<CatalogState>({ status: 'loading' });
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIonicAngular(),
      provideConcierge(),
      { provide: REDUCED_MOTION, useValue: true },
      { provide: IdentityFacade, useValue: { available: false, user: signal(null) } },
      { provide: CatalogFacade, useValue: { state, find: (dish: string) => catalog.find(dish) } },
    ],
  });
  // No jsdom, o painel aberto de verdade disputa o foco sem parar.
  TestBed.overrideComponent(Conci, { remove: { imports: [IonModal] }, add: { schemas: [CUSTOM_ELEMENTS_SCHEMA] } });
  const fixture = TestBed.createComponent(Conci);
  fixture.componentRef.setInput('screen', 'dish');
  fixture.componentRef.setInput('id', id);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  el.querySelector<HTMLElement>('.conci__button')?.click();
  fixture.detectChanges();
  const load = (): void => {
    state.set({ status: 'ready', catalog });
    fixture.detectChanges();
  };
  return { load, conci: TestBed.inject(ConciergeFacade).state };
}

describe('Conci, o painel do ícone', () => {
  it('procura até o catálogo chegar, e então responde', () => {
    const { load, conci } = call('l1');
    expect(conci()).toBe('searching');
    load();
    expect(conci()).toBe('answering');
  });

  it('o que não está no catálogo, ele diz que não achou', () => {
    const { load, conci } = call('nao-existe');
    load();
    expect(conci()).toBe('empty');
  });
});
