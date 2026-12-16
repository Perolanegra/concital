import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { IonContent } from '@ionic/angular/ion-content';
import { type Observable, concat, concatMap, from, ignoreElements, of, switchMap, timer } from 'rxjs';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { type ConciergeState, STATES, isNight } from '../../shared/ui/concierge-presenca/concierge-state';
import { Noite } from '../../shared/ui/concierge-presenca/noite';

/** Um momento da conversa: o que o concierge faz, o que aparece escrito e quanto dura. */
interface Scene {
  readonly state: ConciergeState;
  readonly line: string;
  readonly ms: number;
}

/** O que está em cena: um estado escolhido a dedo, ou uma conversa inteira. Cada toque é um objeto novo, e recomeça. */
type Play = { readonly kind: 'state'; readonly state: ConciergeState } | { readonly kind: 'story'; readonly story: Story };

interface Story {
  readonly name: string;
  readonly scenes: readonly Scene[];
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

const scene = (state: ConciergeState, ms: number): Scene => ({ state, line: LINES[state], ms });
const OPENING = [scene('listening', 3500), scene('understanding', 4500), scene('searching', 6000)];

const STORIES: readonly Story[] = [
  { name: 'Ele encontra', scenes: [...OPENING, scene('deciding', 5000), scene('answering', 5000), scene('resting', 0)] },
  { name: 'Ele pergunta', scenes: [...OPENING, scene('doubting', 4500), ...OPENING.slice(0, 1), scene('deciding', 5000), scene('answering', 5000), scene('resting', 0)] },
  { name: 'Ele discorda', scenes: [...OPENING, scene('disagreeing', 5000), scene('answering', 5000), scene('resting', 0)] },
  { name: 'Ele não acha', scenes: [...OPENING, scene('empty', 5000), scene('resting', 0)] },
];

/** Toca as cenas em fila: cada uma aparece na hora, e a seguinte espera a duração dela. */
const play = (story: Story): Observable<Scene> =>
  from(story.scenes).pipe(concatMap((s) => concat(of(s), timer(s.ms).pipe(ignoreElements()))));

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
      <app-noite slot="fixed" [state]="scene().state" />
      <div class="page lab-concierge__body">
        <app-concierge-presenca class="lab-concierge__presence" [state]="scene().state" />
        <div class="lab-concierge__speech" role="status">
          <h1 class="lab-concierge__state">{{ states[scene().state].label }}</h1>
          <p class="lab-concierge__line">{{ scene().line }}</p>
        </div>
        <section class="lab-concierge__group" aria-labelledby="lab-stories">
          <h2 class="lab-concierge__label" id="lab-stories">Conversas</h2>
          <div class="lab-concierge__options">
            @for (story of stories; track story.name) {
              <button type="button" class="lab-concierge__option" [attr.aria-pressed]="isPlaying(story)" (click)="playing.set({ kind: 'story', story })">{{ story.name }}</button>
            }
          </div>
        </section>
        <section class="lab-concierge__group" aria-labelledby="lab-states">
          <h2 class="lab-concierge__label" id="lab-states">Estados</h2>
          <div class="lab-concierge__options">
            @for (state of stateNames; track state) {
              <button type="button" class="lab-concierge__option" [attr.aria-pressed]="scene().state === state" (click)="show(state)">{{ states[state].label }}</button>
            }
          </div>
          <p class="lab-concierge__hint">Toque de novo no mesmo estado para ver outra forma dele, quando houver.</p>
        </section>
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './lab-concierge-page.scss'],
})
export class LabConciergePage {
  protected readonly states = STATES;
  protected readonly stories = STORIES;
  protected readonly stateNames: readonly ConciergeState[] = [
    'resting',
    'listening',
    'understanding',
    'searching',
    'deciding',
    'answering',
    'doubting',
    'disagreeing',
    'empty',
  ];
  protected readonly playing = signal<Play>({ kind: 'state', state: 'resting' });
  private readonly presence = viewChild.required(ConciergePresenca);

  protected readonly scene = toSignal(
    toObservable(this.playing).pipe(switchMap((now) => (now.kind === 'story' ? play(now.story) : of(scene(now.state, 0))))),
    { initialValue: scene('resting', 0) },
  );
  protected readonly night = computed(() => isNight(this.scene().state));

  protected isPlaying(story: Story): boolean {
    const now = this.playing();
    return now.kind === 'story' && now.story === story;
  }

  protected show(state: ConciergeState): void {
    const same = this.scene().state === state;
    this.playing.set({ kind: 'state', state });
    if (same) this.presence().swap();
  }
}
