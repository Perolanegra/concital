import type { Glow, Point } from './glow';
import { PhasedMotion, distance, ease } from './motion';

const GONE = 0.001;
const DOTS = 10;
const MOTE_S = 0.95;

/** Um grão dele, que faz a viagem de um lugar ao outro enquanto o corpo não está em nenhum. */
interface Mote {
  readonly delay: number;
  readonly bend: number;
  readonly size: number;
}

/** Teleporte: mostra para onde vai, se desfaz ali e se refaz em outro lugar. */
export class Teleport extends PhasedMotion {
  protected override readonly stretches = false;
  private from: Point = this.at;
  private target: Point = this.at;
  private towards: Point = { x: 1, y: 0 };
  /** De 0 a 1: o quanto o lugar de chegada está marcado. */
  private mark = 0;
  private aiming = false;
  private motes: readonly Mote[] = [];
  private travelled = 0;

  private readonly rest = (dt: number): void => {
    this.spin += dt * 10;
    if (this.elapsed <= 1.1) return;
    this.target = this.farPoint(200);
    const far = distance(this.at, this.target);
    this.towards = { x: (this.target.x - this.x) / far, y: (this.target.y - this.y) / far };
    this.from = this.at;
    this.aiming = true;
    this.enter(this.aim);
  };

  private readonly aim = (dt: number): void => {
    const u = Math.min(1, this.elapsed / 0.95);
    this.mark = ease(u);
    this.x = this.from.x + this.towards.x * 8 * this.mark;
    this.y = this.from.y + this.towards.y * 8 * this.mark;
    this.spin += dt * (10 + 200 * u);
    if (u < 1) return;
    this.aiming = false;
    this.from = this.at;
    this.travelled = 0;
    this.motes = Array.from({ length: 16 }, () => ({ delay: this.between(0, 0.35), bend: this.between(-20, 20), size: this.between(5, 9) }));
    this.enter(this.vanish);
  };

  private readonly vanish = (dt: number): void => {
    const u = Math.min(1, this.elapsed / 0.4);
    this.scale = { x: 1 + 0.4 * Math.sin(Math.PI * u), y: Math.max(GONE, 1 - u * u) };
    this.spin += dt * 260;
    if (u < 1) return;
    this.jumpTo(this.target);
    this.enter(this.away);
  };

  private readonly away = (): void => {
    if (this.elapsed <= 0.32) return;
    this.waves.push({ kind: 'ring', at: this.at, from: 54, to: 100, life: 0.5, opacity: 0.9, age: 0 });
    this.enter(this.appear);
  };

  private readonly appear = (dt: number): void => {
    const u = Math.min(1, this.elapsed / 0.5);
    const back = 1 + 2.9 * (u - 1) ** 3 + 1.9 * (u - 1) ** 2;
    this.scale = { x: 1 + 0.4 * (1 - u) * Math.sin(Math.PI * u), y: Math.max(GONE, back) };
    this.spin += dt * 260 * (1 - u);
    this.mark = 1 - u;
    if (u >= 1) this.enter(this.rest);
  };

  protected phase = this.rest;

  protected override step(dt: number): void {
    super.step(dt);
    this.travelled += dt;
    if (this.travelled >= MOTE_S) this.motes = [];
  }

  protected override behind(): readonly Glow[] {
    const { mark, target } = this;
    if (!mark) return super.behind();
    const place: Glow[] = [
      { kind: 'halo', at: target, width: 108, height: 108, opacity: 0.28 * mark },
      { kind: 'target', at: target, width: 108 * mark, height: 108 * mark, angle: this.time * 90, opacity: 0.9 * mark },
    ];
    return [...super.behind(), ...place, ...(this.aiming ? this.path() : [])];
  }

  protected override front(): readonly Glow[] {
    const { from, target } = this;
    const far = distance(from, target) || 1;
    const aside: Point = { x: -(target.y - from.y) / far, y: (target.x - from.x) / far };
    const left = 1 - this.travelled / MOTE_S;
    return this.motes.map((mote) => {
      const s = ease(Math.max(0, Math.min(1, (this.travelled - mote.delay) / 0.5)));
      const bend = mote.bend * Math.sin(Math.PI * s);
      const size = mote.size * (0.5 + 0.5 * left);
      const at = { x: from.x + (target.x - from.x) * s, y: from.y + (target.y - from.y) * s };
      return { kind: 'spark', at, offset: { x: aside.x * bend, y: aside.y * bend }, width: size, height: size, opacity: left };
    });
  }

  /** O pontilhado até lá, que se acende do começo para o fim. */
  private path(): readonly Glow[] {
    return Array.from({ length: DOTS - 1 }, (_, i): Glow => {
      const k = (i + 1) / DOTS;
      const at = { x: this.x + (this.target.x - this.x) * k, y: this.y + (this.target.y - this.y) * k };
      return { kind: 'dot', at, width: 6, height: 6, opacity: 0.75 * Math.max(0, Math.min(1, (this.mark - k * 0.7) / 0.2)) };
    });
  }
}
