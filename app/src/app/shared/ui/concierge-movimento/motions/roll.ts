import { Motion } from './motion';

/** Rolar: de um lado para o outro, no chão, sem se decidir por nenhum. */
export class Roll extends Motion {
  protected override readonly stretches = false;
  protected override readonly onGround = true;
  private target = 300;
  private speed = 0;
  private wait = 0.8;

  protected step(dt: number): void {
    this.speed += (16 * (this.target - this.x) - 7.2 * this.speed) * dt;
    this.x += this.speed * dt;
    if (Math.abs(this.target - this.x) < 1 && Math.abs(this.speed) < 6) {
      this.wait -= dt;
      if (this.wait <= 0) {
        this.target = this.farPoint(140, { left: 10, top: this.y, width: 340, height: 0 }).x;
        this.wait = this.between(0.6, 1.4);
      }
    }
    this.tilt = Math.max(-6, Math.min(6, this.speed / 60));
  }
}
