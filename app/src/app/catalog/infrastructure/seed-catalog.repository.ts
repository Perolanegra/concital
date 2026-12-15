import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { type Observable, map, shareReplay } from 'rxjs';
import type { Catalog } from '../domain/catalog';
import { CatalogRepository } from '../domain/catalog.repository';
import type { CatalogDto } from './catalog.dto';
import { toCatalog } from './catalog.mapper';

/** Catálogo semente: o JSON gerado do CSV (`npm run seed`), servido em /catalogo/salvador.json. */
@Injectable()
export class SeedCatalogRepository extends CatalogRepository {
  private readonly catalog$: Observable<Catalog> = inject(HttpClient)
    .get<CatalogDto>('catalogo/salvador.json')
    .pipe(map(toCatalog), shareReplay({ bufferSize: 1, refCount: false }));

  catalog(): Observable<Catalog> {
    return this.catalog$;
  }
}
