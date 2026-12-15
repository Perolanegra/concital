import type { Provider } from '@angular/core';
import { CatalogFacade } from './application/catalog.facade';
import { CatalogRepository } from './domain/catalog.repository';
import { SeedCatalogRepository } from './infrastructure/seed-catalog.repository';

/**
 * As dependências do contexto catalog, registradas na rota das telas (carregada sob demanda), fora do
 * bundle inicial. Trocar a semente pela API em Go é trocar o useClass aqui.
 */
export function provideCatalog(): Provider[] {
  return [{ provide: CatalogRepository, useClass: SeedCatalogRepository }, CatalogFacade];
}
