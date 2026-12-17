import type { Point } from './glow';
import { distance } from './motion';
import { Star } from './star';

const ENDS: readonly [Point, Point] = [
  { x: 345, y: 195 },
  { x: 15, y: 15 },
];

/** Estrela cadente: cruza o céu numa curva, com a cauda acesa, e depois volta. */
export class ShootingStar extends Star {
  protected override x = 20;
  protected override y = 20;
  private going = true;
  private from: Point = this.at;
  private to: Point = ENDS[0];
  private bend: Point = this.at;

  private readonly rest = (dt: number): void => {
    this.spin += dt * 10;
    this.y += Math.sin(this.time * 2.4) * 0.12;
    if (this.elapsed <= 1.3) return;
    this.from = this.at;
    this.to = ENDS[this.going ? 0 : 1];
    const far = distance(this.from, this.to);
    const side = this.going ? 90 : -90;
    this.bend = {
      x: (this.from.x + this.to.x) / 2 - ((this.to.y - this.from.y) / far) * side,
      y: (this.from.y + this.to.y) / 2 + ((this.to.x - this.from.x) / far) * side,
    };
    this.enter(this.fly);
  };

  private readonly fly = (dt: number): void => {
    const u = Math.min(1, this.elapsed);
    const s = (1 - Math.cos(Math.PI * u ** 0.55)) / 2;
    const m = 1 - s;
    this.x = m * m * this.from.x + 2 * m * s * this.bend.x + s * s * this.to.x;
    this.y = m * m * this.from.y + 2 * m * s * this.bend.y + s * s * this.to.y;
    this.burn(dt);
    if (u < 1) return;
    this.going = !this.going;
    this.enter(this.rest);
  };

  protected phase = this.rest;
}
