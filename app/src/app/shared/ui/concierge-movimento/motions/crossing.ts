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

const FALL_S = 0.75;
const RISE_S = 0.4;

/** Desce da direita para a esquerda, sobe, desce da esquerda para a direita, sobe, e de novo. */
const LEGS = [
  { to: { x: CENTER.x - SIDE, y: BOTTOM }, seconds: FALL_S },
  { to: { x: CENTER.x - SIDE, y: TOP }, seconds: RISE_S },
  { to: { x: CENTER.x + SIDE, y: BOTTOM }, seconds: FALL_S },
  { to: { x: CENTER.x + SIDE, y: TOP }, seconds: RISE_S },
] as const satisfies readonly Leg[];

/** Travessia: a estrela cadente cruza a tela em diagonal, de um lado e depois do outro, sem parar. É para uma tela em pé, com ele pequeno. */
export class Crossing extends Star {
  private index = LEGS.length - 1; // começa subindo do meio para o alto, à direita
  private from: Point = CENTER;

  protected phase = (dt: number): void => {
    const { to, seconds } = LEGS[this.index] ?? LEGS[0];
    const u = Math.min(1, this.elapsed / seconds);
    const s = ease(u);
    this.x = this.from.x + (to.x - this.from.x) * s;
    this.y = this.from.y + (to.y - this.from.y) * s;
    this.burn(dt);
    if (u < 1) return;
    this.from = to;
    this.index = (this.index + 1) % LEGS.length;
    this.enter(this.phase);
  };
}
