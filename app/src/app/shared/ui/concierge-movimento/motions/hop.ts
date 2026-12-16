import type { Point } from './glow';
import { Motion, distance } from './motion';

const JUMP_S = 0.52;
const HEIGHT = 70;
const GROUND = { left: 10, top: 110, width: 340, height: 80 } as const;

interface Jump {
  readonly from: Point;
  readonly to: Point;
  time: number;
}

/** Saltitar: vai aos pulinhos, achatando ao cair. */
export class Hop extends Motion {
  protected override readonly stretches = false;
  protected override readonly onGround = true;
  protected override y = 170;
  private path: readonly Point[] = [];
  private jump: Jump | null = null;
  private wait = 0.8;
  private landing = 0;

  protected step(dt: number): void {
    this.landing = Math.max(0, this.landing - dt);
    this.jump ??= this.takeOff();
    if (this.jump) this.fly(this.jump, dt);
    else this.rest(dt);
  }

  private takeOff(): Jump | null {
    const [to, ...path] = this.path;
    this.path = path;
    return to ? { from: this.at, to, time: 0 } : null;
  }

  private rest(dt: number): void {
    const landing = this.landing > 0 ? 0.2 * Math.sin(Math.PI * Math.min(1, (0.28 - this.landing) / 0.28)) : 0;
    this.wait -= dt;
    this.squash = landing + 0.02 * Math.sin(this.wait * 6);
    if (this.wait > 0) return;
    const to = this.farPoint(150, GROUND);
    const jumps = Math.max(2, Math.ceil(distance(this.at, to) / 95));
    this.path = Array.from({ length: jumps }, (_, i) => ({ x: this.x + ((to.x - this.x) * (i + 1)) / jumps, y: this.y + ((to.y - this.y) * (i + 1)) / jumps }));
    this.wait = this.between(1, 1.6);
  }

  private fly(jump: Jump, dt: number): void {
    jump.time += dt;
    const u = Math.min(1, jump.time / JUMP_S);
    const air = Math.sin(Math.PI * u);
    const across = jump.to.x - jump.from.x;
    this.x = jump.from.x + across * u;
    this.y = jump.from.y + (jump.to.y - jump.from.y) * u - 4 * HEIGHT * u * (1 - u);
    this.squash = u < 0.12 ? 0.16 * (1 - u / 0.12) : -0.1 * air;
    this.tilt = across * 0.08 * air;
    if (u < 1) return;
    this.jump = null;
    this.tilt = 0;
    this.landing = this.path.length ? 0.12 : 0.28;
  }
}
