import type { Glow, Point } from './glow';
import { PhasedMotion, degrees, distance } from './motion';

const ENDS: readonly [Point, Point] = [
  { x: 345, y: 195 },
  { x: 15, y: 15 },
];

/** Estrela cadente: cruza o céu numa curva, com a cauda acesa, e depois volta. */
export class ShootingStar extends PhasedMotion {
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
    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    this.spin += dt * (60 + speed * 0.9);
    if (speed > 220) for (let i = 0; i < 3; i++) this.shed(speed);
    if (u < 1) return;
    this.going = !this.going;
    this.enter(this.rest);
  };

  protected phase = this.rest;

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

  /** Solta uma faísca da cauda, que cai. */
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
