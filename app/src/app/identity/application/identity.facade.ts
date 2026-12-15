import { Injectable, computed, inject, signal } from '@angular/core';
import { EMPTY, type Observable, catchError, defer, finalize, map, of, share, tap, throwError } from 'rxjs';
import { API_URL } from '../../shared/api-url';
import { IdentityRepository } from '../domain/identity.repository';
import { AccessError, type Session, type User } from '../domain/session';
import { SessionStore } from '../domain/session.store';

/** Quem está usando o app: entrar, criar conta, sair e manter a sessão viva. */
@Injectable()
export class IdentityFacade {
  private readonly repository = inject(IdentityRepository);
  private readonly storage = inject(SessionStore);
  private readonly session = signal(this.storage.read());
  /** A renovação em andamento, para pedidos simultâneos usarem a mesma: o refresh token vale uma vez só. */
  private renewal: Observable<string | null> | null = null;

  /** Sem API no ar, não há como entrar. */
  readonly available = inject(API_URL) !== null;
  readonly user = computed<User | null>(() => this.session()?.user ?? null);
  readonly accessToken = computed(() => this.session()?.accessToken ?? null);

  login(email: string, password: string): Observable<Session> {
    return this.repository.login(email, password).pipe(tap((s) => this.keep(s)));
  }

  register(name: string, email: string, password: string): Observable<Session> {
    return this.repository.register(name, email, password).pipe(tap((s) => this.keep(s)));
  }

  /** Sai deste aparelho na hora; a API é avisada, mas não precisa responder. */
  logout(): void {
    const session = this.session();
    this.keep(null);
    if (session) this.repository.logout(session.refreshToken).pipe(catchError(() => EMPTY)).subscribe();
  }

  /** Um access token novo; null se a sessão venceu (e a pessoa saiu). Sem rede, falha e mantém a sessão. */
  renew(): Observable<string | null> {
    this.renewal ??= defer(() => {
      const session = this.session();
      return session ? this.repository.refresh(session.refreshToken) : throwError(() => new AccessError('expired'));
    }).pipe(
      tap((s) => this.keep(s)),
      map((s) => s.accessToken),
      catchError((e: unknown) => {
        if (!(e instanceof AccessError) || e.reason !== 'expired') return throwError(() => e);
        this.keep(null);
        return of(null);
      }),
      finalize(() => (this.renewal = null)),
      share(),
    );
    return this.renewal;
  }

  private keep(session: Session | null): void {
    this.session.set(session);
    this.storage.write(session);
  }
}
