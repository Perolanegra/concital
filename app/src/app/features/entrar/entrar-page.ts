import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { type Observable, Subject, catchError, exhaustMap, map, of, startWith, tap } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { AccessError, type AccessFailure } from '../../identity/domain/session';
import { Botao } from '../../shared/ui/botao/botao';

interface Attempt {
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

/** Entrar ou criar conta, numa tela só. Depois, volta para onde a pessoa ia (?para=). */
@Component({
  selector: 'app-entrar-page',
  imports: [IonContent, IonBackButton, Botao],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'entrar-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      <div class="page">
        <div class="detail__bar">
          <ion-back-button class="detail__back" defaultHref="/perfil" text="" aria-label="Voltar" />
        </div>
        <h1 class="page__title">{{ creating() ? 'Crie sua conta' : 'Entre na sua conta' }}</h1>
        <form class="form" (submit)="submit($event, email.value, password.value)">
          @if (creating()) {
            <div class="form__field">
              <label class="form__label" for="entrar-nome">Nome</label>
              <input class="form__input" id="entrar-nome" #nameField autocomplete="name" maxlength="60" required />
              <p class="form__hint">Aparece nos seus relatos</p>
            </div>
          }
          <div class="form__field">
            <label class="form__label" for="entrar-email">E-mail</label>
            <input class="form__input" id="entrar-email" #email type="email" autocomplete="email" required />
          </div>
          <div class="form__field">
            <label class="form__label" for="entrar-senha">Senha</label>
            <input class="form__input" id="entrar-senha" #password type="password" minlength="8" maxlength="128" required [autocomplete]="creating() ? 'new-password' : 'current-password'" />
            @if (creating()) {
              <p class="form__hint">Pelo menos 8 caracteres</p>
            }
          </div>
          @if (error(); as message) {
            <p class="form__error" role="alert">{{ message }}</p>
          }
          <button app-botao type="submit" [disabled]="outcome().status === 'sending'">{{ creating() ? 'Criar conta' : 'Entrar' }}</button>
        </form>
        <button type="button" class="entrar-page__switch" (click)="creating.set(!creating())">{{ creating() ? 'Já tenho conta' : 'Ainda não tenho conta' }}</button>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss', '../form.scss'],
  styles: `
    .entrar-page__switch {
      align-self: center;
      min-height: 44px;
      padding: 0 var(--space-4);
      border: 0;
      background: none;
      color: var(--ink);
      font: 600 15px/22px var(--font-sans);
      text-decoration: underline;
      cursor: pointer;
    }
  `,
})
export class EntrarPage {
  private readonly identity = inject(IdentityFacade);
  private readonly catalog = inject(CatalogFacade);
  private readonly nav = inject(NavController);
  private readonly next = inject(ActivatedRoute).snapshot.queryParamMap.get('para') ?? '/perfil';

  protected readonly creating = signal(false);
  /** Só existe ao criar conta. */
  private readonly name = viewChild<ElementRef<HTMLInputElement>>('nameField');

  private readonly attempts = new Subject<Attempt>();
  protected readonly outcome = toSignal(this.attempts.pipe(exhaustMap((attempt) => this.enter(attempt))), { initialValue: IDLE });
  protected readonly error = computed(() => {
    const outcome = this.outcome();
    return outcome.status === 'failed' ? outcome.message : null;
  });

  protected submit(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.attempts.next({ name: this.name()?.nativeElement.value ?? '', email, password });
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
