import type { Glow, Point, Spark, Wave } from './glow';

/** O diâmetro da bola no palco em que os movimentos foram desenhados, de 520 por 360. */
export const BALL = 160 * (300 / 460);
/** Onde a bola fica parada, e o canto mais longe a que ela chega. */
export const CENTER: Point = { x: 180, y: 100 };
export const AREA = { left: 10, top: 10, width: 340, height: 180 } as const;

/** Um instante do movimento, nas medidas do palco. */
export interface Frame {
  readonly at: Point;
  /** O quanto a superfície girou, em graus, e o quanto rolou. */
  readonly spin: number;
  readonly roll: Point;
  readonly tilt: number;
  /** Para onde ele vai, em graus, e o quanto se estica nessa direção. */
  readonly heading: number;
  readonly stretch: number;
  readonly squash: number;
  readonly scale: Point;
  readonly behind: readonly Glow[];
  readonly front: readonly Glow[];
}

export const degrees = (radians: number): number => (radians * 180) / Math.PI;
/** Sai devagar, chega devagar. */
export const ease = (u: number): number => 0.5 - 0.5 * Math.cos(Math.PI * u);
export const distance = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

/**
 * Um movimento do Conci: a cada passo, a física decide onde ele está, e a base cuida do que todos têm em comum (esticar
 * na direção em que vai, rolar a superfície e apagar as faíscas). Não sabe nada de tela.
 */
export abstract class Motion {
  protected x = CENTER.x;
  protected y = CENTER.y;
  protected spin = 0;
  protected tilt = 0;
  protected squash = 0;
  protected scale: Point = { x: 1, y: 1 };
  /** Quanto tempo este movimento já tem, em segundos. */
  protected time = 0;
  protected velocity: Point = { x: 0, y: 0 };
  protected sparks: Spark[] = [];
  protected waves: Wave[] = [];
  /** Se ele se estica ao correr. */
  protected readonly stretches: boolean = true;
  /** No chão, a superfície só rola de lado. */
  protected readonly onGround: boolean = false;

  private previous: Point | null = null;
  private start: Point = CENTER;
  private slack: Point = { x: 0, y: 0 };
  private heading = 0;
  private stretch = 0;
  private roll: Point = { x: 0, y: 0 };

  constructor(protected readonly random: () => number) {}

  /** Um passo da física. */
  protected abstract step(dt: number): void;

  /** Já chegou aonde ia e não vai mais se mexer. */
  get settled(): boolean {
    return false;
  }

  /** Terminou o desenho. Só um movimento que termina sozinho (`FINITE_SECONDS`) chega aqui. */
  get finished(): boolean {
    return false;
  }

  /** Começa de onde o movimento anterior o deixou, sem salto: a diferença some aos poucos. */
  startFrom(point: Point): this {
    this.start = point;
    return this;
  }

  advance(dt: number): Frame {
    this.time += dt;
    this.step(dt);
    if (!this.previous) this.slack = { x: this.start.x - this.x, y: this.start.y - this.y };
    this.previous ??= this.at;
    this.follow(dt, this.previous);
    this.previous = this.at;
    this.fade(dt);
    return this.frame();
  }

  protected get remaining(): number {
    return Math.hypot(this.slack.x, this.slack.y);
  }

  /** Muda de lugar sem passar pelo meio do caminho. */
  protected jumpTo(point: Point): void {
    this.x = point.x;
    this.y = point.y;
    this.previous = point;
  }

  /** Um lugar qualquer do palco, longe de onde ele está. */
  protected farPoint(least: number, area: { left: number; top: number; width: number; height: number } = AREA): Point {
    const corners = [0, 1].flatMap((x) => [0, 1].map((y) => ({ x: area.left + x * area.width, y: area.top + y * area.height })));
    const spots = Array.from({ length: 12 }, () => ({ x: area.left + this.random() * area.width, y: area.top + this.random() * area.height }));
    const far = spots.find((spot) => distance(this.at, spot) >= least);
    return far ?? corners.reduce((best, corner) => (distance(this.at, corner) > distance(this.at, best) ? corner : best));
  }

