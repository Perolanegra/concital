import type { Point } from './glow';
import { BALL, CENTER, ease } from './motion';
import { Star } from './star';

const SIDE = 1.6 * BALL;
const TOP = CENTER.y - 2.3 * BALL;
const BOTTOM = CENTER.y + 3 * BALL;

interface Leg {
  readonly to: Point;
  readonly seconds: number;
}

const FALL_S = 0.38;
const RISE_S = 0.2;

/** Sobe para a direita, desce em diagonal para a esquerda, sobe, desce para a direita e volta ao meio. */
const LEGS: readonly Leg[] = [
  { to: { x: CENTER.x + SIDE, y: TOP }, seconds: RISE_S },
  { to: { x: CENTER.x - SIDE, y: BOTTOM }, seconds: FALL_S },
  { to: { x: CENTER.x - SIDE, y: TOP }, seconds: RISE_S },
  { to: { x: CENTER.x + SIDE, y: BOTTOM }, seconds: FALL_S },
  { to: CENTER, seconds: RISE_S },
];

/** Travessia: a estrela cadente cruza a tela em diagonal, de um lado e depois do outro, e volta ao lugar dela. É para uma tela em pé, com ele pequeno. */
export class Crossing extends Star {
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
}
