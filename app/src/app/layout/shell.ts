import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { NavFlutuante } from '../shared/ui/nav-flutuante/nav-flutuante';

/** As quatro áreas do app (Concierge, Explorar, Salvos, Perfil) com o menu flutuante por cima. */
@Component({
  selector: 'app-shell',
  imports: [IonRouterOutlet, NavFlutuante],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ion-router-outlet />
    <app-nav-flutuante />
  `,
})
export class Shell {}
