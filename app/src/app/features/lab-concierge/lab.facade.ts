import { Injectable, computed, inject, signal } from '@angular/core';
import { type Observable, concat, concatMap, from, ignoreElements, of, timer } from 'rxjs';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { screenOwner } from '../../concierge/application/screen-owner';
import type { BehaviorState } from '../../concierge/domain/behavior';
import type { BehaviorName } from '../../concierge/domain/behaviors.seed';
import type { ConciState } from '../../concierge/domain/conci-state';
import { ConciOwner } from '../../concierge/domain/owner';
import { MOTIONS } from '../../shared/ui/concierge-movimento/motions/motions';
import {
  type Draft,
  EMPTY_DRAFT,
  type LegendFilter,
  type LegendRow,
  NO_FILTER,
  build,
  candidates,
  descriptionProblem,
  draftFrom,
  draftOf,
  isBehaviorName,
  legend,
  looks,
  matches,
  nameProblem,
  seedEntry,
  twinOf,
  twins,
} from './behavior-lab';
import type { CreatedCombo } from './behavior-usage';
import { BEHAVIOR_USAGE } from './behavior-usage.generated';
import { LabDraftStore } from './lab-draft.store';
import { SAMPLES, type Story } from './lab-concierge.seed';

/** Faz as vezes da API: cada passo sai na hora, com o primeiro exemplo do estado, e o seguinte espera a duração dele. */
const reasoning = (story: Story): Observable<BehaviorState> =>
  from(story.steps).pipe(concatMap(([state, ms]) => concat(of(SAMPLES[state][0]), timer(ms).pipe(ignoreElements()))));

/**
 * O lab do Conci: brincar com o motor, ler os compartilháveis, montar, editar e apagar (gerando o que muda no seed) e ver os
 * candidatos a compartilhar. Não grava arquivo: o seed muda por PR. Registrada pela tela.
 */
@Injectable()
export class LabFacade {
  private readonly conci = inject(ConciergeFacade);
  private readonly owner = screenOwner(ConciOwner.Lab);
  private readonly store = inject(LabDraftStore);

  readonly current = this.conci.current;
  readonly state = this.conci.state;
  readonly motionLabel = computed(() => MOTIONS[this.conci.behavior().motion].label);
  readonly playing = signal<Story | null>(null);

  // Legenda
  readonly filter = signal<LegendFilter>(NO_FILTER);
  private readonly rows = legend(BEHAVIOR_USAGE);
  readonly shown = computed(() => this.rows.filter(matches(this.filter())));

  // Montador
  readonly draft = signal<Draft>(EMPTY_DRAFT);
  readonly editing = signal<BehaviorName | null>(null);
  readonly removing = signal<BehaviorName | null>(null);
  private readonly built = computed(() => build(this.draft()));
  readonly twin = computed(() => twinOf(this.built()?.key, this.editing()));
  readonly nameProblem = computed(() => nameProblem(this.draft().name, this.editing()));
  readonly descriptionProblem = computed(() => descriptionProblem(this.draft().description));
  /** A entrada para o seed: só com a combinação possível, nova, e com nome e descrição. */
  readonly entry = computed(() => (this.built() && !this.twin() && !this.nameProblem() && !this.descriptionProblem() ? seedEntry(this.draft()) : null));

  // Rascunhos e o que o código usa
  readonly drafts = signal<readonly Draft[]>(this.store.read());
  readonly candidates = candidates(BEHAVIOR_USAGE);
  readonly twins = twins(BEHAVIOR_USAGE);

  play(story: Story): void {
    this.playing.set(story);
    this.conci.follow(reasoning(story), this.owner);
  }

  /** O primeiro exemplo do estado; se ele já está nesse estado, o próximo exemplo. */
  showState(state: ConciState): void {
    this.playing.set(null);
    const samples = SAMPLES[state];
    const at = this.state() === state ? samples.indexOf(this.current()) + 1 : 0;
    this.show(samples[at % samples.length] ?? samples[0]);
  }

  /** O corpo terminou o movimento: o motor solta a trava, se houver. */
  motionEnded(ended: BehaviorState): void {
    this.conci.motionEnded(ended);
  }

  showShared(row: LegendRow): void {
    this.playing.set(null);
    this.show(row.behavior);
  }

  filterBy(patch: Partial<LegendFilter>): void {
    this.filter.update((filter) => ({ ...filter, ...patch }));
  }

  /** Muda o rascunho. O Conci muda junto só quando muda o que se vê, e se a combinação existe. */
  change(patch: Partial<Draft>): void {
    const before = looks(this.draft());
    this.draft.update((draft) => ({ ...draft, ...patch }));
    if (looks(this.draft()) !== before) this.showDraft();
  }

  startNew(): void {
    this.open(EMPTY_DRAFT, null);
  }

  /** Só o que nenhuma tela usa se edita ou se apaga. */
  edit(row: LegendRow): void {
    if (row.places.length) return;
    this.open(draftOf(row.name), row.name);
  }

  remove(row: LegendRow): void {
    if (!row.places.length) this.removing.set(row.name);
  }

  fromCandidate(combo: CreatedCombo): void {
    this.open(draftFrom(combo), null);
  }

  /** Um rascunho com o nome de um compartilhável é a edição dele. */
  openDraft(draft: Draft): void {
    this.open(draft, isBehaviorName(draft.name) ? draft.name : null);
  }

  saveDraft(): void {
    const draft = this.draft();
    this.drafts.update((drafts) => [...drafts.filter((saved) => saved.name !== draft.name), draft]);
    this.store.write(this.drafts());
  }

  discardDraft(draft: Draft): void {
    this.drafts.update((drafts) => drafts.filter((saved) => saved !== draft));
    this.store.write(this.drafts());
  }

  private open(draft: Draft, editing: BehaviorName | null): void {
    this.removing.set(null);
    this.editing.set(editing);
    this.draft.set(draft);
    this.showDraft();
  }

  private showDraft(): void {
    this.playing.set(null);
    const built = this.built();
    if (built) this.show(built);
  }

  private show(next: BehaviorState): void {
    this.conci.change(next, this.owner);
  }
}
