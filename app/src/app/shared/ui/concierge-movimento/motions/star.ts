import type { Glow } from './glow';
import { PhasedMotion, degrees } from './motion';

/** O que toda estrela cadente deixa para trás: a cauda acesa, do tamanho da velocidade, e faíscas que caem dela. */
export abstract class Star extends PhasedMotion {
  /** Quantas faíscas ela solta por quadro. */
  protected readonly shower: number = 3;

  protected override behind(): readonly Glow[] {
    const { x, y } = this.velocity;
    const length = Math.min(320, Math.hypot(x, y) * 0.34);
    if (length < 10) return [];
    const angle = degrees(Math.atan2(y, x)) + 180;
    const opacity = Math.min(1, length / 160);
    return [
      { kind: 'tail', at: this.at, width: length, height: 72, angle, opacity },
      { kind: 'core', at: this.at, width: length * 0.8, height: 24, angle, opacity },
    ];
  }

  /** Gira com a velocidade e, correndo, solta as faíscas. */
  protected burn(dt: number): void {
    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    this.spin += dt * (60 + speed * 0.9);
    if (speed > 220) for (let i = 0; i < this.shower; i++) this.shed(speed);
  }

  private shed(speed: number): void {
    const { x, y } = this.velocity;
    const back = this.between(46, 76);
    this.sparks.push({
      at: this.at,
      x: (-x / speed) * back,
      y: (-y / speed) * back,
      vx: -x * 0.08 + this.between(-35, 35),
      vy: -y * 0.08 + this.between(-35, 35),
      age: 0,
      life: this.between(0.6, 1.2),
      size: this.between(3, 8),
      drag: 2,
      gravity: 90,
    });
  }
}
