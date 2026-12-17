import type { Glow, Point } from './glow';
import { BALL, CENTER, distance, ease } from './motion';
import { Star } from './star';

const SIDE = 1.6 * BALL;
const TOP = CENTER.y - 2.3 * BALL;
const BOTTOM = CENTER.y + 3 * BALL;

interface Leg {
  readonly to: Point;
  readonly seconds: number;
}

const FALL_S = 0.24;
const RISE_S = 0.12;

/** Sobe para a direita, desce em diagonal para a esquerda, sobe, desce para a direita e volta ao meio. */
const LEGS: readonly Leg[] = [
  { to: { x: CENTER.x + SIDE, y: TOP }, seconds: RISE_S },
  { to: { x: CENTER.x - SIDE, y: BOTTOM }, seconds: FALL_S },
  { to: { x: CENTER.x - SIDE, y: TOP }, seconds: RISE_S },
  { to: { x: CENTER.x + SIDE, y: BOTTOM }, seconds: FALL_S },
  { to: CENTER, seconds: RISE_S },
];

/** Quanto o rastro leva para apagar, e de quanto em quanto ele é marcado: mais perto do que a largura dele, para não falhar. */
const TRAIL_S = 0.38;
const TRAIL_GAP = 30;

interface Mark {
  readonly at: Point;
  readonly since: number;
}

/** Travessia: a estrela cadente cruza a tela em diagonal, de um lado e depois do outro, e volta ao lugar dela. O rastro fica aceso no caminho por onde ela passou. É para uma tela em pé, com ele pequeno. */
export class Crossing extends Star {
  protected override readonly longest = 560;
  private trail: readonly Mark[] = [];
  private legs = LEGS;
  private from: Point = CENTER;

  protected phase = (dt: number): void => {
    const [leg, ...next] = this.legs;
    if (!leg) return;
    const u = Math.min(1, this.elapsed / leg.seconds);
    const s = ease(u);
    this.x = this.from.x + (leg.to.x - this.from.x) * s;
    this.y = this.from.y + (leg.to.y - this.from.y) * s;
    this.burn(dt);
    if (u < 1) return;
    this.from = leg.to;
    this.legs = next;
    this.enter(this.phase);
  };

  protected override step(dt: number): void {
    const from = this.at;
    super.step(dt);
    // Num quadro ele anda mais do que o espaço entre as marcas: preenche o caminho.
    const marks = Math.ceil(distance(from, this.at) / TRAIL_GAP);
    const passed = Array.from({ length: marks }, (_, i): Mark => {
      const k = (i + 1) / marks;
      return { at: { x: from.x + (this.x - from.x) * k, y: from.y + (this.y - from.y) * k }, since: this.time };
    });
    this.trail = [...this.trail.filter((mark) => this.time - mark.since < TRAIL_S), ...passed];
  }

  protected override behind(): readonly Glow[] {
    const trail = this.trail.map(({ at, since }): Glow => {
      const left = Math.max(0, 1 - (this.time - since) / TRAIL_S);
      const size = BALL * (0.35 + 0.65 * left);
      return { kind: 'trail', at, width: size, height: size, opacity: 0.7 * left * left };
    });
    return [...trail, ...super.behind()];
  }
}
