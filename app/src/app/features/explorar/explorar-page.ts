import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { PratoCard } from '../../shared/ui/prato-card/prato-card';

/** Explorar sem o concierge: todos os pratos do catálogo e, no fim, os lugares. Filtros por bairro, lista e tipo vêm na Fase 3. */
@Component({
  selector: 'app-explorar-page',
  imports: [RouterLink, IonContent, PratoCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ion-content>
      <div class="page">
        <h1 class="page__title">Explorar</h1>
        @for (item of catalog.items(); track item.dish.id) {
          <app-prato-card [dish]="item.dish" [place]="item.place" (open)="openDish(item.dish.id)" />
        } @empty {
          <p class="page__empty">{{ catalog.error() ?? 'Carregando o catálogo' }}</p>
        }
        @if (catalog.places().length) {
          <section class="explorar-page__places" aria-labelledby="explorar-lugares">
            <h2 class="page__title" id="explorar-lugares">Lugares</h2>
            @for (place of catalog.places(); track place.id) {
              <a class="explorar-page__place" [routerLink]="['/lugar', place.id]">
                {{ place.name }}
                @if (place.neighborhood; as hood) {
                  <span class="explorar-page__hood">· {{ hood }}</span>
                }
              </a>
            }
          </section>
        }
      </div>
    </ion-content>
  `,
  styleUrl: '../page.scss',
  styles: `
    // Bloco explorar-page (BEM).
    .explorar-page {
      &__places {
        display: flex;
        flex-direction: column;
      }

      &__place {
        padding: var(--space-3) 0;
        border-bottom: 1px solid var(--divider);
        color: var(--ink);
        font: var(--text-heading);
        text-decoration: none;
      }

      &__hood {
        color: var(--ink-muted);
        font-weight: 400;
      }
    }
  `,
})
export class ExplorarPage {
  protected readonly catalog = inject(CatalogFacade);
  private readonly nav = inject(NavController);

  /** Tocar no card abre o detalhe do prato. */
  protected openDish(id: string): void {
    void this.nav.navigateForward(['/prato', id]);
  }
}
