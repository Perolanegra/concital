import type { Provider } from '@angular/core';
import { CommunityFacade } from './application/community.facade';
import { CommunityRepository } from './domain/community.repository';
import { HttpCommunityRepository } from './infrastructure/http-community.repository';

/** O contexto community. Precisa do catalog e do identity na mesma rota ou acima. */
export function provideCommunity(): Provider[] {
  return [{ provide: CommunityRepository, useClass: HttpCommunityRepository }, CommunityFacade];
}
