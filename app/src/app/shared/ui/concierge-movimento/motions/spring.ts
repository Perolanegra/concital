import { CENTER, Motion } from './motion';
import type { Point } from './glow';

/** Mola: vai de pronto a cada ponto novo, passa um pouco e volta. */
export class Spring extends Motion {
  private target: Point = CENTER;
  private push: Point = { x: 0, y: 0 };
  private next = 0.4;

  protected step(dt: number): void {
    this.next -= dt;
    if (this.next <= 0) {
      this.target = this.farPoint(130);
      this.next = this.between(1.6, 2.2);
    }
    this.push = {
      x: this.push.x + (52 * (this.target.x - this.x) - 7.5 * this.push.x) * dt,
      y: this.push.y + (52 * (this.target.y - this.y) - 7.5 * this.push.y) * dt,
    };
    this.x += this.push.x * dt;
    this.y += this.push.y * dt;
  }
}
