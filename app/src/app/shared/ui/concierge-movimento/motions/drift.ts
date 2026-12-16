import { CENTER, Motion } from './motion';

/** Deriva: flutua devagar, sem destino. */
export class Drift extends Motion {
  protected step(dt: number): void {
    const t = this.time;
    this.x = CENTER.x + 150 * (0.6 * Math.sin(0.31 * t) + 0.4 * Math.sin(0.53 * t + 1.3));
    this.y = CENTER.y + 78 * (0.6 * Math.sin(0.27 * t + 0.7) + 0.4 * Math.sin(0.61 * t + 2.1));
    this.spin += dt * 14 * Math.sin(0.17 * t);
  }
}
