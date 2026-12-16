import type { Point } from './glow';
import { PhasedMotion, degrees, distance } from './motion';

/** Salto: junta energia, e de uma vez está onde decidiu. */
export class Leap extends PhasedMotion {
  private target: Point = this.at;
  private towards: Point = { x: 1, y: 0 };
  private base: Point = this.at;
  private glide: Point = { x: 0, y: 0 };
  private whirl = 0;
  private echoed = false;

  private readonly rest = (dt: number): void => {
    this.squash = 0.015 * Math.sin(this.time * 3);
    this.spin += dt * 10;
    if (this.elapsed <= 1.4) return;
    this.target = this.farPoint(210);
    const far = distance(this.at, this.target);
    this.towards = { x: (this.target.x - this.x) / far, y: (this.target.y - this.y) / far };
    this.base = this.at;
    this.enter(this.charge);
  };

  private readonly charge = (dt: number): void => {
    const u = Math.min(1, this.elapsed / 0.45);
    const pull = 1 - (1 - u) ** 2;
    const tremble = u > 0.45 ? (this.random() - 0.5) * 4 * u : 0;
    this.x = this.base.x - this.towards.x * 14 * pull + tremble;
    this.y = this.base.y - this.towards.y * 14 * pull + tremble;
    this.squash = 0.13 * pull;
    this.spin += dt * (40 + 1100 * u * u);
    if (this.random() < 0.7) this.gather();
    if (u >= 1) this.launch();
  };

  private readonly arrive = (dt: number): void => {
    const slow = Math.exp(-dt * 8);
    this.x += this.glide.x * dt;
    this.y += this.glide.y * dt;
    this.glide = { x: this.glide.x * slow, y: this.glide.y * slow };
    this.whirl *= Math.exp(-dt * 4);
    this.spin += dt * this.whirl;
    if (!this.echoed && this.elapsed > 0.08) {
      this.echoed = true;
      this.ring(50, 110, 0.5, 0.6);
    }
    if (this.elapsed > 1) this.enter(this.rest);
  };

  protected phase = this.rest;

  /** Uma faísca que vem de fora para dentro dele. */
  private gather(): void {
    const angle = this.between(0, Math.PI * 2);
    const from = this.between(80, 110);
    const x = Math.cos(angle) * from;
    const y = Math.sin(angle) * from;
    this.sparks.push({ at: this.at, x, y, vx: -x / 0.32, vy: -y / 0.32, age: 0, life: 0.3, size: this.between(4, 8) });
  }

  private launch(): void {
    const { at, target } = this;
    this.ring(30, 120, 0.5, 0.95);
    this.ring(10, 70, 0.35, 0.7);
    this.waves.push({ kind: 'streak', at, length: distance(at, target), angle: degrees(Math.atan2(target.y - at.y, target.x - at.x)), life: 0.25, opacity: 0.9, age: 0 });
    for (let i = 0; i < 12; i++) {
      const angle = this.between(0, Math.PI * 2);
      const speed = this.between(160, 380);
      this.sparks.push({ at, x: 0, y: 0, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: this.between(0.5, 0.8), size: this.between(4, 9), drag: 4 });
    }
    this.jumpTo({ x: target.x - this.towards.x * 46, y: target.y - this.towards.y * 46 });
    this.glide = { x: this.towards.x * 560, y: this.towards.y * 560 };
    this.whirl = 1100;
    this.squash = 0;
    this.echoed = false;
    this.ring(110, 56, 0.32, 0.9);
    this.enter(this.arrive);
  }

  private ring(from: number, to: number, life: number, opacity: number): void {
    this.waves.push({ kind: 'ring', at: this.at, from, to, life, opacity, age: 0 });
  }
}
