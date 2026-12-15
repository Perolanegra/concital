import { Injectable, InjectionToken, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable, map, shareReplay, timeout } from 'rxjs';
import type { Catalog } from '../domain/catalog';
import { CatalogRepository } from '../domain/catalog.repository';
import type { CatalogDto } from './catalog.dto';
import { toCatalog } from './catalog.mapper';

/** Endereço do catálogo: o JSON semente ou a API em Go, que respondem no mesmo formato (CatalogDto). */
export const CATALOG_URL = new InjectionToken<string>('CATALOG_URL');

/** Sem resposta nesse tempo, a tela sai de "carregando" e mostra o erro. */
const TIMEOUT_MS = 10_000;

/** Lê o catálogo por HTTP uma vez e compartilha o resultado com quem pedir depois. */
@Injectable()
export class HttpCatalogRepository extends CatalogRepository {
  private readonly catalog$: Observable<Catalog> = inject(HttpClient)
    .get<CatalogDto>(inject(CATALOG_URL))
    .pipe(timeout(TIMEOUT_MS), map(toCatalog), shareReplay({ bufferSize: 1, refCount: false }));

  catalog(): Observable<Catalog> {
    return this.catalog$;
  }
}
