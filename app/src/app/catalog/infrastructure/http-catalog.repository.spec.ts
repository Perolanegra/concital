import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';
import { CatalogRepository } from '../domain/catalog.repository';
import type { CatalogDto } from './catalog.dto';
import { CATALOG_URL, HttpCatalogRepository } from './http-catalog.repository';

const dto: CatalogDto = {
  city: 'Salvador',
  places: [{ id: 'piaui', name: 'Piauí', aliases: [], neighborhood: null, address: null, payment: null, goodToKnow: null }],
  dishes: [{ id: 'piaui--lambreta', name: 'Lambreta', placeId: 'piaui', signature: true, priceApprox: null, portion: null, tags: [], listIds: [], reports: [] }],
  lists: [],
};

describe('HttpCatalogRepository', () => {
  it('lê o endereço configurado e entrega entidades do domínio', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CATALOG_URL, useValue: 'api/v1/catalog' },
        { provide: CatalogRepository, useClass: HttpCatalogRepository },
      ],
    });
    const repo = TestBed.inject(CatalogRepository);
    const http = TestBed.inject(HttpTestingController);

    const result = firstValueFrom(repo.catalog());
    http.expectOne('api/v1/catalog').flush(dto);
    http.verify();

    expect((await result).items[0]?.dish.name).toBe('Lambreta');
  });
});
