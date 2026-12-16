import { Injectable, type Signal, computed, inject } from '@angular/core';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { IdentityFacade } from '../../identity/application/identity.facade';
import type { ViewedScreen } from '../domain/conci-screen';
import { Guide } from '../domain/guide';
import { TOPICS } from './guide-topics';

/** O que o Conci tem a dizer da tela em que a pessoa está, sempre em dia com o catálogo e com a conta dela. */
@Injectable()
export class GuideFacade {
  private readonly catalog = inject(CatalogFacade);
  private readonly identity = inject(IdentityFacade);

  guideFor(screen: Signal<ViewedScreen>, id: Signal<string>): Signal<Guide> {
    return computed(() =>
      Guide.create(
        TOPICS[screen()]({
          id: id(),
          catalog: this.catalog.state(),
          guest: this.identity.available && !this.identity.user(),
        }),
      ),
    );
  }
}
