import type { Observable } from 'rxjs';
import type { Session } from './session';

/** Porta da conta. Toda falha chega como AccessError. */
export abstract class IdentityRepository {
  abstract register(name: string, email: string, password: string): Observable<Session>;
  abstract login(email: string, password: string): Observable<Session>;
  /** Troca o refresh token, que vale uma vez só, por uma sessão nova. */
  abstract refresh(refreshToken: string): Observable<Session>;
  abstract logout(refreshToken: string): Observable<void>;
}
