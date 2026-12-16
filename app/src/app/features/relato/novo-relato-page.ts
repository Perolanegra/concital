import { ChangeDetectionStrategy, Component, type ElementRef, computed, effect, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { type Observable, Subject, catchError, concatMap, exhaustMap, map, of, startWith, tap, timer } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import type { Dish } from '../../catalog/domain/dish';
import type { Place } from '../../catalog/domain/place';
import { CommunityFacade } from '../../community/application/community.facade';
import type { Match, PublishResult } from '../../community/domain/community.repository';
import { type ExperienceKind, NewReport, type NewReportProps, REPORT_STEPS, type Subject as ReportSubject, problemIn } from '../../community/domain/new-report';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { matchesWords } from '../../shared/plain-text';
import { BolaFundo } from '../../shared/ui/bola-fundo/bola-fundo';
import { Botao } from '../../shared/ui/botao/botao';
import { CampoSugestao, type Suggestion } from '../../shared/ui/campo-sugestao/campo-sugestao';
import { Nota } from '../../shared/ui/nota/nota';

type Outcome =
  | { readonly status: 'idle' | 'sending' | 'published' }
  | { readonly status: 'failed'; readonly message: string }
  | { readonly status: 'similar'; readonly what: 'place' | 'dish'; readonly matches: readonly Match[] };

const IDLE: Outcome = { status: 'idle' };
/** Quanto a confirmação fica na tela antes de a pessoa voltar. */
const PUBLISHED_MS = 1800;

const EXPERIENCES: readonly { readonly kind: ExperienceKind; readonly label: string }[] = [
  { kind: 'food', label: 'Gastronômica' },
  { kind: 'service', label: 'Serviço' },
  { kind: 'custom', label: 'Personalizada' },
];

const fromPlace = (p: Place): Suggestion => ({ id: p.id, name: p.name, detail: p.neighborhood });
const fromDish = (d: Dish): Suggestion => ({ id: d.id, name: d.name, detail: null });

/** Escolheu um que existe, digitou um novo, ou deixou vazio. */
function subjectOf(chosen: Suggestion | null, text: string): ReportSubject | null {
  if (chosen) return { kind: 'known', id: chosen.id };
  return text.trim() ? { kind: 'new', name: text } : null;
}

function outcomeOf(result: PublishResult): Outcome {
  if (result.kind === 'published') return { status: 'published' };
  return result.places.length ? { status: 'similar', what: 'place', matches: result.places } : { status: 'similar', what: 'dish', matches: result.dishes };
}

/**
 * Novo relato, aberto pelo "mais" do menu: uma pergunta por vez (onde, que experiência, como foi e a nota), tudo na
 * mesma rota. O primeiro relato cria o lugar e o prato; antes de criar, a API pergunta se não é um dos parecidos. No
 * fim, a bola do concierge confirma e a pessoa volta para onde estava. Abre preenchida com ?prato=, ?lugar= e ?texto=.
 */
@Component({
  selector: 'app-novo-relato-page',
  imports: [IonContent, IonBackButton, BolaFundo, Botao, CampoSugestao, Nota],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'novo-relato-page', 'data-screen': 'detail', '[class.novo-relato-page--back]': 'goingBack()' },
  template: `
    <ion-content>
      @if (outcome().status === 'published') {
        <div class="novo-relato-page__done" role="status">
          <div class="novo-relato-page__ball">
            <app-bola-fundo />
            <svg class="novo-relato-page__check" width="56" height="56" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            <span class="novo-relato-page__thanks">Relato publicado</span>
          </div>
        </div>
      } @else {
        <div class="page">
          <div class="detail__bar">
            @if (index() === 0) {
              <ion-back-button class="detail__back" defaultHref="/concierge" text="" aria-label="Voltar" />
            } @else {
              <button type="button" class="detail__back novo-relato-page__previous" aria-label="Voltar à pergunta anterior" (click)="go(-1)">
                <svg class="novo-relato-page__arrow" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              </button>
            }
            <span class="novo-relato-page__count">{{ index() + 1 }} de {{ total }}</span>
          </div>
          <div class="novo-relato-page__progress" aria-hidden="true">
            <div class="novo-relato-page__progress-bar" [style.transform]="'scaleX(' + (index() + 1) / total + ')'"></div>
          </div>

          @if (!available && (step() === 'place' || step() === 'rating')) {
            <p class="novo-relato-page__notice">Esta versão é só uma prévia da tela: publicar depende do servidor, que ainda não está no ar.</p>
          }

          <form class="form" (submit)="$event.preventDefault(); advance()">
            @switch (step()) {
              @case ('place') {
                <div class="novo-relato-page__step">
                  <h1 #question class="page__title" tabindex="-1">Onde foi?</h1>
                  <div class="form__field">
                    <label class="form__label" for="relato-lugar">Lugar</label>
                    <app-campo-sugestao inputId="relato-lugar" placeholder="Ex.: Piauí" [options]="placeOptions()" [(text)]="placeText" [(chosen)]="place" />
                  </div>
                  @if (place() || placeText().trim()) {
                    <div class="form__field">
                      <label class="form__label" for="relato-bairro">Em que bairro</label>
                      <input class="form__input" id="relato-bairro" #hood maxlength="80" placeholder="Ex.: Pituba" [value]="neighborhood()" (input)="neighborhood.set(hood.value)" />
                      <p class="form__hint">{{ place()?.detail ? 'Deixe vazio se foi em ' + place()?.detail : 'Opcional. Quem procurar pelo bairro acha seu relato' }}</p>
                    </div>
                  }
                </div>
              }
              @case ('experience') {
                <div class="novo-relato-page__step">
                  <h1 #question class="page__title" tabindex="-1">Que tipo de experiência foi?</h1>
                  <div class="form__field">
                    <label class="form__label" for="relato-experiencia">Experiência</label>
                    <select class="form__input form__input--select" id="relato-experiencia" #kind (change)="choose(kind.value)">
                      <option value="" disabled [selected]="!experience()">Escolha uma</option>
                      @for (option of experiences; track option.kind) {
                        <option [value]="option.kind" [selected]="experience() === option.kind">{{ option.label }}</option>
                      }
                    </select>
                  </div>
                  @if (experience() === 'food') {
                    <div class="novo-relato-page__step">
                      <div class="form__field">
                        <label class="form__label" for="relato-prato">Prato</label>
                        <app-campo-sugestao inputId="relato-prato" placeholder="Ex.: Lambreta" [options]="dishOptions()" [(text)]="dishText" [(chosen)]="dish" />
                      </div>
                      <div class="form__field">
                        <label class="form__label" for="relato-preco">Valor</label>
                        <input class="form__input form__input--short" id="relato-preco" #cost inputmode="decimal" placeholder="Ex.: 59,90" [value]="price()" (input)="price.set(cost.value)" />
                        <p class="form__hint">Opcional</p>
                      </div>
                    </div>
                  }
                </div>
              }
              @case ('story') {
                <div class="novo-relato-page__step">
                  <h1 #question class="page__title" id="relato-pergunta" tabindex="-1">Conte sua experiência</h1>
                  <textarea class="form__input form__input--long" id="relato-texto" #story aria-labelledby="relato-pergunta" maxlength="1000" placeholder="Conte como foi sua experiência, o que tava bom..." [value]="text()" (input)="text.set(story.value)"></textarea>
                </div>
              }
              @case ('rating') {
                <div class="novo-relato-page__step">
                  <h1 #question class="page__title" tabindex="-1">Agora é hora de avaliar</h1>
                  <p class="novo-relato-page__lead">Qual a sua nota para essa experiência? Vale até 5 estrelas.</p>
                  <app-nota [(value)]="rating" />
                </div>
              }
            }

            @if (similar(); as similar) {
              <section class="novo-relato-page__similar" aria-labelledby="relato-parecidos" role="alert">
                <h2 class="novo-relato-page__question" id="relato-parecidos">{{ similar.what === 'place' ? 'É algum destes lugares?' : 'É algum destes pratos?' }}</h2>
                @for (match of similar.matches; track match.id) {
                  <button app-botao type="button" (click)="pick(similar.what, match)">{{ match.name }}{{ match.neighborhood ? ' · ' + match.neighborhood : '' }}</button>
                }
                <button type="button" class="novo-relato-page__other" (click)="send(true)">{{ similar.what === 'place' ? 'Não, é outro lugar' : 'Não, é outro prato' }}</button>
              </section>
            } @else {
              @if (error(); as message) {
                <p class="form__error" role="alert">{{ message }}</p>
              }
              @if (step() === 'rating') {
                <button app-botao type="submit" [disabled]="!available || outcome().status === 'sending'">Finalizar relato</button>
              } @else {
                <button app-botao type="submit">Avançar</button>
              }
            }
          </form>
        </div>
      }
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss', '../form.scss', './novo-relato-page.scss'],
})
export class NovoRelatoPage {
  private readonly catalog = inject(CatalogFacade);
  private readonly community = inject(CommunityFacade);
  private readonly nav = inject(NavController);
  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly available = inject(IdentityFacade).available;

  protected readonly experiences = EXPERIENCES;
  protected readonly total = REPORT_STEPS.length;
  protected readonly index = signal(0);
  protected readonly step = computed(() => REPORT_STEPS[this.index()] ?? 'rating');
  /** A pergunta entra pelo lado de onde a pessoa vem. */
  protected readonly goingBack = signal(false);
  private moved = false;
  private readonly question = viewChild<ElementRef<HTMLElement>>('question');

  /** O prato de onde a pessoa veio, quando o catálogo chegar. */
  private readonly origin = computed(() => this.catalog.find(this.query.get('prato') ?? ''));

  protected readonly place = linkedSignal<Suggestion | null>(() => {
    const place = this.origin()?.place ?? this.catalog.findPlace(this.query.get('lugar') ?? '');
    return place && fromPlace(place);
  });
  /** O prato é de um lugar: trocar o lugar desfaz a escolha. */
  protected readonly dish = linkedSignal<Suggestion | null>(() => {
    const origin = this.origin();
    return origin && origin.place.id === this.place()?.id ? fromDish(origin.dish) : null;
  });
  protected readonly experience = linkedSignal<ExperienceKind | null>(() => (this.origin() ? 'food' : null));
  protected readonly placeText = signal('');
  protected readonly dishText = signal('');
  protected readonly neighborhood = signal('');
  protected readonly price = signal('');
  protected readonly rating = signal<number | null>(null);
  protected readonly text = signal(this.query.get('texto') ?? '');

  protected readonly placeOptions = computed(() => this.catalog.places().filter((p) => p.matches(this.placeText())).map(fromPlace));

  /** Os pratos do lugar escolhido. Sem lugar, não sugere: o prato é sempre de um lugar. */
  protected readonly dishOptions = computed(() => {
    const place = this.place();
    if (!place) return [];
    return this.catalog
      .dishesOf(place.id)
      .filter((d) => matchesWords(d.name, this.dishText()))
      .map(fromDish);
  });

  private readonly requests = new Subject<boolean>();
  protected readonly outcome = toSignal(this.requests.pipe(exhaustMap((confirmed) => this.publish(confirmed))), { initialValue: IDLE });
  /** A pessoa tentou avançar: a partir daí, a tela diz o que falta, até ela completar ou mudar de pergunta. */
  private readonly tried = signal(false);
  protected readonly error = computed(() => {
    const problem = this.tried() ? problemIn(this.step(), this.answers()) : null;
    const outcome = this.outcome();
    return problem ?? (outcome.status === 'failed' && this.step() === 'rating' ? outcome.message : null);
  });
  /** Só na última pergunta: quem volta para corrigir o nome envia de novo no fim. */
  protected readonly similar = computed(() => {
    const outcome = this.outcome();
    return outcome.status === 'similar' && this.step() === 'rating' ? outcome : null;
  });

  private readonly answers = computed(
    (): NewReportProps => ({
      place: subjectOf(this.place(), this.placeText()),
      neighborhood: this.neighborhood(),
      experience: this.experience(),
      dish: subjectOf(this.dish(), this.dishText()),
      price: this.price(),
      text: this.text(),
      rating: this.rating(),
    }),
  );

  constructor() {
    // Ao trocar de pergunta, o foco vai para ela: o leitor de tela a anuncia. Ao abrir a tela, o foco fica onde está.
    effect(() => {
      const question = this.question();
      if (question && this.moved) question.nativeElement.focus({ preventScroll: true });
    });
  }

  protected go(by: 1 | -1): void {
    this.moved = true;
    this.tried.set(false);
    this.goingBack.set(by < 0);
    this.index.update((i) => i + by);
  }

  /** O botão de baixo: confere a pergunta e passa para a próxima; na última, publica. */
  protected advance(): void {
    this.tried.set(true);
    if (problemIn(this.step(), this.answers())) return;
    if (this.step() === 'rating') this.send(false);
    else this.go(1);
  }

  protected choose(value: string): void {
    this.experience.set(EXPERIENCES.find((e) => e.kind === value)?.kind ?? null);
  }

  protected send(confirmed: boolean): void {
    this.requests.next(confirmed);
  }

  /** Era um dos parecidos: usa o cadastro que existe e publica. */
  protected pick(what: 'place' | 'dish', { id, name, neighborhood }: Match): void {
    (what === 'place' ? this.place : this.dish).set({ id, name, detail: neighborhood });
    this.send(false);
  }

  private publish(confirmed: boolean): Observable<Outcome> {
    return this.community.publish(NewReport.create(this.answers()), confirmed).pipe(
      map(outcomeOf),
      concatMap((outcome) => (outcome.status === 'published' ? this.leaveAfter(outcome) : of(outcome))),
      catchError((e: unknown) => {
        console.error('novo relato', e);
        return of<Outcome>({ status: 'failed', message: 'Não deu para publicar agora. Seu texto continua aqui: tente de novo em instantes.' });
      }),
      startWith<Outcome>({ status: 'sending' }),
    );
  }

  /** Mostra a confirmação e, em seguida, volta para a tela de onde a pessoa veio. */
  private leaveAfter(outcome: Outcome): Observable<Outcome> {
    return timer(PUBLISHED_MS).pipe(
      tap(() => void this.leave()),
      map(() => outcome),
      startWith(outcome),
    );
  }

  /** Quem passou pelo login não tem mais para onde voltar: cai no prato, no lugar ou no Concierge. */
  private async leave(): Promise<void> {
    if (await this.nav.pop()) return;
    const [dish, place] = [this.query.get('prato'), this.query.get('lugar')];
    await this.nav.navigateBack(dish ? ['/prato', dish] : place ? ['/lugar', place] : ['/concierge']);
  }
}
