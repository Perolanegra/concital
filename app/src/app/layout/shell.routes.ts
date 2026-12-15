import type { Routes } from '@angular/router';
import { provideCatalog } from '../catalog/catalog.providers';
import { Shell } from './shell';

/** As quatro áreas do app e o detalhe do prato, carregados sob demanda com os providers dos contextos que usam. */
export const SHELL_ROUTES: Routes = [
  {
    path: '',
    component: Shell,
    providers: [provideCatalog()],
    children: [
      { path: 'concierge', loadComponent: () => import('../features/concierge/concierge-page').then((m) => m.ConciergePage) },
      { path: 'explorar', loadComponent: () => import('../features/explorar/explorar-page').then((m) => m.ExplorarPage) },
      { path: 'salvos', loadComponent: () => import('../features/salvos/salvos-page').then((m) => m.SalvosPage) },
      { path: 'perfil', loadComponent: () => import('../features/perfil/perfil-page').then((m) => m.PerfilPage) },
      // O detalhe é a tela inteira do prato: sem o menu flutuante.
      { path: 'prato/:id', data: { nav: false }, loadComponent: () => import('../features/prato/prato-page').then((m) => m.PratoPage) },
      { path: '', pathMatch: 'full', redirectTo: 'concierge' },
    ],
  },
];
