import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { NavController } from '@ionic/angular/nav-controller';
import { ToastController } from '@ionic/angular/toast-controller';
import { type Observable, Subject, catchError, exhaustMap, map, of, startWith, tap } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import type { Dish } from '../../catalog/domain/dish';
import type { Place } from '../../catalog/domain/place';
import { CommunityFacade } from '../../community/application/community.facade';
import type { Match, PublishResult } from '../../community/domain/community.repository';
import { NewReport, type Subject as ReportSubject } from '../../community/domain/new-report';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { DomainError } from '../../shared/domain-error';
import { matchesWords } from '../../shared/plain-text';
import { Botao } from '../../shared/ui/botao/botao';
import { CampoSugestao, type Suggestion } from '../../shared/ui/campo-sugestao/campo-sugestao';
import { Nota } from '../../shared/ui/nota/nota';

type Outcome =
  | { readonly status: 'idle' | 'sending' }
  | { readonly status: 'failed'; readonly message: string }
  | { readonly status: 'similar'; readonly what: 'place' | 'dish'; readonly matches: readonly Match[] };

const IDLE: Outcome = { status: 'idle' };

const fromPlace = (p: Place): Suggestion => ({ id: p.id, name: p.name, detail: p.neighborhood });
const fromDish = (d: Dish): Suggestion => ({ id: d.id, name: d.name, detail: null });

/** Escolheu um que existe, digitou um novo, ou deixou vazio. */
function subjectOf(chosen: Suggestion | null, text: string): ReportSubject | null {
  if (chosen) return { kind: 'known', id: chosen.id };
  return text.trim() ? { kind: 'new', name: text } : null;
}

function outcomeOf(result: PublishResult): Outcome {
  if (result.kind === 'published') return IDLE;
  return result.places.length ? { status: 'similar', what: 'place', matches: result.places } : { status: 'similar', what: 'dish', matches: result.dishes };
}

/**
 * Novo relato, aberto pelo "mais" do menu: o lugar, o bairro e o prato (opcionais), quanto pagou, a nota e como foi. O primeiro
 * relato cria o lugar e o prato; antes de criar, a API pergunta se não é um dos parecidos.
 * Abre preenchida com ?prato=, ?lugar= e ?texto=.
 */
@Component({
  selector: 'app-novo-relato-page',
  imports: [IonContent, IonBackButton, Botao, CampoSugestao, Nota],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'novo-relato-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      <div class="page">
        <div class="detail__bar">
          <ion-back-button class="detail__back" defaultHref="/concierge" text="" aria-label="Voltar" />
        </div>
        <h1 class="page__title">Conte como foi</h1>
        @if (!available) {
          <p class="novo-relato-page__notice">Esta versão é só uma prévia da tela: publicar depende do servidor, que ainda não está no ar.</p>
        }
        <form class="form" (submit)="$event.preventDefault(); send(false)">
          <div class="form__field">
            <label class="form__label" for="relato-lugar">Onde</label>
            <app-campo-sugestao inputId="relato-lugar" placeholder="Ex.: Piauí" [options]="placeOptions()" [(text)]="placeText" [(chosen)]="place" />
          </div>
          <div class="form__field">
            <label class="form__label" for="relato-bairro">Em que bairro</label>
            <input class="form__input" id="relato-bairro" #hood maxlength="80" placeholder="Ex.: Pituba" [value]="neighborhood()" (input)="neighborhood.set(hood.value)" />
            <p class="form__hint">{{ place()?.detail ? 'Deixe vazio se foi em ' + place()?.detail : 'Opcional. Quem procurar pelo bairro acha seu relato' }}</p>
          </div>
          <div class="form__field">
            <label class="form__label" for="relato-prato">O que você comeu</label>
            <app-campo-sugestao inputId="relato-prato" placeholder="Ex.: Lambreta" [options]="dishOptions()" [(text)]="dishText" [(chosen)]="dish" />
            <p class="form__hint">Deixe vazio para falar só do lugar</p>
          </div>
          @if (dish() || dishText().trim()) {
            <div class="form__field">
              <label class="form__label" for="relato-preco">Quanto custou o prato</label>
              <input class="form__input form__input--short" id="relato-preco" #cost inputmode="decimal" placeholder="Ex.: 59,90" [value]="price()" (input)="price.set(cost.value)" />
              <p class="form__hint">Opcional</p>
            </div>
          }
          <div class="form__field">
            <span class="form__label">Sua nota</span>
            <app-nota [(value)]="rating" />
          </div>
          <div class="form__field">
            <label class="form__label" for="relato-texto">Como foi</label>
            <textarea class="form__input form__input--long" id="relato-texto" #story maxlength="1000" placeholder="O que estava bom, o que evitar" [value]="text()" (input)="text.set(story.value)"></textarea>
          </div>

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
            <button app-botao type="submit" [disabled]="!available || outcome().status === 'sending'">Publicar relato</button>
          }
        </form>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', '../detail.scss', '../form.scss', './novo-relato-page.scss'],
})
export class NovoRelatoPage {
  private readonly catalog = inject(CatalogFacade);
  private readonly community = inject(CommunityFacade);
  private readonly nav = inject(NavController);
  private readonly toasts = inject(ToastController);
  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;
  protected readonly available = inject(IdentityFacade).available;

