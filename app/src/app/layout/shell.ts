import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { Platform } from '@ionic/angular/platform';
import { ToastController } from '@ionic/angular/toast-controller';
import { filter, map } from 'rxjs';
import { MenuLosango } from '../shared/ui/menu-losango/menu-losango';
import { ScreenTransition } from './screen-transition';

/**
 * As quatro áreas do app (Concierge, Explorar, Salvos, Perfil) com o menu em losango por cima. O fundo em
 * degradê fica aqui, parado; as telas rolam por dentro dele. Uma rota com `data: { nav: false }` (o detalhe do
 * prato) esconde o menu. No iOS, o gesto de voltar (arrastar da borda) só vale ali: as áreas do menu são irmãs.
 */
@Component({
  selector: 'app-shell',
  imports: [IonRouterOutlet, MenuLosango],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'shell' },
  template: `
    <ion-router-outlet [animation]="transition" [swipeGesture]="isIos && !showNav()" />
    @if (showNav()) {
      <app-menu-losango animate.enter="shell__nav--entering" animate.leave="shell__nav--leaving" (newReport)="reportSoon()" />
    }
  `,
  styles: `
    // Bloco shell (BEM): a tela inteira, com o fundo do design system.
    :host {
      position: absolute;
      inset: 0;
      background: var(--screen-background);
    }

    // O menu some ao abrir o detalhe e volta com as áreas, no tempo da transição das telas.
    .shell {
      &__nav--entering {
        animation: shell-nav-fade 240ms ease-out both;
      }

      &__nav--leaving {
        animation: shell-nav-fade 160ms ease-in reverse both;
        pointer-events: none;
      }
    }

    @keyframes shell-nav-fade {
      from {
        opacity: 0;
      }
    }
  `,
})
export class Shell {
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);
  protected readonly transition = inject(ScreenTransition).builder;
  protected readonly isIos = inject(Platform).is('ios');

  /** O menu aparece, a não ser que a rota mais funda peça o contrário. */
  protected readonly showNav = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => navAllowed(this.router.routerState.snapshot.root)),
    ),
    { initialValue: navAllowed(this.router.routerState.snapshot.root) },
  );

  /** A tela de novo relato ainda não existe, e contar como foi precisa do login: por enquanto, avisa. */
  protected async reportSoon(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Contar como foi chega com o login.', duration: 2500, position: 'top' });
    await toast.present();
  }
}

function navAllowed(route: ActivatedRouteSnapshot): boolean {
  let deepest = route;
  while (deepest.firstChild) deepest = deepest.firstChild;
  return deepest.data['nav'] !== false;
}
