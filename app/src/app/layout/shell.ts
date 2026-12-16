import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { type ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';
import { Platform } from '@ionic/angular/platform';
import { filter, map } from 'rxjs';
import { Conci } from '../features/conci/conci';
import { CONCI_SCREENS, type ConciScreen } from '../features/conci/conci-guide';
import { MenuLosango } from '../shared/ui/menu-losango/menu-losango';
import { FullScreen } from './full-screen';
import { ScreenTransition } from './screen-transition';

/**
 * As quatro áreas do app (Concierge, Busca, Salvos, Perfil) com o menu em losango por cima. O fundo em
 * degradê fica aqui, parado; as telas rolam por dentro dele. Uma rota com `data: { nav: false }` (o detalhe do
 * prato) esconde o menu. O Conci também mora aqui: é um só, em qualquer tela (docs/conci.md). No iOS, o gesto de voltar (arrastar da borda) só vale ali: as áreas do menu são irmãs.
 */
@Component({
  selector: 'app-shell',
  imports: [Conci, IonRouterOutlet, MenuLosango],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'shell' },
  template: `
    <ion-router-outlet [animation]="transition" [swipeGesture]="isIos && !showNav()" />
    @if (showNav() && !fullScreen.on()) {
      <app-menu-losango animate.enter="shell__nav--entering" animate.leave="shell__nav--leaving" (newReport)="openReport()" />
    }
    @if (viewing(); as screen) {
      <app-conci class="shell__conci" [class.shell__conci--above-nav]="showNav()" animate.enter="shell__nav--entering" animate.leave="shell__nav--leaving" [screen]="screen" [id]="id()" />
    }
  `,
  styles: `
    // Bloco shell (BEM): a tela inteira, com o fundo do design system.
    :host {
      position: absolute;
      inset: 0;
      background: var(--screen-background);
    }

    // O Conci no canto de baixo, ao alcance do polegar. Com o menu na tela, sobe para a barra abrir sem passar por ele.
    .shell__conci {
      position: fixed;
      right: var(--space-6);
      bottom: calc(env(safe-area-inset-bottom) + var(--space-6));
      z-index: 9;
    }

    .shell__conci--above-nav {
      bottom: var(--menu-space);
    }

    // Digitando no celular, ele sai de cima do que a pessoa escreve.
    @media (pointer: coarse) {
      :host:has(:is(input, textarea):focus) .shell__conci {
        visibility: hidden;
      }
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
  private readonly nav = inject(NavController);
  protected readonly fullScreen = inject(FullScreen);
  protected readonly transition = inject(ScreenTransition).builder;
  protected readonly isIos = inject(Platform).is('ios');

  /** A rota mais funda: a tela que está na frente. */
  private readonly route = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => deepest(this.router.routerState.snapshot.root)),
    ),
    { initialValue: deepest(this.router.routerState.snapshot.root) },
  );

  /** O menu aparece, a não ser que a rota peça o contrário. */
  protected readonly showNav = computed(() => this.route().data['nav'] !== false);
  /** A tela de visualização em que o ícone representa o Conci; null onde ele mesmo conduz. */
  protected readonly viewing = computed((): ConciScreen | null => CONCI_SCREENS.find((screen) => screen !== 'leads' && screen === this.route().data['conci']) ?? null);
  protected readonly id = computed(() => this.route().paramMap.get('id') ?? '');

  protected openReport(): void {
    void this.nav.navigateForward('/relato');
  }
}

function deepest(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  let current = route;
  while (current.firstChild) current = current.firstChild;
  return current;
}