  /** O prato de onde a pessoa veio, quando o catálogo chegar. */
  private readonly origin = computed(() => this.catalog.find(this.query.get('prato') ?? ''));

  protected readonly place = linkedSignal<Suggestion | null>(() => {
    const place = this.origin()?.place ?? this.catalog.findPlace(this.query.get('lugar') ?? '');
    return place && fromPlace(place);
  });
  protected readonly dish = linkedSignal<Suggestion | null>(() => {
    const origin = this.origin();
    return origin && fromDish(origin.dish);
  });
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
  protected readonly error = computed(() => {
    const outcome = this.outcome();
    return outcome.status === 'failed' ? outcome.message : null;
  });
  protected readonly similar = computed(() => {
    const outcome = this.outcome();
    return outcome.status === 'similar' ? outcome : null;
  });

  protected send(confirmed: boolean): void {
    this.requests.next(confirmed);
  }

  /** Era um dos parecidos: usa o cadastro que existe e publica. */
  protected pick(what: 'place' | 'dish', { id, name, neighborhood }: Match): void {
    (what === 'place' ? this.place : this.dish).set({ id, name, detail: neighborhood });
    this.send(false);
  }

  private publish(confirmed: boolean): Observable<Outcome> {
    const report = this.build();
    if (report instanceof DomainError) return of<Outcome>({ status: 'failed', message: report.message });
    return this.community.publish(report, confirmed).pipe(
      tap((result) => {
        if (result.kind === 'published') void this.celebrate(result.dishId ? ['/prato', result.dishId] : ['/lugar', result.placeId]);
      }),
      map(outcomeOf),
      catchError((e: unknown) => {
        console.error('novo relato', e);
        return of<Outcome>({ status: 'failed', message: 'Não deu para publicar agora. Seu texto continua aqui: tente de novo em instantes.' });
      }),
      startWith<Outcome>({ status: 'sending' }),
    );
  }

  private build(): NewReport | DomainError {
    try {
      return NewReport.create({
        place: subjectOf(this.place(), this.placeText()),
        neighborhood: this.neighborhood(),
        dish: subjectOf(this.dish(), this.dishText()),
        text: this.text(),
        rating: this.rating(),
        price: this.price(),
      });
    } catch (e: unknown) {
      if (e instanceof DomainError) return e;
      throw e;
    }
  }

  private async celebrate(target: readonly string[]): Promise<void> {
    await this.nav.navigateRoot([...target]);
    const toast = await this.toasts.create({ message: 'Relato publicado.', duration: 2500, position: 'top' });
    await toast.present();
  }
}
