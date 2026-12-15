import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { PratoCard } from '../../shared/ui/prato-card/prato-card';

/** Explorar sem o concierge: todos os pratos do catálogo. Filtros por bairro, lista e tipo vêm na Fase 3. */
@Component({
  selector: 'app-explorar-page',
  imports: [IonContent, PratoCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ion-content>
      <div class="page">
        <h1 class="page__title">Explorar</h1>
        @for (item of catalog.items(); track item.dish.id) {
          <app-prato-card [dish]="item.dish" [place]="item.place" />
        } @empty {
          <p class="page__empty">{{ catalog.error() ?? 'Carregando o catálogo' }}</p>
        }
      </div>
    </ion-content>
  `,
  styleUrl: '../page.scss',
})
export class ExplorarPage {
  protected readonly catalog = inject(CatalogFacade);
}
