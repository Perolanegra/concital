import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';

@Component({
  selector: 'app-perfil-page',
  imports: [IonContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ion-content>
      <div class="page">
        <h1 class="title">Perfil</h1>
        <p class="empty">Seu orçamento, seus bairros e o que você não come, para o concierge acertar mais</p>
      </div>
    </ion-content>
  `,
  styleUrl: '../page.scss',
})
export class PerfilPage {}
