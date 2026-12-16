import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Como ele está: sem entender o pedido, ou sem nada para indicar. */
export type SolzinhoMood = 'confused' | 'sad';

/** Junta os pontos marcados com um dos sinais num desenho só: um quadradinho por ponto. */
const pixels = (rows: readonly string[], marks: string): string =>
  rows.flatMap((row, y) => [...row].map((mark, x) => (marks.includes(mark) ? `M${x} ${y}h1v1h-1z` : ''))).join('');

// R e D: os raios retos e os diagonais, que se revezam. Y: a luz. O: a sombra. W: o branco do olho.
const BODY = [
  '......RRR......',
  '.D...........D.',
  '..D..YYYYY..D..',
  '....YYYYYYY....',
  '...YYYYYYYYY...',
  '..YYWWYYYWWYO..',
  'R.YYWWYYYWWYO.R',
  'R.YYWWYYYWWYO.R',
  'R.YYYYYYYYYYO.R',
  '..YYYYYYYYYOO..',
  '...YYYYYYYOO...',
  '....OYYYOOO....',
  '..D..OOOOO..D..',
  '.D...........D.',
  '......RRR......',
];

const QUESTION = ['.KKK.', 'K...K', '...K.', '..K..', '.....', '..K..'];

const FACES: Readonly<Record<SolzinhoMood, { readonly mouth: string; readonly brows: string }>> = {
  // A boca torta e uma sobrancelha levantada.
  confused: { mouth: 'M5 10h2v1h-2zM7 9h3v1h-3z', brows: 'M4 4h2v1h-2zM9 3h2v1h-2z' },
  // A boca para baixo e as sobrancelhas caídas.
  sad: { mouth: 'M6 9h3v1h-3zM5 10h1v1h-1zM9 10h1v1h-1z', brows: 'M5 3h1v1h-1zM3 4h2v1h-2zM9 3h1v1h-1zM10 4h2v1h-2z' },
};

/**
 * O solzinho em pixels: o próprio concierge, pequeno e perdido, quando não entendeu ou não achou nada. Desenho nosso; o
 * pulinho vem do loader de moraxh (https://uiverse.io/moraxh/great-turtle-39).
 */
@Component({
  selector: 'app-forma-solzinho',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-forma-solzinho', '[class.cc-forma-solzinho--sad]': "mood() === 'sad'" },
  template: `
    <span class="cc-forma-solzinho__sombra"></span>
    <svg class="cc-forma-solzinho__corpo" viewBox="-3 -5 21 21" shape-rendering="crispEdges">
      <path class="cc-forma-solzinho__raio" [attr.d]="straightRays" />
      <path class="cc-forma-solzinho__raio cc-forma-solzinho__raio--diagonal" [attr.d]="diagonalRays" />
      <path class="cc-forma-solzinho__luz" [attr.d]="light" />
      <path class="cc-forma-solzinho__lado" [attr.d]="shade" />
      <path class="cc-forma-solzinho__olho" [attr.d]="eyes" />
      <path class="cc-forma-solzinho__pupila" d="M4 6h1v2h-1zM9 6h1v2h-1z" />
      <path class="cc-forma-solzinho__traco" [attr.d]="face().mouth" />
      <path class="cc-forma-solzinho__traco" [attr.d]="face().brows" />
      @if (mood() === 'confused') {
        <path class="cc-forma-solzinho__pergunta" transform="translate(13 -5)" [attr.d]="question" />
      }
    </svg>
  `,
  styleUrl: './forma-solzinho.scss',
})
export class FormaSolzinho {
  readonly mood = input.required<SolzinhoMood>();

  protected readonly straightRays = pixels(BODY, 'R');
  protected readonly diagonalRays = pixels(BODY, 'D');
  protected readonly light = pixels(BODY, 'Y');
  protected readonly shade = pixels(BODY, 'O');
  protected readonly eyes = pixels(BODY, 'W');
  protected readonly question = pixels(QUESTION, 'K');
  protected readonly face = computed(() => FACES[this.mood()]);
}
