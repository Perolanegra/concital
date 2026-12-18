import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { type Observable, concat, concatMap, from, ignoreElements, of, timer } from 'rxjs';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { screenOwner } from '../../concierge/application/screen-owner';
import { BehaviorState } from '../../concierge/domain/behavior';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { CONCI_STATES, ConciState } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { ConciOwner } from '../../concierge/domain/owner';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';
import { MOTIONS } from '../../shared/ui/concierge-movimento/motions/motions';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { Noite } from '../../shared/ui/concierge-presenca/noite';

interface Story {
  readonly name: string;
  /** Os passos, como a API os mandaria, e quanto cada um dura. */
  readonly steps: readonly (readonly [state: ConciState, ms: number])[];
}

const LABELS: Readonly<Record<ConciState, string>> = {
  [ConciState.Resting]: 'Em repouso',
  [ConciState.Listening]: 'Ouvindo',
  [ConciState.Understanding]: 'Entendendo',
  [ConciState.Searching]: 'Procurando',
  [ConciState.Deciding]: 'Decidindo',
  [ConciState.Answering]: 'Respondendo',
  [ConciState.Doubting]: 'Em dúvida',
  [ConciState.Disagreeing]: 'Discordando',
  [ConciState.Empty]: 'Não encontrei nada',
};

const LINES: Readonly<Record<ConciState, string>> = {
  [ConciState.Resting]: 'Onde comer hoje?',
  [ConciState.Listening]: 'Pode falar, estou ouvindo.',
  [ConciState.Understanding]: 'Lambreta, perto e sem fila. Entendi.',
  [ConciState.Searching]: 'Procurando entre os relatos de quem foi.',
  [ConciState.Deciding]: 'Ficaram dois. Escolhendo um.',
  [ConciState.Answering]: 'Vá de lambreta no Piauí.',
  [ConciState.Doubting]: 'Perto de onde você está ou de casa?',
  [ConciState.Disagreeing]: 'Hoje eu não iria nesse. Só aceita dinheiro.',
  [ConciState.Empty]: 'Ninguém contou sobre esse prato ainda.',
};

const sample = (state: ConciState, shape: Shape, motion: Motion, scenario: Scenario): BehaviorState => BehaviorState.create({ state, behavior: { shape, motion, scenario } });

/** Exemplos para ver cada estado aqui; tocar de novo no mesmo estado passa para o próximo. Nas telas, quem escolhe é quem chama. */
const SAMPLES: Readonly<Record<ConciState, readonly [BehaviorState, ...BehaviorState[]]>> = {
  [ConciState.Resting]: [BEHAVIORS.calmDrift],
  [ConciState.Listening]: [sample(ConciState.Listening, Shape.Sun2d, Motion.Spring, Scenario.Day)],
  [ConciState.Understanding]: [sample(ConciState.Understanding, Shape.Universe, Motion.Spiral, Scenario.Dusk)],
  [ConciState.Searching]: [BEHAVIORS.cometSearch, sample(ConciState.Searching, Shape.Universe, Motion.Comet, Scenario.Night)],
  [ConciState.Deciding]: [sample(ConciState.Deciding, Shape.BlackHole, Motion.Leap, Scenario.Night), sample(ConciState.Deciding, Shape.Neutrons, Motion.Leap, Scenario.Night)],
  [ConciState.Answering]: [sample(ConciState.Answering, Shape.Sun2d, Motion.Hop, Scenario.Day), sample(ConciState.Answering, Shape.Sun, Motion.ShootingStar, Scenario.Day)],
  [ConciState.Doubting]: [sample(ConciState.Doubting, Shape.PixelSunConfused, Motion.Roll, Scenario.Dusk)],
  [ConciState.Disagreeing]: [sample(ConciState.Disagreeing, Shape.BlackHole, Motion.Teleport, Scenario.Night)],
  [ConciState.Empty]: [BEHAVIORS.fallingLeaf],
};

const OPENING: Story['steps'] = [
  [ConciState.Listening, 3500],
  [ConciState.Understanding, 4500],
  [ConciState.Searching, 6000],
];
const ENDING: Story['steps'] = [
  [ConciState.Answering, 5000],
  [ConciState.Resting, 0],
];

const STORIES: readonly Story[] = [
  { name: 'Ele encontra', steps: [...OPENING, [ConciState.Deciding, 5000], ...ENDING] },
  { name: 'Ele pergunta', steps: [...OPENING, [ConciState.Doubting, 4500], [ConciState.Listening, 3500], [ConciState.Deciding, 5000], ...ENDING] },
  { name: 'Ele discorda', steps: [...OPENING, [ConciState.Disagreeing, 5000], ...ENDING] },
  { name: 'Ele não acha', steps: [...OPENING, [ConciState.Empty, 5000], [ConciState.Resting, 0]] },
];

/** Faz as vezes da API: cada passo sai na hora, com o primeiro exemplo do estado, e o seguinte espera a duração dele. */
const reasoning = (story: Story): Observable<BehaviorState> =>
  from(story.steps).pipe(concatMap(([state, ms]) => concat(of(SAMPLES[state][0]), timer(ms).pipe(ignoreElements()))));

/**
 * Tela de testes do Conci (`/lab/concierge`), fora do menu. Os tempos das conversas são de mentira: no app, quem muda o
 * estado é o raciocínio dele.
 */
@Component({
  selector: 'app-lab-concierge-page',
  imports: [IonContent, ConciergePresenca, Noite],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lab-concierge', '[attr.data-scenario]': 'conci.behavior().scenario' },
  template: `
    <ion-content fixedSlotPlacement="before">
      <app-noite slot="fixed" />
      <div class="page lab-concierge__body">
        <app-concierge-presenca class="lab-concierge__presence" [reach]="0.6" [behaviorState]="conci.current()" (ended)="conci.motionEnded($event)" />
        <div class="lab-concierge__speech" role="status">
          <h1 class="lab-concierge__state">{{ labels[conci.state()] }}</h1>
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
              <button type="button" class="lab-concierge__option" [attr.aria-pressed]="conci.state() === state" (click)="show(state)">{{ labels[state] }}</button>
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
  protected readonly labels = LABELS;
  protected readonly lines = LINES;
  protected readonly stories = STORIES;
  protected readonly stateNames = CONCI_STATES;
  protected readonly conci = inject(ConciergeFacade);
  private readonly owner = screenOwner(ConciOwner.Lab);
  protected readonly playing = signal<Story | null>(null);
  protected readonly motion = computed(() => MOTIONS[this.conci.behavior().motion].label);

  protected play(story: Story): void {
    this.playing.set(story);
    this.conci.follow(reasoning(story), this.owner);
  }

  /** O primeiro exemplo do estado; se ele já está nesse estado, o próximo exemplo. */
  protected show(state: ConciState): void {
    this.playing.set(null);
    const samples = SAMPLES[state];
    const at = this.conci.state() === state ? samples.indexOf(this.conci.current()) + 1 : 0;
    this.conci.change(samples[at % samples.length] ?? samples[0], this.owner);
  }
}
