import { ChangeDetectionStrategy, Component, computed, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Subject, concat, map, of, switchMap, timer } from 'rxjs';

/** Fechado; abrindo, com o "Novo relato" em foco; ou aberto, em repouso. */
export type MenuState = 'closed' | 'focus' | 'open';

/** Quanto o "Novo relato" fica em foco, contando a abertura (uns 1,2 s). */
export const FOCUS_MS = 4200;

interface MenuItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
}

const ITEMS: readonly MenuItem[] = [
  { path: '/concierge', label: 'Concierge', icon: 'M4 18h16M6 18a6 6 0 0 1 12 0M12 9V7M10 7h4' },
  { path: '/explorar', label: 'Explorar', icon: 'M11 5a6 6 0 1 0 0 12a6 6 0 1 0 0-12M20 20l-4.5-4.5' },
  { path: '/salvos', label: 'Salvos', icon: 'M6 3h12v18l-6-4-6 4z' },
  { path: '/perfil', label: 'Perfil', icon: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21a8 8 0 0 1 16 0' },
];

/**
 * MenuLosango (design system): em repouso, um losango com garfo e faca. No toque ele gira, abre a barra para os
 * lados e vira o "mais" de novo relato. Tocar fora, Esc ou escolher uma área fecha.
 */
@Component({
  selector: 'app-menu-losango',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'cc-menu',
    '[class.cc-menu--focus]': "state() === 'focus'",
    '[class.cc-menu--open]': 'expanded()',
    '(keydown.escape)': "moves.next('close')",
  },
  template: `
    <button type="button" class="cc-menu__veil" aria-label="Fechar o menu" [inert]="!expanded()" (click)="moves.next('close')"></button>
    <nav class="cc-menu__bar" id="cc-menu-bar" aria-label="Navegação principal" [inert]="!expanded()">
      @for (item of items; track item.path) {
        <a
          class="cc-menu__item"
          routerLinkActive
          #link="routerLinkActive"
          [routerLink]="item.path"
          [style.--i]="$index"
          [attr.aria-label]="item.label"
          [attr.aria-current]="link.isActive ? 'page' : null"
          (click)="moves.next('close')"
        >
          <svg class="cc-menu__icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="item.icon" /></svg>
        </a>
      }
    </nav>
    <div class="cc-menu__tip" aria-hidden="true">
      <span class="cc-menu__tip-title">Novo relato</span>
      <span class="cc-menu__tip-text">Toque para contar como foi</span>
    </div>
    <button type="button" class="cc-menu__button" aria-controls="cc-menu-bar" [attr.aria-label]="expanded() ? 'Novo relato' : 'Abrir o menu'" [attr.aria-expanded]="expanded()" (click)="press()">
      <span class="cc-menu__diamond">
        <svg class="cc-menu__cutlery" width="34" height="34" viewBox="0 0 24 24" aria-hidden="true">
          <g transform="rotate(-45 12 12)">
            <path class="cc-menu__blade" d="M13.1 1.2C10.3 3.3 9.4 7.2 9.8 12.4H13.1Z" />
            <path class="cc-menu__handle" d="M12 12.6V22.6" />
          </g>
          <g transform="rotate(45 12 12)">
            <path d="M9.1 1.4V6.6a2.9 2.9 0 0 0 5.8 0V1.4M12 1.4V9.6" />
            <path class="cc-menu__handle" d="M12 9.6V22.6" />
          </g>
        </svg>
      </span>
    </button>
  `,
  styleUrl: './menu-losango.scss',
})
export class MenuLosango {
  /** Tocou no "mais", com o menu já aberto. */
  readonly newReport = output<void>();

  protected readonly items = ITEMS;
  protected readonly moves = new Subject<'open' | 'close'>();

  /** Abrir põe o "Novo relato" em foco, que se solta sozinho; fechar no meio cancela o foco. */
  protected readonly state = toSignal(
    this.moves.pipe(
      switchMap((move) => (move === 'close' ? of<MenuState>('closed') : concat(of<MenuState>('focus'), timer(FOCUS_MS).pipe(map((): MenuState => 'open'))))),
    ),
    { initialValue: 'closed' },
  );
  protected readonly expanded = computed(() => this.state() !== 'closed');

  protected press(): void {
    if (this.expanded()) this.newReport.emit();
    else this.moves.next('open');
  }
}
