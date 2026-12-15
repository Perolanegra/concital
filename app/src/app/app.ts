import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { IonApp } from '@ionic/angular/ion-app';
import { IonRouterOutlet } from '@ionic/angular/ion-router-outlet';

@Component({
  selector: 'app-root',
  imports: [IonApp, IonRouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ion-app><ion-router-outlet /></ion-app>`,
})
export class App {
  constructor() {
    // Tema claro ou escuro (tokens do design system), seguindo o sistema.
    const root = inject(DOCUMENT).documentElement;
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => root.setAttribute('data-theme', dark.matches ? 'dark' : 'light');
    apply();
    dark.addEventListener('change', apply);
    inject(DestroyRef).onDestroy(() => dark.removeEventListener('change', apply));
  }
}
