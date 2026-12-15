import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { filter, map } from 'rxjs';
import { NavFlutuante } from '../shared/ui/nav-flutuante/nav-flutuante';

/**
 * As quatro áreas do app (Concierge, Explorar, Salvos, Perfil) com o menu flutuante por cima. O fundo em
 * degradê fica aqui, parado; as telas rolam por dentro dele. Uma rota com `data: { nav: false }` (o detalhe do
 * prato) esconde o menu.
 */
@Component({
  selector: 'app-shell',
  imports: [IonRouterOutlet, NavFlutuante],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'shell' },
  template: `
    <ion-router-outlet />
    @if (showNav()) {
      <app-nav-flutuante />
    }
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
export class Shell {
  private readonly router = inject(Router);

  /** O menu aparece, a não ser que a rota mais funda peça o contrário. */
  protected readonly showNav = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => navAllowed(this.router.routerState.snapshot.root)),
    ),
    { initialValue: navAllowed(this.router.routerState.snapshot.root) },
  );
}

function navAllowed(route: ActivatedRouteSnapshot): boolean {
  let deepest = route;
  while (deepest.firstChild) deepest = deepest.firstChild;
  return deepest.data['nav'] !== false;
}
