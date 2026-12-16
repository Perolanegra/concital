import type { Glow, Point } from './glow';
import { CENTER, Motion } from './motion';

const TRAIL = 22;

/** Cometa: varre o espaço num oito, sem parar, com a cauda atrás. */
export class Comet extends Motion {
  private angle = 0;
  private trail: readonly Point[] = [];

  protected step(dt: number): void {
    this.angle += dt * (0.95 + 0.4 * Math.sin(this.angle * 2 + 0.6));
    this.x = CENTER.x + 150 * Math.sin(this.angle);
    this.y = CENTER.y + 72 * Math.sin(2 * this.angle);
    this.spin += dt * 110;
    this.trail = [this.at, ...this.trail].slice(0, TRAIL);
  }

  protected override behind(): readonly Glow[] {
    return this.trail.map((at, i) => {
      const near = 1 - i / this.trail.length;
      const size = 14 + 40 * near;
      return { kind: 'trail', at, width: size, height: size, opacity: 0.5 * near };
    });
  }
}
