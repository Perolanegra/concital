import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { type Observable, concat, concatMap, from, ignoreElements, of, timer } from 'rxjs';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { CONCIERGE_STATES, type ConciergeState } from '../../concierge/domain/concierge-state';
import { MOTIONS } from '../../shared/ui/concierge-movimento/motions/motions';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { Noite } from '../../shared/ui/concierge-presenca/noite';
import { STATES, isNight } from '../../shared/ui/concierge-presenca/state-look';

interface Story {
  readonly name: string;
  /** Os passos, como a API os mandaria, e quanto cada um dura. */
  readonly steps: readonly (readonly [state: string, ms: number])[];
}

const LINES: Readonly<Record<ConciergeState, string>> = {
  resting: 'Onde comer hoje?',
  listening: 'Pode falar, estou ouvindo.',
  understanding: 'Lambreta, perto e sem fila. Entendi.',
  searching: 'Procurando entre os relatos de quem foi.',
  deciding: 'Ficaram dois. Escolhendo um.',
  answering: 'Vá de lambreta no Piauí.',
  doubting: 'Perto de onde você está ou de casa?',
  disagreeing: 'Hoje eu não iria nesse. Só aceita dinheiro.',
  empty: 'Ninguém contou sobre esse prato ainda.',
};

const OPENING: Story['steps'] = [
  ['listening', 3500],
  ['understanding', 4500],
  ['searching', 6000],
];
const ENDING: Story['steps'] = [
  ['answering', 5000],
  ['resting', 0],
];

const STORIES: readonly Story[] = [
  { name: 'Ele encontra', steps: [...OPENING, ['deciding', 5000], ...ENDING] },
  { name: 'Ele pergunta', steps: [...OPENING, ['doubting', 4500], ['listening', 3500], ['deciding', 5000], ...ENDING] },
  { name: 'Ele discorda', steps: [...OPENING, ['disagreeing', 5000], ...ENDING] },
  { name: 'Ele não acha', steps: [...OPENING, ['empty', 5000], ['resting', 0]] },
];

/** Faz as vezes da API: cada passo sai na hora, e o seguinte espera a duração dele. */
const reasoning = (story: Story): Observable<string> => from(story.steps).pipe(concatMap(([state, ms]) => concat(of(state), timer(ms).pipe(ignoreElements()))));

/**
 * Tela de testes dos estados do concierge (`/lab/concierge`), fora do menu. Os tempos das conversas são de mentira: no
 * app, quem muda o estado é o raciocínio dele.
 */
@Component({
  selector: 'app-lab-concierge-page',
  imports: [IonContent, ConciergePresenca, Noite],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lab-concierge', '[class.lab-concierge--night]': 'night()' },
  template: `
    <ion-content fixedSlotPlacement="before">
      <app-noite slot="fixed" [state]="conci.state()" />
      <div class="page lab-concierge__body">
        <app-concierge-presenca class="lab-concierge__presence" [reach]="0.6" [state]="conci.state()" />
        <div class="lab-concierge__speech" role="status">
          <h1 class="lab-concierge__state">{{ states[conci.state()].label }}</h1>
          <p class="lab-concierge__line">{{ lines[conci.state()] }}</p>
          <p class="lab-concierge__hint">Movimento: {{ motion() }}</p>
        </div>
        <section class="lab-concierge__group" aria-labelledby="lab-stories">
          <h2 class="lab-concierge__label" id="lab-stories">Conversas</h2>
          <div class="lab-concierge__options">
            @for (story of stories; track story.name) {
              <button type="button" class="lab-concierge__option" [attr.aria-pressed]="playing() === story" (click)="play(story)">{{ story.name }}</button>
            }
          </div>
        </section>
        <section class="lab-concierge__group" aria-labelledby="lab-states">
          <h2 class="lab-concierge__label" id="lab-states">Estados</h2>
          <div class="lab-concierge__options">
            @for (state of stateNames; track state) {
              <button type="button" class="lab-concierge__option" [attr.aria-pressed]="conci.state() === state" (click)="show(state)">{{ states[state].label }}</button>
            }
          </div>
          <p class="lab-concierge__hint">Toque de novo no mesmo estado para ver outra forma ou outro movimento dele, quando houver. Aqui ele se move mais do que nas telas, para dar para ver.</p>
        </section>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './lab-concierge-page.scss'],
})
export class LabConciergePage {
  protected readonly states = STATES;
  protected readonly stories = STORIES;
  protected readonly stateNames = CONCIERGE_STATES;
  protected readonly lines = LINES;
  protected readonly conci = inject(ConciergeFacade);
  protected readonly playing = signal<Story | null>(null);
  protected readonly night = computed(() => isNight(this.conci.state()));
  private readonly presence = viewChild.required(ConciergePresenca);

  protected readonly motion = computed(() => MOTIONS[this.presence().motion() ?? 'drift'].label);

  protected play(story: Story): void {
    this.playing.set(story);
    this.conci.follow(reasoning(story));
  }

  protected show(state: ConciergeState): void {
    this.playing.set(null);
    if (this.conci.state() === state) this.presence().swap();
    this.conci.next(state);
  }
}
