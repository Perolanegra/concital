import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, type Observable, animationFrames, defer, map, pairwise, switchMap, takeWhile, tap } from 'rxjs';
import { inView } from '../../in-view';
import { REDUCED_MOTION } from '../../reduced-motion';
import type { Glow, GlowKind, Point } from './motions/glow';
import type { Motion } from '../../../concierge/domain/motion';
import { BALL, CENTER, type Frame } from './motions/motion';
import { MOTIONS } from './motions/motions';

const PARKED: Frame = { at: CENTER, spin: 0, roll: { x: 0, y: 0 }, tilt: 0, heading: 0, stretch: 0, squash: 0, scale: { x: 1, y: 1 }, behind: [], front: [] };

/** O comprimento destas luzes é um caminho no palco; o das outras acompanha a bola. */
const BEAMS: ReadonlySet<GlowKind> = new Set<GlowKind>(['streak', 'tail', 'core']);

interface GlowStyle {
  readonly kind: GlowKind;
  readonly transform: string;
  readonly opacity: number;
}

const round = (n: number): number => Math.round(n * 1000) / 1000;
/** Quanto a superfície está fora do lugar, de -100% a 0: ela se repete a cada bola. */
const wrap = (balls: number): string => `${round((balls - Math.ceil(balls)) * 100)}%`;

/** Quantos segundos passaram a cada quadro. Se a tela engasga, ele anda menos, em vez de saltar. */
const clock = (): Observable<number> =>
  animationFrames().pipe(
    pairwise(),
    map(([before, now]) => Math.min(0.05, (now.elapsed - before.elapsed) / 1000)),
  );

/**
 * ConciergeMovimento: move o que estiver dentro dele do jeito que o movimento manda, e acende os rastros de luz em volta.
 * Não empurra nada na tela: o lugar dele no layout continua parado. Parado (`Still`), volta ao meio e fica.
 */
@Component({
  selector: 'app-concierge-movimento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-movimento' },
  template: `
    @for (glow of behind(); track $index) {
      <span class="cc-movimento__luz cc-movimento__luz--{{ glow.kind }}" [style.transform]="glow.transform" [style.opacity]="glow.opacity"></span>
    }
    <span class="cc-movimento__corpo" [style.transform]="body()" [style.--giro]="spin()" [style.--rola-x]="rollX()" [style.--rola-y]="rollY()"><ng-content /></span>
    @for (glow of front(); track $index) {
      <span class="cc-movimento__luz cc-movimento__luz--{{ glow.kind }}" [style.transform]="glow.transform" [style.opacity]="glow.opacity"></span>
    }
  `,
  styleUrl: './concierge-movimento.scss',
})
export class ConciergeMovimento {
  readonly motion = input.required<Motion>();
  /** Até onde ele vai, de 0 a 1. Com 1, anda uma bola e meia para cada lado, como no desenho original. */
  readonly reach = input.required<number>();
  /** Quando muda, o movimento recomeça, mesmo sendo o mesmo: um pedido travado espera o desenho inteiro de novo. */
  readonly take = input<unknown>(null);
  /** O movimento terminou o desenho. Só os que terminam sozinhos avisam, uma vez. */
  readonly ended = output();

  private readonly still = inject(REDUCED_MOTION);
  private readonly visible = inView(inject<ElementRef<Element>>(ElementRef).nativeElement);

  private readonly playing = computed(() => ({ name: this.motion(), take: this.take() }));
  private readonly frame = toSignal(toObservable(this.playing).pipe(switchMap(({ name }) => (this.still ? EMPTY : this.play(name)))), { initialValue: PARKED });

  protected readonly body = computed(() => {
    const { at, heading, stretch, squash, tilt, scale } = this.frame();
    const { x, y } = this.place(at);
    return (
      `translate(${x}%, ${y}%) rotate(${round(heading)}deg) scale(${round(1 + stretch)}, ${round(1 - stretch)}) rotate(${round(-heading)}deg) ` +
      `scale(${round((1 + squash) * scale.x)}, ${round((1 - squash) * scale.y)}) rotate(${round(tilt)}deg)`
    );
  });
  protected readonly spin = computed(() => `${round(this.frame().spin % 360)}deg`);
  protected readonly rollX = computed(() => wrap((this.frame().roll.x / BALL) * this.reach()));
  protected readonly rollY = computed(() => wrap((this.frame().roll.y / BALL) * this.reach()));
  protected readonly behind = computed(() => this.frame().behind.map((glow) => this.light(glow)));
  protected readonly front = computed(() => this.frame().front.map((glow) => this.light(glow)));

  private play(name: Motion): Observable<Frame> {
    return defer(() => {
      const motion = MOTIONS[name].create(Math.random).startFrom(this.frame().at);
      let told = false;
      return this.visible.pipe(
        switchMap((visible) => (visible ? clock() : EMPTY)),
        map((dt) => motion.advance(dt)),
        tap(() => {
          if (told || !motion.finished) return;
          told = true;
          this.ended.emit();
        }),
        takeWhile(() => !motion.settled, true),
      );
    });
  }

  /** Um ponto do palco, em porcentagem da bola a partir do meio. */
  private place(at: Point, offset: Point = { x: 0, y: 0 }): Point {
    const along = (from: number, to: number, aside: number): number => round((((to - from) * this.reach() + aside) / BALL) * 100);
    return { x: along(CENTER.x, at.x, offset.x), y: along(CENTER.y, at.y, offset.y) };
  }

  private light(glow: Glow): GlowStyle {
    const { x, y } = this.place(glow.at, glow.offset);
    const width = (glow.width / BALL) * (BEAMS.has(glow.kind) ? this.reach() : 1);
    return {
      kind: glow.kind,
      transform: `translate(${x}%, ${y}%) rotate(${round(glow.angle ?? 0)}deg) scale(${round(width)}, ${round(glow.height / BALL)})`,
      opacity: round(glow.opacity),
    };
  }
}
