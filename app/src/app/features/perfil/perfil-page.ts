import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { Botao } from '../../shared/ui/botao/botao';

@Component({
  selector: 'app-perfil-page',
  imports: [RouterLink, IonContent, Botao],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ion-content>
      <div class="page">
        <h1 class="page__title">{{ identity.user()?.name ?? 'Perfil' }}</h1>
        <p class="page__empty">Seu orçamento, seus bairros e o que você não come, para o concierge acertar mais</p>
        @if (identity.user()) {
          <button app-botao type="button" (click)="leave()">Sair</button>
        } @else if (identity.available) {
          <a app-botao routerLink="/entrar">Entrar ou criar conta</a>
        }
      </div>
    </ion-content>
  `,
  styleUrl: '../page.scss',
})
export class PerfilPage {
  protected readonly identity = inject(IdentityFacade);
  private readonly catalog = inject(CatalogFacade);

  protected leave(): void {
    this.identity.logout();
    this.catalog.reload(); // sem as estrelas de quem saiu
  }
}
