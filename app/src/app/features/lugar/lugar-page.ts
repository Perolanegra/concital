import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { Botao } from '../../shared/ui/botao/botao';
import { Chip } from '../../shared/ui/chip/chip';
import { Estrelas } from '../../shared/ui/estrelas/estrelas';
import { PratoCard } from '../../shared/ui/prato-card/prato-card';
import { Relato } from '../../shared/ui/relato/relato';
import { StarAction } from '../star-action';

/** Detalhe do lugar: o bom saber, os pratos e os relatos que falam só dele. */
@Component({
  selector: 'app-lugar-page',
  imports: [RouterLink, IonContent, IonBackButton, Botao, Chip, Estrelas, PratoCard, Relato],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [StarAction],
  host: { class: 'lugar-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      <div class="page">
        <div class="detail__bar">
          <ion-back-button class="detail__back" defaultHref="/explorar" text="" aria-label="Voltar" />
        </div>
        @if (place(); as place) {
          <header class="lugar-page__identity">
            <h1 class="lugar-page__name">{{ place.name }}</h1>
            @if (where(); as where) {
              <p class="lugar-page__where">{{ where }}</p>
            }
          </header>
          @if (place.goodToKnow || place.payment) {
            <div class="lugar-page__chips">
              @if (place.goodToKnow; as good) {
                <app-chip tone="aviso">{{ good }}</app-chip>
              }
              @if (place.payment; as payment) {
                <app-chip tone="info">{{ payment }}</app-chip>
              }
            </div>
          }
          @for (dish of dishes(); track dish.id) {
            <app-prato-card [dish]="dish" [place]="place" (open)="openDish(dish.id)" />
          }
          @if (place.reports.length) {
            <section class="detail__section" aria-labelledby="lugar-relatos">
              <h2 class="detail__section-title" id="lugar-relatos">Relatos sobre o lugar</h2>
              @if (place.rating(); as rating) {
                <app-estrelas [value]="rating.average" [showNumber]="true" />
              }
              @for (report of place.reports; track report.id) {
                <app-relato [report]="report" [canReply]="false" (star)="stars.toggle(report)" />
              }
            </section>
          }
          <a app-botao routerLink="/relato" [queryParams]="{ lugar: place.id }">Contar como foi</a>
        } @else {
          <p class="page__empty">{{ catalog.error() ?? (catalog.state().status === 'loading' ? 'Carregando o lugar' : 'Esse lugar não está no catálogo.') }}</p>
        }
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss'],
  styles: `
    // Bloco lugar-page (BEM).
    .lugar-page {
      &__identity {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
      }

      &__name {
        margin: 0;
        font: var(--text-display);
        letter-spacing: -0.01em;
      }

      &__where {
        margin: 0;
        font: var(--text-body);
        color: var(--ink-muted);
      }

      &__chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
      }
    }
  `,
})
export class LugarPage {
  protected readonly catalog = inject(CatalogFacade);
  protected readonly stars = inject(StarAction);
  private readonly nav = inject(NavController);
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly place = computed(() => this.catalog.findPlace(this.id));
  protected readonly dishes = computed(() => this.catalog.dishesOf(this.id));
  protected readonly where = computed(() => [this.place()?.address, this.place()?.neighborhood].filter(Boolean).join(' · '));

  protected openDish(id: string): void {
    void this.nav.navigateForward(['/prato', id]);
  }
}
