import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { NavFlutuante } from '../shared/ui/nav-flutuante/nav-flutuante';

/**
 * As quatro áreas do app (Concierge, Explorar, Salvos, Perfil) com o menu flutuante por cima. O fundo em
 * degradê fica aqui, parado; as telas rolam por dentro dele.
 */
@Component({
  selector: 'app-shell',
  imports: [IonRouterOutlet, NavFlutuante],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'shell' },
  template: `
    <ion-router-outlet />
    <app-nav-flutuante />
  `,
  styles: `
    // Bloco shell (BEM): a tela inteira, com o fundo do design system.
    :host {
      position: absolute;
      inset: 0;
      background: var(--screen-background);
    }
  `,
})
export class Shell {}
