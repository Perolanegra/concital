import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular/nav-controller';
import { type Observable, Subject, catchError, concatMap, exhaustMap, filter, map, of, race, startWith, switchMap, take, tap, timer } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import type { Dish } from '../../catalog/domain/dish';
import type { Place } from '../../catalog/domain/place';
import { CommunityFacade } from '../../community/application/community.facade';
import type { Match, PublishResult } from '../../community/domain/community.repository';
import { type ExperienceKind, NewReport, type NewReportProps, REPORT_STEPS, type ReportStep, type Subject as ReportSubject, problemIn } from '../../community/domain/new-report';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { screenOwner } from '../../concierge/application/screen-owner';
import type { BehaviorState } from '../../concierge/domain/behavior';
import { safetyMs } from '../../concierge/domain/lock';
import { Motion } from '../../concierge/domain/motion';
import { ConciOwner } from '../../concierge/domain/owner';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { matchesWords } from '../../shared/plain-text';
import type { Suggestion } from '../../shared/ui/campo-sugestao/campo-sugestao';
import { CONCI, CROSSES, EXPERIENCES, GREETING, MUSINGS, PUBLISH_FAILED, QUESTIONS, REACTIONS, SIMILAR } from './report-form.seed';

type Outcome =
  | { readonly status: 'idle' | 'sending' | 'published' }
  | { readonly status: 'failed'; readonly message: string }
  | { readonly status: 'similar'; readonly what: keyof typeof SIMILAR; readonly matches: readonly Match[] };

const IDLE: Outcome = { status: 'idle' };
/** Quanto a confirmação fica na tela antes de a pessoa voltar. */
const PUBLISHED_MS = 1800;
/** Quanto ele reage a uma resposta antes da próxima pergunta: o tempo de digitar e de ler. */
export const REACTION_MS = 1600;

/** Entre a resposta e a próxima pergunta, ele cruza a tela ou fala. */
interface Interlude {
  readonly step: ReportStep;
  readonly doing: 'crossing' | 'speaking';
}

/** Onde a resposta cruza a tela, ele só fala depois de o infinito soltar a trava (`crossed`). */
const interlude = (step: ReportStep, crossed: Observable<unknown>): Observable<Interlude | null> => {
  const speaking = timer(REACTION_MS).pipe(
    map(() => null),
    startWith<Interlude | null>({ step, doing: 'speaking' }),
  );
  return CROSSES[step]
    ? crossed.pipe(
        take(1),
        switchMap(() => speaking),
        startWith<Interlude | null>({ step, doing: 'crossing' }),
      )
    : speaking;
};

/** O que o Conci faz em cada ponto da publicação; null é com a pessoa: ele ouve, se ela escreve, ou descansa. */
const CONCI_DOES: Readonly<Record<Outcome['status'], BehaviorState | null>> = {
  idle: null,
  failed: null,
  sending: CONCI.publishing,
  similar: CONCI.doubting,
  published: CONCI.replying,
};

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
 * O novo relato enquanto a pessoa o escreve: as respostas, em que pergunta ela está, o que falta, a publicação e o que o
 * Conci faz em cada momento. Abre preenchido com ?prato=, ?lugar= e ?texto=. Registrada pela tela: um relato por vez.
 */
@Injectable()
export class ReportFormFacade {
  private readonly catalog = inject(CatalogFacade);
  private readonly community = inject(CommunityFacade);
  private readonly conci = inject(ConciergeFacade);
  private readonly owner = screenOwner(ConciOwner.Report);
  private readonly nav = inject(NavController);
  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;
  private readonly identity = inject(IdentityFacade);
  /** Sem a API no ar, não dá para publicar. */
  readonly available = this.identity.available;

  readonly experiences = Object.values(EXPERIENCES);
  /** A pessoa tocou em "Deixa eu contar": até lá, o Conci só puxa conversa. */
  readonly started = signal(false);
  /** Ela já começou uma vez e fechou a pergunta. */
  readonly resumed = signal(false);
  readonly index = signal(0);

