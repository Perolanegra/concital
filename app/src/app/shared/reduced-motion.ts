import { InjectionToken } from '@angular/core';

/**
 * "Reduzir movimento" ligado no aparelho. A regra de CSS para as animações; isto é para o que o código move. Sem
 * `matchMedia` (fora do navegador), conta como desligado.
 */
export const prefersReducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const REDUCED_MOTION = new InjectionToken<boolean>('REDUCED_MOTION', { providedIn: 'root', factory: prefersReducedMotion });
