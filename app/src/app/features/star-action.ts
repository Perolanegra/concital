import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { ToastController } from '@ionic/angular/toast-controller';
import type { Report } from '../catalog/domain/report';
import { CommunityFacade } from '../community/application/community.facade';
import { IdentityFacade } from '../identity/application/identity.facade';

/** Dar estrela num relato, igual em toda tela que mostra relatos. Registrada por quem usa. */
@Injectable()
export class StarAction {
  private readonly community = inject(CommunityFacade);
  private readonly identity = inject(IdentityFacade);
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** false quando a pessoa precisa entrar antes: ela vai para Entrar e volta para onde estava. */
  toggle(report: Report): boolean {
    if (!this.identity.available) {
      void this.explain();
      return true;
    }
    if (!this.identity.user()) {
      void this.nav.navigateForward('/entrar', { queryParams: { para: this.router.url } });
      return false;
    }
    this.community.toggleStar(report);
    return true;
  }

  private async explain(): Promise<void> {
    const toast = await this.toasts.create({ message: 'Nesta versão ainda não dá para dar estrela.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
