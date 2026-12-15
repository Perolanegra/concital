import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadChildren: () => import('./layout/shell.routes').then((m) => m.SHELL_ROUTES) },
  { path: '**', redirectTo: 'concierge' },
];
