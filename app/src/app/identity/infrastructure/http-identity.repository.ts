import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { type Observable, catchError, throwError, timeout } from 'rxjs';
import { API_URL } from '../../shared/api-url';
import { IdentityRepository } from '../domain/identity.repository';
import { AccessError, type AccessFailure, type Session } from '../domain/session';

const TIMEOUT_MS = 10_000;

/** A conta pela API em Go. A resposta tem a mesma forma da Session. */
@Injectable()
export class HttpIdentityRepository extends IdentityRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/auth`;

  register(name: string, email: string, password: string): Observable<Session> {
    return this.post<Session>('register', { name, email, password }, 'invalid');
  }

  login(email: string, password: string): Observable<Session> {
    return this.post<Session>('login', { email, password }, 'bad-login');
  }

  refresh(refreshToken: string): Observable<Session> {
    return this.post<Session>('refresh', { refreshToken }, 'expired');
  }

  logout(refreshToken: string): Observable<void> {
    return this.post<void>('logout', { refreshToken }, 'expired');
  }

  private post<T>(action: string, body: object, on401: AccessFailure): Observable<T> {
    return this.http.post<T>(`${this.url}/${action}`, body).pipe(
      timeout(TIMEOUT_MS),
      catchError((e: unknown) => throwError(() => new AccessError(reasonOf(e, on401)))),
    );
  }
}

function reasonOf(error: unknown, on401: AccessFailure): AccessFailure {
  if (!(error instanceof HttpErrorResponse)) return 'unavailable';
  if (error.status === 401) return on401;
  if (error.status === 409) return 'email-taken';
  return error.status === 422 ? 'invalid' : 'unavailable';
}
