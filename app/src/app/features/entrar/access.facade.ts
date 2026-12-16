import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { type Observable, Subject, catchError, exhaustMap, map, of, startWith, tap } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { AccessError, type AccessFailure } from '../../identity/domain/session';

export interface Attempt {
  /** Vazio ao entrar: só existe ao criar conta. */
  readonly name: string;
  readonly email: string;
  readonly password: string;
}

type Outcome = { readonly status: 'idle' | 'sending' } | { readonly status: 'failed'; readonly message: string };

const IDLE: Outcome = { status: 'idle' };
const OFFLINE = 'Não deu para falar com o servidor. Tente de novo em instantes.';
const MESSAGES: Readonly<Record<AccessFailure, string>> = {
  'bad-login': 'E-mail ou senha não conferem.',
  'email-taken': 'Já existe uma conta com esse e-mail.',
  invalid: 'Confira os dados: o e-mail parece errado ou a senha é curta.',
  expired: OFFLINE,
  unavailable: OFFLINE,
};

/** Entrar ou criar conta, e voltar para onde a pessoa ia (?para=). Registrada pela tela. */
@Injectable()
export class AccessFacade {
  private readonly identity = inject(IdentityFacade);
  private readonly catalog = inject(CatalogFacade);
  private readonly nav = inject(NavController);
  private readonly next = inject(ActivatedRoute).snapshot.queryParamMap.get('para') ?? '/perfil';

  readonly creating = signal(false);
  private readonly attempts = new Subject<Attempt>();
  private readonly outcome = toSignal(this.attempts.pipe(exhaustMap((attempt) => this.enter(attempt))), { initialValue: IDLE });
  readonly sending = computed(() => this.outcome().status === 'sending');
  readonly error = computed(() => {
    const outcome = this.outcome();
    return outcome.status === 'failed' ? outcome.message : null;
  });

  submit(attempt: Attempt): void {
    this.attempts.next(attempt);
  }

  private enter({ name, email, password }: Attempt): Observable<Outcome> {
    const session = this.creating() ? this.identity.register(name, email, password) : this.identity.login(email, password);
    return session.pipe(
      tap(() => {
        this.catalog.reload(); // agora com as estrelas que a pessoa já deu
        void this.nav.navigateRoot(this.next);
      }),
      map(() => IDLE),
      catchError((e: unknown) => of<Outcome>({ status: 'failed', message: e instanceof AccessError ? MESSAGES[e.reason] : OFFLINE })),
      startWith<Outcome>({ status: 'sending' }),
    );
  }
}
