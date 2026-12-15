import type { Session } from './session';

/** Porta de onde a sessão fica guardada no aparelho, para continuar dentro ao reabrir o app. */
export abstract class SessionStore {
  abstract read(): Session | null;
  abstract write(session: Session | null): void;
}
