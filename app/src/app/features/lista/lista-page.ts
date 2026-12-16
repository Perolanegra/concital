import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { PratoCard } from '../../shared/ui/prato-card/prato-card';

/** Uma lista curada (ex.: Lambretas de Salvador): os pratos dela, na ordem da lista. */
@Component({
  selector: 'app-lista-page',
  imports: [IonContent, IonBackButton, PratoCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lista-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      <div class="page">
        <div class="detail__bar">
          <ion-back-button class="detail__back" defaultHref="/buscar" text="" aria-label="Voltar" />
        </div>
        @if (list(); as list) {
          <h1 class="page__title">{{ list.name }}</h1>
          @if (list.description; as description) {
            <p class="page__empty">{{ description }}</p>
          }
          @for (item of items(); track item.dish.id) {
            <app-prato-card [dish]="item.dish" [place]="item.place" (open)="openDish(item.dish.id)" />
          }
        } @else {
          <p class="page__empty">{{ catalog.error() ?? (catalog.state().status === 'loading' ? 'Carregando a lista' : 'Essa lista não existe.') }}</p>
        }
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss'],
})
export class ListaPage {
  protected readonly catalog = inject(CatalogFacade);
  private readonly nav = inject(NavController);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly list = computed(() => this.catalog.findList(this.id));
  protected readonly items = computed(() => {
    const list = this.list();
    return list ? this.catalog.itemsOf(list) : [];
  });

  protected openDish(id: string): void {
    void this.nav.navigateForward(['/prato', id]);
  }
}
