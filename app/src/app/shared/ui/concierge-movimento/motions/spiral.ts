import { CENTER, PhasedMotion, degrees, ease } from './motion';

const RADIUS = 140;
const TURN_S = 2.8;

/** Espiral: dá a volta em torno de uma ideia, chegando perto dela, e para do outro lado. */
export class Spiral extends PhasedMotion {
  protected override readonly stretches = false;
  private base = Math.PI;
  private angle = Math.PI;

  private readonly rest = (dt: number): void => {
    this.place(this.base, RADIUS);
    this.spin += dt * 12;
    if (this.elapsed > 1.1) this.enter(this.turn);
  };

  private readonly turn = (dt: number): void => {
    const u = Math.min(1, this.elapsed / TURN_S);
    const angle = this.base + 3 * Math.PI * ease(u);
    this.place(angle, RADIUS * (1 - 0.55 * Math.sin(Math.PI * ease(u))));
    this.spin += degrees(angle - this.angle) * 1.4 + dt * 12;
    this.angle = angle;
    if (u >= 1) {
      this.base = (this.base + 3 * Math.PI) % (2 * Math.PI);
      this.angle = this.base;
      this.enter(this.rest);
    }
  };

  protected phase = this.rest;

  private place(angle: number, radius: number): void {
    this.x = CENTER.x + radius * Math.cos(angle) + 4 * Math.cos(this.time * 2.2);
    this.y = CENTER.y + 0.55 * radius * Math.sin(angle) + 4 * Math.sin(this.time * 2.2);
  }
}
