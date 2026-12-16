import type { Provider } from '@angular/core';
import { ConciergeFacade } from './application/concierge.facade';

/** O contexto do Conci: o estado dele, um só para o app inteiro. */
export const provideConcierge = (): Provider[] => [ConciergeFacade];
