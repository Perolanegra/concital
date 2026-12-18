import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent } from '@ionic/angular/ion-content';
import { CONCI_STATES } from '../../concierge/domain/conci-state';
import { Motion } from '../../concierge/domain/motion';
import { Scenario } from '../../concierge/domain/scenario';
import { Shape } from '../../concierge/domain/shape';
import { MOTIONS } from '../../shared/ui/concierge-movimento/motions/motions';
import { ConciergePresenca } from '../../shared/ui/concierge-presenca/concierge-presenca';
import { Noite } from '../../shared/ui/concierge-presenca/noite';
import { lockProblem, scenarioProblem, shapeProblem } from './behavior-lab';
import { COPY, LABELS, LINES, SCENARIO_LABELS, SHAPE_LABELS, STORIES } from './lab-concierge.seed';
import { LabDraftStore } from './lab-draft.store';
import { LabFacade } from './lab.facade';

/**
 * Tela de testes do Conci (`/lab/concierge`), fora do menu e sem login. Brincar com o motor, os compartilháveis, o montador,
 * os rascunhos e os candidatos a compartilhar. Os tempos das conversas são de mentira: no app, quem muda o estado é o
 * raciocínio dele. A lógica fica na `LabFacade`; aqui é só a apresentação.
 */
@Component({
  selector: 'app-lab-concierge-page',
  imports: [IonContent, ConciergePresenca, Noite],
  providers: [LabFacade, LabDraftStore],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lab-concierge', '[attr.data-scenario]': 'lab.current().behavior.scenario' },
  templateUrl: './lab-concierge-page.html',
  styleUrls: ['../page.scss', './lab-concierge-page.scss'],
})
export class LabConciergePage {
  protected readonly lab = inject(LabFacade);
  protected readonly copy = COPY;
  protected readonly labels = LABELS;
  protected readonly lines = LINES;
  protected readonly stories = STORIES;
  protected readonly shapeLabels = SHAPE_LABELS;
  protected readonly scenarioLabels = SCENARIO_LABELS;
  protected readonly motions = MOTIONS;
  protected readonly states = CONCI_STATES;
  protected readonly shapes = Object.values(Shape);
  protected readonly motionNames = Object.values(Motion);
  protected readonly scenarios = Object.values(Scenario);
  protected readonly shapeProblem = shapeProblem;
  protected readonly scenarioProblem = scenarioProblem;
  protected readonly lockProblem = lockProblem;
}
