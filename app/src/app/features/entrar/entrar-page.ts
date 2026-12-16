import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { Botao } from '../../shared/ui/botao/botao';
import { AccessFacade } from './access.facade';

/** Entrar ou criar conta, numa tela só. Depois, volta para onde a pessoa ia (?para=). */
@Component({
  selector: 'app-entrar-page',
  imports: [IonContent, IonBackButton, Botao],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccessFacade],
  host: { class: 'entrar-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      <div class="page">
        <div class="detail__bar">
          <ion-back-button class="detail__back" defaultHref="/perfil" text="" aria-label="Voltar" />
        </div>
        <h1 class="page__title">{{ access.creating() ? 'Crie sua conta' : 'Entre na sua conta' }}</h1>
        <form class="form" (submit)="submit($event, email.value, password.value)">
          @if (access.creating()) {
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
            <input class="form__input" id="entrar-senha" #password type="password" minlength="8" maxlength="128" required [autocomplete]="access.creating() ? 'new-password' : 'current-password'" />
            @if (access.creating()) {
              <p class="form__hint">Pelo menos 8 caracteres</p>
            }
          </div>
          @if (access.error(); as message) {
            <p class="form__error" role="alert">{{ message }}</p>
          }
          <button app-botao type="submit" [disabled]="access.sending()">{{ access.creating() ? 'Criar conta' : 'Entrar' }}</button>
        </form>
        <button type="button" class="entrar-page__switch" (click)="access.creating.set(!access.creating())">{{ access.creating() ? 'Já tenho conta' : 'Ainda não tenho conta' }}</button>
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
  protected readonly access = inject(AccessFacade);
  /** Só existe ao criar conta. */
  private readonly name = viewChild<ElementRef<HTMLInputElement>>('nameField');

  protected submit(event: Event, email: string, password: string): void {
    event.preventDefault();
    this.access.submit({ name: this.name()?.nativeElement.value ?? '', email, password });
  }
}
