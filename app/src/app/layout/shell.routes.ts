import type { Routes } from '@angular/router';
import { provideCatalog } from '../catalog/catalog.providers';
import { provideCommunity } from '../community/community.providers';
import { provideConcierge } from '../concierge/concierge.providers';
import type { ConciScreen } from '../concierge/domain/conci-screen';
import { requireLogin } from '../features/entrar/require-login';
import { provideIdentity } from '../identity/identity.providers';
import { Shell } from './shell';

/** O que toda rota diz ao shell: como o Conci está nela (docs/conci.md) e se o menu aparece. */
const screen = (conci: ConciScreen, nav = true): { conci: ConciScreen; nav: boolean } => ({ conci, nav });

/** As quatro áreas do app e as telas que se empilham sobre elas, carregadas sob demanda com os providers dos contextos que usam. */
export const SHELL_ROUTES: Routes = [
  {
    path: '',
    component: Shell,
    providers: [provideIdentity(), provideCatalog(), provideCommunity(), provideConcierge()],
    children: [
      { path: 'concierge', data: screen('leads'), loadComponent: () => import('../features/concierge/concierge-page').then((m) => m.ConciergePage) },
      { path: 'buscar', data: screen('leads'), loadComponent: () => import('../features/busca/busca-page').then((m) => m.BuscaPage) },
      { path: 'salvos', data: screen('saved'), loadComponent: () => import('../features/salvos/salvos-page').then((m) => m.SalvosPage) },
      { path: 'perfil', data: screen('profile'), loadComponent: () => import('../features/perfil/perfil-page').then((m) => m.PerfilPage) },
      // Telas inteiras, sem o menu.
      { path: 'explorar', data: screen('explore', false), loadComponent: () => import('../features/explorar/explorar-page').then((m) => m.ExplorarPage) },
      { path: 'lista/:id', data: screen('list', false), loadComponent: () => import('../features/lista/lista-page').then((m) => m.ListaPage) },
      { path: 'prato/:id', data: screen('dish', false), loadComponent: () => import('../features/prato/prato-page').then((m) => m.PratoPage) },
      { path: 'lugar/:id', data: screen('place', false), loadComponent: () => import('../features/lugar/lugar-page').then((m) => m.LugarPage) },
      {
        path: 'relato',
        data: screen('leads', false),
        canActivate: [requireLogin],
        loadComponent: () => import('../features/relato/novo-relato-page').then((m) => m.NovoRelatoPage),
      },
      { path: 'entrar', data: screen('login', false), loadComponent: () => import('../features/entrar/entrar-page').then((m) => m.EntrarPage) },
      // Tela de testes dos estados do concierge: só pelo endereço, sem link no app.
      {
        path: 'lab/concierge',
        data: screen('leads', false),
        loadComponent: () => import('../features/lab-concierge/lab-concierge-page').then((m) => m.LabConciergePage),
      },
      { path: '', pathMatch: 'full', redirectTo: 'concierge' },
    ],
  },
];