  protected between(from: number, to: number): number {
    return from + this.random() * (to - from);
  }

  protected get at(): Point {
    return { x: this.x, y: this.y };
  }

  protected behind(): readonly Glow[] {
    return this.waves.map((wave): Glow => {
      const u = wave.age / wave.life;
      const opacity = (1 - u) * wave.opacity;
      if (wave.kind === 'streak') return { kind: 'streak', at: wave.at, width: wave.length, height: 4, angle: wave.angle, opacity };
      const size = 2 * (wave.from + (wave.to - wave.from) * (1 - (1 - u) ** 3));
      return { kind: 'ring', at: wave.at, width: size, height: size, opacity };
    });
  }

  protected front(): readonly Glow[] {
    return this.sparks.map((spark) => {
      const left = 1 - spark.age / spark.life;
      const size = spark.size * (0.5 + 0.5 * left);
      return { kind: 'spark', at: spark.at, offset: { x: spark.x, y: spark.y }, width: size, height: size, opacity: left };
    });
  }

  private frame(): Frame {
    return {
      at: { x: this.x + this.slack.x, y: this.y + this.slack.y },
      spin: this.spin,
      roll: this.roll,
      tilt: this.tilt,
      heading: this.heading,
      stretch: this.stretch,
      squash: this.squash,
      scale: this.scale,
      behind: this.behind(),
      front: this.front(),
    };
  }

  /** O que a velocidade faz com ele: rola a superfície, vira e estica. */
  private follow(dt: number, from: Point): void {
    const dx = this.x - from.x;
    const dy = this.y - from.y;
    this.velocity = { x: dx / Math.max(dt, 0.001), y: dy / Math.max(dt, 0.001) };

    const turn = (-this.spin * Math.PI) / 180;
    const down = this.onGround ? 0 : dy;
    this.roll = { x: this.roll.x + Math.cos(turn) * dx - Math.sin(turn) * down, y: this.roll.y + Math.sin(turn) * dx + Math.cos(turn) * down };

    const speed = Math.hypot(this.velocity.x, this.velocity.y);
    if (speed > 8) {
      const turnTo = ((degrees(Math.atan2(this.velocity.y, this.velocity.x)) - this.heading + 540) % 360) - 180;
      this.heading += turnTo * Math.min(1, dt * 10);
    }
    const stretchTo = this.stretches ? Math.min(0.15, speed / 2400) : 0;
    this.stretch += (stretchTo - this.stretch) * Math.min(1, dt * 12);
  }

  private fade(dt: number): void {
    const left = Math.exp(-dt * 6);
    this.slack = { x: this.slack.x * left, y: this.slack.y * left };

    for (const spark of this.sparks) {
      const slow = Math.exp(-(spark.drag ?? 0) * dt);
      spark.age += dt;
      spark.vx *= slow;
      spark.vy = spark.vy * slow + (spark.gravity ?? 0) * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
    }
    for (const wave of this.waves) wave.age += dt;
    this.sparks = this.sparks.filter((spark) => spark.age < spark.life);
    this.waves = this.waves.filter((wave) => wave.age < wave.life);
  }
}

/** Volta para o meio e fica: é quando há palavras em cima dele. */
export class Still extends Motion {
  override get settled(): boolean {
    return this.remaining < 0.5;
  }

  protected step(): void {
    // Parado.
  }
}

/** Um movimento feito de fases: cada uma é uma função, e diz qual vem depois. */
export abstract class PhasedMotion extends Motion {
  /** Quanto tempo a fase de agora já tem. */
  protected elapsed = 0;
  protected abstract phase: (dt: number) => void;

  protected step(dt: number): void {
    this.elapsed += dt;
    this.phase(dt);
  }

  protected enter(phase: (dt: number) => void): void {
    this.phase = phase;
    this.elapsed = 0;
  }
}
