export interface User {
  readonly id: string;
  readonly name: string;
}

/** Uma sessão aberta: quem é, e os tokens que a API devolve. */
export interface Session {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly user: User;
}

/** Por que não deu para entrar. */
export type AccessFailure = 'bad-login' | 'email-taken' | 'invalid' | 'expired' | 'unavailable';

export class AccessError extends Error {
  override readonly name = 'AccessError';

  constructor(readonly reason: AccessFailure) {
    super(reason);
  }
}
