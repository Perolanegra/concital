import { ChangeDetectionStrategy, Component, Injector, afterNextRender, effect, inject, viewChild } from '@angular/core';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { Botao } from '../../shared/ui/botao/botao';
import { CampoSugestao } from '../../shared/ui/campo-sugestao/campo-sugestao';
import { ConciergeFala } from '../../shared/ui/concierge-fala/concierge-fala';
import { Nota } from '../../shared/ui/nota/nota';
import { ReportFormFacade } from './report-form.facade';

/**
 * Novo relato, aberto pelo "mais" do menu: uma conversa com o Conci, tudo na mesma rota. Ele chega, cumprimenta e espera
 * a pessoa começar; cada campo sai de dentro dele, e ele reage a cada resposta antes da próxima pergunta (onde, em que
 * bairro, que experiência, como foi e a nota). O botão de seguir só aparece quando há resposta. O primeiro relato cria o lugar e o prato; antes de criar, a API pergunta se não é um dos parecidos. No
 * fim, a bola do concierge confirma e a pessoa volta para onde estava. Abre preenchida com ?prato=, ?lugar= e ?texto=.
 */
@Component({
  selector: 'app-novo-relato-page',
  imports: [IonContent, IonBackButton, Botao, CampoSugestao, ConciergeFala, Nota],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ReportFormFacade],
  host: { class: 'novo-relato-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      @if (form.published()) {
        <div class="novo-relato-page__done" role="status">
          <app-concierge-fala fala="Relato publicado" [state]="form.conciState()">
            <svg class="novo-relato-page__check cc-motion cc-motion--reveal" style="--motion-order: 3" width="56" height="56" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </app-concierge-fala>
        </div>
      } @else {
        <div class="page">
          <div class="detail__bar">
            @if (form.index() === 0) {
              <ion-back-button class="detail__back" defaultHref="/concierge" text="" aria-label="Voltar" />
            } @else {
              <button type="button" class="detail__back novo-relato-page__previous" aria-label="Voltar à pergunta anterior" (click)="form.goBack()">
                <svg class="novo-relato-page__arrow" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              </button>
            }
            @if (form.started()) {
              <span class="novo-relato-page__count">{{ form.index() + 1 }} de {{ form.total() }}</span>
            }
          </div>
          <div class="novo-relato-page__progress" [class.novo-relato-page__progress--on]="form.started()" aria-hidden="true">
            <div class="novo-relato-page__progress-bar" [style.transform]="'scaleX(' + (form.index() + 1) / form.total() + ')'"></div>
          </div>

          <div class="cc-stage" [class.novo-relato-page__stage--opening]="!form.started()" [class.novo-relato-page__stage--reacting]="form.reacting()">
            <app-concierge-fala class="cc-stage__ball novo-relato-page__ball" [fala]="form.speech()" [state]="form.conciState()" />

            <form class="form cc-stage__content novo-relato-page__answer" (focusin)="form.writing.set(isField($event.target))" (focusout)="form.writing.set(false)" (mousedown)="keepTyping($event)" (submit)="advance($event)">
              @if (!form.started()) {
                <button app-botao square type="button" class="novo-relato-page__start cc-motion cc-motion--reveal" style="--motion-order: 9" animate.leave="cc-motion--vanish" (click)="form.start()">Começar</button>
              } @else if (!form.reacting()) {
                @switch (form.step()) {
                  @case ('place') {
                    <div class="novo-relato-page__step cc-motion cc-motion--emerge" style="--motion-order: 2" animate.leave="cc-motion--absorb">
                      <div class="form__field">
                        <label class="form__label form__label--spoken" for="relato-lugar">Lugar</label>
                        <app-campo-sugestao inputId="relato-lugar" placeholder="Ex.: Piauí" [options]="form.placeOptions()" [(text)]="form.placeText" [(chosen)]="form.place" />
                      </div>
                    </div>
                  }
                  @case ('neighborhood') {
                    <div class="novo-relato-page__step cc-motion cc-motion--emerge" animate.leave="cc-motion--absorb">
                      <div class="form__field">
                        <label class="form__label form__label--spoken" for="relato-bairro">Bairro</label>
                        <input class="form__input" id="relato-bairro" #hood maxlength="80" placeholder="Ex.: Pituba" [value]="form.neighborhood()" (input)="form.neighborhood.set(hood.value)" />
                        <p class="form__hint">Quem procurar pelo bairro acha seu relato</p>
                      </div>
                    </div>
                  }
                  @case ('experience') {
                    <div class="novo-relato-page__step cc-motion cc-motion--emerge" animate.leave="cc-motion--absorb">
                      <div class="form__field">
                        <label class="form__label form__label--spoken" for="relato-experiencia">Experiência</label>
                        <select class="form__input form__input--select" id="relato-experiencia" #kind (change)="form.choose(kind.value)">
                          <option value="" disabled [selected]="!form.experience()">Escolha uma</option>
                          @for (option of form.experiences; track option.kind) {
                            <option [value]="option.kind" [selected]="form.experience() === option.kind">{{ option.label }}</option>
                          }
                        </select>
                      </div>
                      @if (form.experience() === 'food') {
                        <div class="novo-relato-page__step cc-motion cc-motion--rise">
                          <div class="form__field">
                            <label class="form__label" for="relato-prato">Prato</label>
                            <app-campo-sugestao inputId="relato-prato" placeholder="Ex.: Lambreta" [options]="form.dishOptions()" [(text)]="form.dishText" [(chosen)]="form.dish" />
                          </div>
                          <div class="form__field">
                            <label class="form__label" for="relato-preco">Valor</label>
                            <input class="form__input form__input--short" id="relato-preco" #cost inputmode="decimal" placeholder="Ex.: 59,90" [value]="form.price()" (input)="form.price.set(cost.value)" />
                            <p class="form__hint">Opcional</p>
                          </div>
                        </div>
                      }
                    </div>
                  }
                  @case ('story') {
                    <div class="novo-relato-page__step cc-motion cc-motion--emerge" animate.leave="cc-motion--absorb">
                      <textarea class="form__input form__input--long" id="relato-texto" #story aria-label="Conte sua experiência" maxlength="1000" placeholder="Conte como foi sua experiência, o que tava bom..." [value]="form.text()" (input)="form.text.set(story.value)"></textarea>
                    </div>
                  }
                  @case ('rating') {
                    <div class="novo-relato-page__step cc-motion cc-motion--emerge" animate.leave="cc-motion--absorb">
                      <p class="novo-relato-page__lead">Qual a sua nota para essa experiência? Vale até 5 estrelas.</p>
                      <app-nota class="novo-relato-page__rating" [(value)]="form.rating" />
                    </div>
                  }
                }

                @if (form.similar(); as similar) {
                  <section class="novo-relato-page__similar" aria-labelledby="relato-parecidos" role="alert">
                    <h2 class="novo-relato-page__question" id="relato-parecidos">{{ similar.question }}</h2>
                    @for (match of similar.matches; track match.id) {
                      <button app-botao square type="button" (click)="form.pick(similar.what, match)">{{ match.name }}{{ match.neighborhood ? ' · ' + match.neighborhood : '' }}</button>
                    }
                    <button type="button" class="novo-relato-page__other" (click)="form.send(true)">{{ similar.other }}</button>
                  </section>
                } @else {
                  @if (form.error(); as message) {
                    <p class="form__error" role="alert">{{ message }}</p>
                  }
                  @if (form.answered()) {
                    <button app-botao square class="cc-motion cc-motion--reveal" style="--motion-order: 1" animate.leave="cc-motion--vanish" type="submit" [disabled]="form.blocked()">
                      {{ form.action() }}
                    </button>
                  }
                }
              }
              @if (form.previewOnly()) {
                <p class="novo-relato-page__notice">Esta versão é só uma prévia da tela: publicar depende do servidor, que ainda não está no ar.</p>
              }
            </form>
          </div>
        </div>
      }
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss', '../form.scss', './novo-relato-page.scss'],
})
export class NovoRelatoPage {
  protected readonly form = inject(ReportFormFacade);
  private readonly fala = viewChild(ConciergeFala);
  private readonly injector = inject(Injector);

  constructor() {
    // A cada fala nova, leva o foco a ela, para o leitor de tela dizê-la. A primeira, ele já encontra ao abrir a tela.
    let first = true;
    effect(() => {
      this.form.speech();
      if (!first) afterNextRender(() => this.fala()?.focus(), { injector: this.injector });
      first = false;
    });
  }

  /** O Ionic chama a cada vez que a tela entra. */
  ionViewWillEnter(): void {
    this.form.enter();
  }

  protected isField(target: EventTarget | null): boolean {
    return target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && target.type !== 'radio');
  }

  /** Tocar num botão não tira o foco do campo: o palco não se move debaixo do dedo. */
  protected keepTyping(event: Event): void {
    if (event.target instanceof Element && event.target.closest('button')) event.preventDefault();
  }

  protected advance(event: Event): void {
    event.preventDefault();
    this.form.advance();
  }
}
