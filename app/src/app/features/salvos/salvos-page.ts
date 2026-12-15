import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';

@Component({
  selector: 'app-salvos-page',
  imports: [IonContent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ion-content>
      <div class="page">
        <h1 class="page__title">Salvos</h1>
        <p class="page__empty">Os pratos que você salvar aparecem aqui</p>
      </div>
    </ion-content>
  `,
  styleUrl: '../page.scss',
})
export class SalvosPage {}
