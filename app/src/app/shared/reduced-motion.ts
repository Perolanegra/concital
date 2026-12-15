import { InjectionToken } from '@angular/core';

/** "Reduzir movimento" ligado no aparelho. A regra de CSS para as animações; isto é para o que o código move. */
export const prefersReducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const REDUCED_MOTION = new InjectionToken<boolean>('REDUCED_MOTION', { providedIn: 'root', factory: prefersReducedMotion });