  /** O prato de onde a pessoa veio, quando o catálogo chegar. */
  private readonly origin = computed(() => this.catalog.find(this.query.get('prato') ?? ''));

  readonly place = linkedSignal<Suggestion | null>(() => {
    const place = this.origin()?.place ?? this.catalog.findPlace(this.query.get('lugar') ?? '');
    return place && fromPlace(place);
  });
  /** O prato é de um lugar: trocar o lugar desfaz a escolha. */
  readonly dish = linkedSignal<Suggestion | null>(() => {
    const origin = this.origin();
    return origin && origin.place.id === this.place()?.id ? fromDish(origin.dish) : null;
  });

  /** O bairro que o catálogo já sabe do lugar não é perguntado: o relato o usa. Prato e valor, só se foi de comer. */
  private readonly steps = computed(() => {
    const food = (this.experience() ?? 'food') === 'food'; // até ela dizer, conta com eles: o progresso nunca recua
    const asked: Partial<Record<ReportStep, boolean>> = { neighborhood: !this.place()?.detail, dish: food, price: food };
    return REPORT_STEPS.filter((step) => asked[step] ?? true);
  });
  readonly total = computed(() => this.steps().length);
  readonly step = computed((): ReportStep => this.steps()[this.index()] ?? 'rating');

  private readonly answersGiven = new Subject<ReportStep>();
  /** O que ele faz ao receber uma resposta; null quando já é hora da pergunta. */
  /** O infinito soltou. Se outra tela tomou o motor e ele nem chegou a aparecer, a pergunta vem no limite de segurança. */
  private readonly crossed = race(this.conci.released.pipe(filter((ended) => ended === CONCI.infinity)), timer(safetyMs(Motion.Infinity)));
  private readonly interlude = toSignal(this.answersGiven.pipe(switchMap((step) => interlude(step, this.crossed))), { initialValue: null });
  readonly crossing = computed(() => this.started() && this.interlude()?.doing === 'crossing');
  private readonly reaction = computed(() => {
    const now = this.interlude();
    return now?.doing === 'speaking' ? REACTIONS[now.step] : '';
  });

  /** O que ele diz: a saudação e as reações. Com uma pergunta aberta, quem fala é o card dela. */
  readonly speech = computed(() => (this.started() ? this.reaction() : GREETING));
  readonly musings = computed(() => (this.started() ? [] : MUSINGS));
  readonly questions = QUESTIONS;
  /** A pergunta aberta; nenhuma na abertura e enquanto ele reage. */
  readonly asking = computed(() => (this.started() && !this.interlude() ? this.step() : null));

  readonly experience = linkedSignal<ExperienceKind | null>(() => (this.origin() ? 'food' : null));
  readonly placeText = signal('');
  readonly dishText = signal('');
  readonly neighborhood = signal('');
  readonly price = signal('');
  readonly rating = signal<number | null>(null);
  readonly text = signal(this.query.get('texto') ?? '');
  /** A pessoa está com um campo aberto. */
  readonly writing = signal(false);

  readonly placeOptions = computed(() => this.catalog.places().filter((p) => p.matches(this.placeText())).map(fromPlace));

  /** Os pratos do lugar escolhido. Sem lugar, não sugere: o prato é sempre de um lugar. */
  readonly dishOptions = computed(() => {
    const place = this.place();
    if (!place) return [];
    return this.catalog
      .dishesOf(place.id)
      .filter((d) => matchesWords(d.name, this.dishText()))
      .map(fromDish);
  });

  private readonly requests = new Subject<boolean>();
  private readonly outcome = toSignal(this.requests.pipe(exhaustMap((confirmed) => this.publish(confirmed))), { initialValue: IDLE });
  readonly published = computed(() => this.outcome().status === 'published');
  private readonly sending = computed(() => this.outcome().status === 'sending');
  private readonly last = computed(() => this.step() === 'rating');

