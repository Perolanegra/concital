import { provideHttpClient, withInterceptors } from '@angular/common/http';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { IdentityFacade } from './application/identity.facade';
import { IdentityRepository } from './domain/identity.repository';
import { SessionStore } from './domain/session.store';
import { authInterceptor } from './infrastructure/auth.interceptor';
import { HttpIdentityRepository } from './infrastructure/http-identity.repository';
import { LocalSessionStore } from './infrastructure/local-session.store';

/** O contexto identity, com o HttpClient que leva a sessão nos pedidos à API. */
export function provideIdentity(): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(withInterceptors([authInterceptor])),
    { provide: SessionStore, useClass: LocalSessionStore },
    { provide: IdentityRepository, useClass: HttpIdentityRepository },
    IdentityFacade,
  ];
}
