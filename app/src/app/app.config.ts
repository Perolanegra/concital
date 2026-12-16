import { chevronBackOutline } from 'ionicons/icons';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/provide';
import { routes } from './app.routes';
import { prefersReducedMotion } from './shared/reduced-motion';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // "Reduzir movimento" ligado: o Ionic anima por JavaScript, então a regra de CSS não o alcança.
    provideIonicAngular({ animated: !prefersReducedMotion(), backButtonIcon: chevronBackOutline }),
  ],
};