  /** Só na última pergunta: quem volta para corrigir o nome envia de novo no fim. */
  readonly similar = computed(() => {
    const outcome = this.outcome();
    return outcome.status === 'similar' && this.last() ? { ...SIMILAR[outcome.what], what: outcome.what, matches: outcome.matches } : null;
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

  /** A pessoa tentou avançar: a partir daí, a tela diz o que falta, até ela completar ou mudar de pergunta. */
  private readonly tried = signal(false);
  readonly error = computed(() => {
    const problem = this.tried() ? problemIn(this.step(), this.answers()) : null;
    const outcome = this.outcome();
    return problem ?? (outcome.status === 'failed' && this.last() ? outcome.message : null);
  });

  /** Há resposta: o botão aparece. Um valor mal escrito não o esconde: ao tocar, a tela diz o que corrigir. */
  readonly answered = computed(() => problemIn(this.step(), { ...this.answers(), price: '' }) === null);
  readonly blocked = computed(() => this.last() && (!this.available || this.sending()));
  readonly action = computed(() => {
    if (this.sending()) return 'Publicando';
    if (this.last()) return 'Finalizar relato';
    const optional: Partial<Record<ReportStep, string>> = { neighborhood: this.neighborhood(), price: this.price() };
    return optional[this.step()]?.trim() === '' ? 'Pular' : 'Avançar';
  });

  readonly conciNow = this.conci.current;
  /** O corpo terminou o movimento: o motor solta a trava, se houver. */
  motionEnded(ended: BehaviorState): void {
    this.conci.motionEnded(ended);
  }
  private readonly conciSteps = toObservable(
    computed((): BehaviorState => {
      const { status } = this.outcome();
      const doing = status === 'similar' && !this.similar() ? null : CONCI_DOES[status];
      if (doing) return doing;
      const now = this.interlude();
      if (now) return CROSSES[now.step] ? (this.crossing() ? CONCI.infinity : CONCI.resting) : CONCI.replying;
      // Antes de cruzar a tela ele já é o sol: trocar de forma na hora apagaria a estrela.
      return this.writing() && !CROSSES[this.step()] ? CONCI.listening : CONCI.resting;
    }),
  );

  /** A tela está na frente: o Conci passa a acompanhar o relato. */
  enter(): void {
    this.conci.follow(this.conciSteps, this.owner);
  }

  start(): void {
    this.started.set(true);
  }

  /** A seta do topo: com uma pergunta aberta, só a fecha; na abertura, sai da tela. */
  goOut(): void {
    if (this.started()) this.dismiss();
    else void this.leave();
  }

  /** Fecha a pergunta sem sair da tela: o Conci volta a puxar conversa, e o que foi respondido espera por ela. */
  dismiss(): void {
    if (!this.started() || this.sending()) return;
    this.tried.set(false);
    this.writing.set(false);
    this.resumed.set(true);
    this.started.set(false);
  }

  goBack(): void {
    this.go(-1);
  }

  private go(by: 1 | -1): void {
    this.tried.set(false);
    this.writing.set(false); // o campo some com o card, e nem todo navegador avisa
    this.index.update((i) => i + by);
  }

  /** Confere a pergunta e passa para a próxima; na última, publica. */
  advance(): void {
    this.tried.set(true);
    if (problemIn(this.step(), this.answers())) return;
    if (this.last()) return this.send(false);
    this.answersGiven.next(this.step());
    this.go(1);
  }

  /** Tocar numa das respostas já é responder. */
  choose(kind: ExperienceKind): void {
    this.experience.set(kind);
    this.advance();
  }

  send(confirmed: boolean): void {
    this.requests.next(confirmed);
  }

  /** Era um dos parecidos: usa o cadastro que existe e publica. */
  pick(what: keyof typeof SIMILAR, { id, name, neighborhood }: Match): void {
    (what === 'place' ? this.place : this.dish).set({ id, name, detail: neighborhood });
    this.send(false);
  }

  private publish(confirmed: boolean): Observable<Outcome> {
    return this.community.publish(NewReport.create(this.answers()), confirmed).pipe(
      map(outcomeOf),
      concatMap((outcome) => (outcome.status === 'published' ? this.leaveAfter(outcome) : of(outcome))),
      catchError((e: unknown) => {
        console.error('novo relato', e);
        return of<Outcome>({ status: 'failed', message: PUBLISH_FAILED });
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
