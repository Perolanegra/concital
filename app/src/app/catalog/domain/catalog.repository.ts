import type { Observable } from 'rxjs';
import type { Catalog } from './catalog';

/**
 * Porta do catálogo (classe abstrata usada como token de DI). Hoje a implementação lê o JSON semente; com a
 * API em Go, entra outra implementação e nada acima muda.
 */
export abstract class CatalogRepository {
  abstract catalog(): Observable<Catalog>;
}
