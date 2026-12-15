import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { Catalog } from './catalog.model';

/**
 * De onde vem o catálogo. Hoje é o JSON semente gerado do CSV (`npm run seed`); quando houver o
 * backend em Go, entra outra implementação e as telas não mudam.
 */
export abstract class CatalogRepository {
  abstract load(): Promise<Catalog>;
}

@Injectable()
export class SeedCatalogRepository extends CatalogRepository {
  private readonly http = inject(HttpClient);
  private cached: Promise<Catalog> | null = null;

  load(): Promise<Catalog> {
    this.cached ??= firstValueFrom(this.http.get<Catalog>('catalogo/salvador.json'));
    return this.cached;
  }
}
