import { CENTER, Motion, ease } from './motion';

const FALL_S = 5.2;
const RISE_S = 2.6;

/** Folha: cai balançando, como quem desiste, e sobe de novo devagar. */
export class Leaf extends Motion {
  protected override readonly stretches = false;
  protected override y = 10;

  protected step(dt: number): void {
    const t = this.time % (FALL_S + RISE_S);
    if (t < FALL_S) this.fall(t / FALL_S, dt);
    else this.rise((t - FALL_S) / RISE_S, dt);
  }

  private fall(u: number, dt: number): void {
    const swing = 5 * Math.PI * u;
    this.x = CENTER.x + 130 * Math.sin(swing) * (1 - 0.25 * u);
    this.y = 10 + 180 * (u - 0.035 * Math.sin(2 * swing));
    this.tilt = 16 * Math.cos(swing);
    this.spin += dt * 30 * Math.cos(swing);
  }

  private rise(u: number, dt: number): void {
    const bend = Math.sin(Math.PI * ease(u));
    this.x = CENTER.x - 26 * bend;
    this.y = 190 - 180 * ease(u);
    this.tilt = -6 * bend;
    this.spin += dt * 8;
  }
}
