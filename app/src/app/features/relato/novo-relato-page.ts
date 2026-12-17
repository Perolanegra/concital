import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { Botao } from '../../shared/ui/botao/botao';
import { CampoSugestao } from '../../shared/ui/campo-sugestao/campo-sugestao';
import { ConciergeFala } from '../../shared/ui/concierge-fala/concierge-fala';
import { Convite } from '../../shared/ui/convite/convite';
import { Nota } from '../../shared/ui/nota/nota';
import { SETA_VOLTAR } from '../../shared/ui/seta-voltar';
import { TextoDigitado } from '../../shared/ui/texto-digitado/texto-digitado';
import type { ReportStep } from '../../community/domain/new-report';
import { ReportFormFacade } from './report-form.facade';

/** Onde o card flutua: o que se digita fica em cima, livre do teclado; o que só se toca, embaixo, perto do polegar. */
const BELOW: Readonly<Partial<Record<ReportStep, boolean>>> = { experience: true, rating: true };

/** Até onde o Conci passeia atrás das perguntas: perto da borda da tela, sem sumir dela. */
const REACH = 0.26;

/**
 * Novo relato, aberto pelo "mais" do menu: uma conversa com o Conci, tudo na mesma rota. Ele chega, puxa
 * conversa e espera a pessoa começar. Cada pergunta sai de dentro dele num card, com um véu
 * que o deixa aparecer atrás. Em algumas, ele passeia no fundo; para falar, volta ao meio. Ele reage a cada resposta antes da próxima pergunta (onde, em que
 * bairro, que experiência, o prato e o valor se foi de comer, como foi e a nota). Tocar fora do card, ou na seta, só o fecha.
 * O botão de seguir só aparece quando há resposta. O primeiro relato cria o lugar e o prato; antes de criar, a API pergunta se não é um dos parecidos. No fim, a bola do concierge confirma e a pessoa volta para onde estava. Abre preenchida com ?prato=, ?lugar= e ?texto=.
 */
