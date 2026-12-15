import { Routes } from '@angular/router';
import { Shell } from './layout/shell';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: 'concierge', loadComponent: () => import('./pages/concierge/concierge-page').then((m) => m.ConciergePage) },
      { path: 'explorar', loadComponent: () => import('./pages/explorar/explorar-page').then((m) => m.ExplorarPage) },
      { path: 'salvos', loadComponent: () => import('./pages/salvos/salvos-page').then((m) => m.SalvosPage) },
      { path: 'perfil', loadComponent: () => import('./pages/perfil/perfil-page').then((m) => m.PerfilPage) },
      { path: '', pathMatch: 'full', redirectTo: 'concierge' },
    ],
  },
  { path: '**', redirectTo: 'concierge' },
];
