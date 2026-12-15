import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { IdentityFacade } from '../../identity/application/identity.facade';

/** Leva para Entrar e volta depois. Sem API no ar deixa passar: a tela explica que ainda não dá para publicar. */
export const requireLogin: CanActivateFn = (_route, state) => {
  const identity = inject(IdentityFacade);
  if (!identity.available || identity.user()) return true;
  return inject(Router).createUrlTree(['/entrar'], { queryParams: { para: state.url } });
};
