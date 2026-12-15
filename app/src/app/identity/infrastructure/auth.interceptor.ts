import { HttpErrorResponse, type HttpHandlerFn, type HttpInterceptorFn, type HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { API_URL } from '../../shared/api-url';
import { IdentityFacade } from '../application/identity.facade';

/** Leva o access token nos pedidos à API. Se ele venceu, renova a sessão e repete o pedido uma vez. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const url = inject(API_URL);
  if (!url || !request.url.startsWith(url) || request.url.startsWith(`${url}/auth/`)) return next(request);
  const identity = inject(IdentityFacade);
  const token = identity.accessToken();
  if (!token) return next(request);
  return send(request, next, token).pipe(
    catchError((e: unknown) => {
      if (!(e instanceof HttpErrorResponse) || e.status !== 401) return throwError(() => e);
      return identity.renew().pipe(switchMap((fresh) => send(request, next, fresh)));
    }),
  );
};

function send(request: HttpRequest<unknown>, next: HttpHandlerFn, token: string | null): ReturnType<HttpHandlerFn> {
  return next(token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request);
}
