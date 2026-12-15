import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../shared/api-url';
import { IdentityFacade } from '../application/identity.facade';
import type { Session } from '../domain/session';
import { SessionStore } from '../domain/session.store';
import { provideIdentity } from '../identity.providers';

const session = (n: number): Session => ({ accessToken: `acesso-${n}`, refreshToken: `refresh-${n}`, user: { id: 'u', name: 'Ana' } });

describe('authInterceptor', () => {
  function setup(): { http: HttpClient; api: HttpTestingController; identity: IdentityFacade; saved: (Session | null)[] } {
    const saved: (Session | null)[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideIdentity(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'api/v1' },
        { provide: SessionStore, useValue: { read: () => session(1), write: (s: Session | null) => saved.push(s) } },
      ],
    });
    return { http: TestBed.inject(HttpClient), api: TestBed.inject(HttpTestingController), identity: TestBed.inject(IdentityFacade), saved };
  }
  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  it('leva o token só nos pedidos à API', () => {
    const { http, api } = setup();
    http.get('api/v1/catalog').subscribe();
    http.get('catalogo/salvador.json').subscribe();
    expect(api.expectOne('api/v1/catalog').request.headers.get('Authorization')).toBe('Bearer acesso-1');
    expect(api.expectOne('catalogo/salvador.json').request.headers.has('Authorization')).toBe(false);
  });

  it('token vencido: dois pedidos simultâneos renovam uma vez só e se repetem', () => {
    const { http, api, saved } = setup();
    const done: string[] = [];
    http.get('api/v1/a').subscribe(() => done.push('a'));
    http.get('api/v1/b').subscribe(() => done.push('b'));
    api.expectOne('api/v1/a').flush(null, unauthorized);
    api.expectOne('api/v1/b').flush(null, unauthorized);
    api.expectOne('api/v1/auth/refresh').flush(session(2));
    for (const path of ['a', 'b']) {
      const retry = api.expectOne(`api/v1/${path}`);
      expect(retry.request.headers.get('Authorization')).toBe('Bearer acesso-2');
      retry.flush({});
    }
    expect(done).toEqual(['a', 'b']);
    expect(saved).toEqual([session(2)]);
  });

  it('sessão vencida: sai e repete o pedido sem login', () => {
    const { http, api, identity } = setup();
    http.get('api/v1/catalog').subscribe();
    api.expectOne('api/v1/catalog').flush(null, unauthorized);
    api.expectOne('api/v1/auth/refresh').flush(null, unauthorized);
    expect(api.expectOne('api/v1/catalog').request.headers.has('Authorization')).toBe(false);
    expect(identity.user()).toBeNull();
  });
});
