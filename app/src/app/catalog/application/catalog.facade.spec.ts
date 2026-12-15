import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { CatalogFacade } from './catalog.facade';
import { Catalog } from '../domain/catalog';
import { CatalogRepository } from '../domain/catalog.repository';
import { toCatalog } from '../infrastructure/catalog.mapper';
import type { CatalogDto } from '../infrastructure/catalog.dto';

const dto: CatalogDto = {
  city: 'Salvador',
  places: [{ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: null, address: null, payment: null, goodToKnow: null }],
  dishes: [
    { id: 'piaui--lambreta', name: 'Lambreta', placeId: 'piaui', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [{ id: 'r1', text: 'Sinistra.', author: 'Equipe Concital', stars: 0 }] },
  ],
  lists: [],
};

function facadeWith(repo: CatalogRepository): CatalogFacade {
  TestBed.configureTestingModule({ providers: [{ provide: CatalogRepository, useValue: repo }, CatalogFacade] });
  return TestBed.inject(CatalogFacade);
}

describe('CatalogFacade', () => {
  it('carregando → pronto, com os pares e os carros-chefes vindos do domínio', () => {
    const source = new Subject<Catalog>();
    const facade = facadeWith({ catalog: () => source });
    expect(facade.state().status).toBe('loading');
    expect(facade.items()).toEqual([]);
    source.next(toCatalog(dto));
    expect(facade.state().status).toBe('ready');
    expect(facade.city()).toBe('Salvador');
    expect(facade.signatures().map((i) => i.dish.name)).toEqual(['Lambreta']);
    expect(facade.items()[0]?.dish.topReport()?.text).toBe('Sinistra.');
  });

  it('erro do repositório vira estado de erro, com mensagem para a pessoa, sem derrubar a tela', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const facade = facadeWith({ catalog: () => throwError(() => new Error('sem rede')) });
    expect(facade.state().status).toBe('error');
    expect(facade.error()).toBe('Não foi possível carregar o catálogo. Tente de novo em instantes.');
    expect(facade.items()).toEqual([]);
  });
});
