import { TestBed } from '@angular/core/testing';
import { CatalogRepository } from './catalog.repository';
import { CatalogStore } from './catalog.store';
import type { Catalog } from './catalog.model';

const catalog: Catalog = {
  city: 'Salvador',
  places: [{ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: null, address: null, payment: null, goodToKnow: null }],
  dishes: [
    { id: 'piaui--lambreta', name: 'Lambreta', placeId: 'piaui', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] },
    { id: 'piaui--caranguejo', name: 'Caranguejo', placeId: 'piaui', signature: false, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] },
    // Prato de um lugar que não existe no catálogo: fica de fora (nada inventado).
    { id: 'x--y', name: 'Fantasma', placeId: 'x', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] },
  ],
  lists: [],
};

describe('CatalogStore', () => {
  it('monta os pares prato + lugar, só com lugares que existem, e separa os carros-chefes', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: CatalogRepository, useValue: { load: () => Promise.resolve(catalog) } }] });
    const store = TestBed.inject(CatalogStore);
    await Promise.resolve();
    expect(store.loaded()).toBe(true);
    expect(store.items().map((i) => `${i.dish.name}@${i.place.name}`)).toEqual(['Lambreta@Piauí', 'Caranguejo@Piauí']);
    expect(store.signatures().map((i) => i.dish.name)).toEqual(['Lambreta']);
  });

  it('erro de carga vira mensagem', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: CatalogRepository, useValue: { load: () => Promise.reject(new Error('sem rede')) } }] });
    const store = TestBed.inject(CatalogStore);
    await Promise.resolve();
    await Promise.resolve();
    expect(store.error()).toBe('sem rede');
  });
});