@Component({
  selector: 'app-novo-relato-page',
  imports: [IonContent, Botao, CampoSugestao, ConciergeFala, Convite, Nota, TextoDigitado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ReportFormFacade],
  host: { class: 'novo-relato-page', 'data-screen': 'detail', '(keydown.escape)': 'form.dismiss()' },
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
          <div class="detail__bar novo-relato-page__bar">
            <button type="button" class="detail__back novo-relato-page__back" [class.novo-relato-page__back--dismiss]="form.started()" [attr.aria-label]="form.started() ? 'Fechar a pergunta' : 'Voltar'" (click)="form.goOut()">
              <svg class="novo-relato-page__arrow" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="seta" /></svg>
            </button>
            @if (form.started()) {
              <span class="novo-relato-page__count">{{ form.index() + 1 }} de {{ form.total() }}</span>
            }
          </div>
          <div class="novo-relato-page__progress" [class.novo-relato-page__progress--on]="form.started()" aria-hidden="true">
            <div class="novo-relato-page__progress-bar" [style.transform]="'scaleX(' + (form.index() + 1) / form.total() + ')'"></div>
          </div>

          <div class="novo-relato-page__stage" [class.novo-relato-page__stage--reacting]="form.started() && !form.asking()">
            <app-concierge-fala class="novo-relato-page__ball" [fala]="form.speech()" [frases]="form.musings()" [state]="form.conciState()" [movimento]="form.conciMotion()" [alcance]="reach" />
            @if (!form.started()) {
              <div class="novo-relato-page__start" animate.leave="cc-motion--vanish">
                <button app-convite type="button" texto="Deixa eu contar" [espera]="form.resumed() ? 400 : 1600" (click)="form.start()"></button>
              </div>
            }
            @if (form.asking()) {
              <div class="novo-relato-page__veil" animate.leave="cc-motion--fade" (click)="form.dismiss()"></div>
            }
            @for (step of asked(); track step) {
              <form
                class="form novo-relato-page__card cc-motion cc-motion--emerge"
                [class.novo-relato-page__card--below]="below[step]"
                animate.leave="cc-motion--absorb"
                aria-labelledby="relato-pergunta"
                (focusin)="form.writing.set(isField($event.target))"
                (focusout)="form.writing.set(false)"
                (mousedown)="keepTyping($event)"
                (submit)="advance($event)"
              >
                <h1 class="novo-relato-page__question" id="relato-pergunta" tabindex="-1"><app-texto-digitado [texto]="form.questions[step]" [espera]="280" /></h1>
                @switch (step) {
                  @case ('place') {
                    <div class="form__field">
                      <label class="form__label form__label--spoken" for="relato-lugar">Lugar</label>
                      <app-campo-sugestao inputId="relato-lugar" placeholder="Ex.: Piauí" [options]="form.placeOptions()" [(text)]="form.placeText" [(chosen)]="form.place" />
                    </div>
                  }
                  @case ('neighborhood') {
                    <div class="form__field">
                      <label class="form__label form__label--spoken" for="relato-bairro">Bairro</label>
                      <input class="form__input" id="relato-bairro" #hood maxlength="80" placeholder="Ex.: Pituba" [value]="form.neighborhood()" (input)="form.neighborhood.set(hood.value)" />
                      <p class="form__hint">Quem procurar pelo bairro acha seu relato</p>
                    </div>
                  }
                  @case ('experience') {
                    <div class="novo-relato-page__choices" role="group" aria-label="Tipo de experiência">
                      @for (option of form.experiences; track option.kind) {
                        <button type="button" class="novo-relato-page__choice" [attr.aria-pressed]="form.experience() === option.kind" (click)="form.choose(option.kind)">{{ option.label }}</button>
                      }
                    </div>
                  }
                  @case ('dish') {
                    <div class="form__field">
                      <label class="form__label form__label--spoken" for="relato-prato">Prato</label>
                      <app-campo-sugestao inputId="relato-prato" placeholder="Ex.: Lambreta" [options]="form.dishOptions()" [(text)]="form.dishText" [(chosen)]="form.dish" />
                    </div>
                  }
                  @case ('price') {
                    <div class="form__field">
                      <label class="form__label form__label--spoken" for="relato-preco">Valor</label>
                      <input class="form__input" id="relato-preco" #cost inputmode="decimal" placeholder="Ex.: 59,90" [value]="form.price()" (input)="form.price.set(cost.value)" />
                      <p class="form__hint">Se não lembra, pode pular</p>
                    </div>
                  }
                  @case ('story') {
                    <textarea class="form__input form__input--long" id="relato-texto" #story aria-label="Conte sua experiência" maxlength="1000" placeholder="Conte como foi sua experiência, o que tava bom..." [value]="form.text()" (input)="form.text.set(story.value)"></textarea>
                  }
                  @case ('rating') {
                    <p class="novo-relato-page__lead">Qual a sua nota para essa experiência? Vale até 5 estrelas.</p>
                    <app-nota class="novo-relato-page__rating" [(value)]="form.rating" />
                  }
                }

                @if (form.similar(); as similar) {
                  <section class="novo-relato-page__choices" aria-labelledby="relato-parecidos" role="alert">
                    <h2 class="novo-relato-page__question" id="relato-parecidos">{{ similar.question }}</h2>
                    @for (match of similar.matches; track match.id) {
                      <button type="button" class="novo-relato-page__choice" (click)="form.pick(similar.what, match)">{{ match.name }}{{ match.neighborhood ? ' · ' + match.neighborhood : '' }}</button>
                    }
                    <button type="button" class="novo-relato-page__other" (click)="form.send(true)">{{ similar.other }}</button>
                  </section>
                } @else {
                  @if (form.error(); as message) {
                    <p class="form__error" role="alert">{{ message }}</p>
                  }
                  @if (form.index() > 0 || form.answered()) {
                    <div class="novo-relato-page__actions">
                      @if (form.index() > 0) {
                        <button type="button" class="novo-relato-page__previous" (click)="form.goBack()">Anterior</button>
                      }
                      @if (form.answered()) {
                        <button app-botao solid class="cc-motion cc-motion--reveal" style="--motion-order: 1" animate.leave="cc-motion--vanish" type="submit" [disabled]="form.blocked()">
                          {{ form.action() }}
                        </button>
                      }
                    </div>
                  }
                }
              </form>
            }
          </div>
        </div>
      }
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss', '../form.scss', './novo-relato-page.scss'],
})
export class NovoRelatoPage {
  protected readonly form = inject(ReportFormFacade);
  /** O card novo nasce a cada pergunta, e o anterior volta para dentro do Conci. */
  protected readonly asked = computed((): readonly ReportStep[] => [this.form.asking()].filter((step) => step !== null));
  protected readonly below = BELOW;
  protected readonly reach = REACH;
  protected readonly seta = SETA_VOLTAR;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  constructor() {
    // A cada fala ou pergunta nova, leva o foco a ela, para o leitor de tela dizê-la. A primeira, ele já encontra ao abrir.
    let first = true;
    effect(() => {
      this.form.speech();
      this.form.asking();
      if (!first) afterNextRender(() => this.titles().at(-1)?.focus({ preventScroll: true }), { injector: this.injector });
      first = false;
    });
  }

  private titles(): HTMLElement[] {
    return [...this.host.nativeElement.querySelectorAll<HTMLElement>('h1')];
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
