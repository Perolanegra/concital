import type { Provider } from '@angular/core';
import { ConciergeFacade } from './application/concierge.facade';
import { GuideFacade } from './application/guide.facade';

/** O contexto do Conci: o estado dele, um só para o app inteiro, e o que ele diz de cada tela. */
export const provideConcierge = (): Provider[] => [ConciergeFacade, GuideFacade];
