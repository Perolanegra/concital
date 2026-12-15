import type { Provider } from '@angular/core';
import { environment } from '../../environments/environment';
import { CatalogFacade } from './application/catalog.facade';
import { CatalogRepository } from './domain/catalog.repository';
import { CATALOG_URL, HttpCatalogRepository } from './infrastructure/http-catalog.repository';

/**
 * As dependências do contexto catalog, registradas na rota das telas (carregada sob demanda), fora do
 * bundle inicial. A origem do catálogo (semente ou API) vem do ambiente.
 */
export function provideCatalog(): Provider[] {
  return [
    { provide: CATALOG_URL, useValue: environment.catalogUrl },
    { provide: CatalogRepository, useClass: HttpCatalogRepository },
    CatalogFacade,
  ];
}
