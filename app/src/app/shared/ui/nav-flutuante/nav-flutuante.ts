import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** NavFlutuante (design system): menu de ícones solto da borda; o item ativo é um bloco azul. */
@Component({
  selector: 'app-nav-flutuante',
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="cc-nav" aria-label="Navegação principal">
      <a class="cc-nav__link" routerLink="/concierge" routerLinkActive #c="routerLinkActive" [attr.aria-current]="c.isActive ? 'page' : null" aria-label="Concierge">
        <svg class="cc-nav__icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
      </a>
      <a class="cc-nav__link" routerLink="/explorar" routerLinkActive #e="routerLinkActive" [attr.aria-current]="e.isActive ? 'page' : null" aria-label="Explorar">
        <svg class="cc-nav__icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></svg>
      </a>
      <a class="cc-nav__link" routerLink="/salvos" routerLinkActive #s="routerLinkActive" [attr.aria-current]="s.isActive ? 'page' : null" aria-label="Salvos">
        <svg class="cc-nav__icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
      </a>
      <a class="cc-nav__link" routerLink="/perfil" routerLinkActive #p="routerLinkActive" [attr.aria-current]="p.isActive ? 'page' : null" aria-label="Perfil">
        <svg class="cc-nav__icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
      </a>
    </nav>
  `,
  styles: `
    // Bloco cc-nav (BEM). O host só posiciona o menu, solto da borda.
    :host {
      position: fixed;
      left: var(--space-4);
      right: var(--space-4);
      bottom: calc(20px + env(safe-area-inset-bottom));
      z-index: 10;
      display: flex;
      justify-content: center;
    }

    .cc-nav {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--space-1);
      box-sizing: border-box;
      width: 100%;
      max-width: 420px;
      height: 60px;
      padding: 6px;
      background: var(--mar-soft);
      border: 1px solid var(--mar-line);
      border-radius: 10px;
      box-shadow: var(--shadow-card);

      &__link {
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-sm);
        color: var(--mar);
        transition: background-color 160ms ease, color 160ms ease;

        // Estado pelo atributo ARIA, sem classe duplicada.
        &[aria-current='page'] {
          background: var(--mar);
          color: var(--on-mar);
        }
      }

      &__icon {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }
  `,
})
export class NavFlutuante {}
