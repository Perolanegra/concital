import type { Glow, Point } from './glow';
import { BALL, CENTER, distance, ease } from './motion';
import { Star } from './star';

/** O infinito em pé: duas vezes mais alto do que largo, que é a proporção do símbolo. */
const HEIGHT = 2.2 * BALL;
const SIDE = HEIGHT / 2;
const FLIGHT_S = 0.95;
/** Com o desenho pronto, quanto ele leva para apagar, inteiro. */
const FADE_S = 0.3;
/** A largura do traço, e de quanto em quanto ele é marcado: bem mais perto do que a largura, para não falhar. */
const LINE = 0.5 * BALL;
const GAP = 22;

/** De volta ao meio, quanto ele gira no lugar, quantos graus, e quantos brilhos solta por segundo. */
const TWIRL_S = 0.8;
const TWIRL_DEG = 900;
const SPARKLES = 90;

interface Mark {
  readonly at: Point;
  readonly since: number;
}

/**
 * Travessia: ele desenha um infinito em pé com a própria luz, numa curva só: sai do meio, dá a volta por baixo, cruza, dá a
 * volta por cima e pousa no meio. O traço fica aceso até o símbolo se completar. Então ele gira no lugar, soltando brilhos.
 * É para uma tela em pé, com ele pequeno.
 */
export class Crossing extends Star {
  protected override readonly shower = 1;
  private line: readonly Mark[] = [];
  private owed = 0;

  private readonly fly = (dt: number): void => {
    const u = Math.min(1, this.elapsed / FLIGHT_S);
    const turn = 2 * Math.PI * ease(u);
    this.x = CENTER.x - SIDE * Math.sin(2 * turn);
    this.y = CENTER.y + HEIGHT * Math.sin(turn);
    this.burn(dt);
    if (u >= 1) this.enter(this.twirl);
  };

  private readonly twirl = (dt: number): void => {
    const u = Math.min(1, this.elapsed / TWIRL_S);
    const pace = Math.sin(Math.PI * u); // pega velocidade e para devagar
    this.spin += dt * (TWIRL_DEG / TWIRL_S) * (Math.PI / 2) * pace;
    this.squash = 0;
    const size = 1 + 0.12 * pace;
    this.scale = { x: size, y: size };
    this.owed += dt * SPARKLES * pace;
    for (; this.owed >= 1; this.owed--) this.sparkle();
  };

  protected phase = this.fly;

  override get finished(): boolean {
    return this.time >= FLIGHT_S + TWIRL_S;
  }

  protected override step(dt: number): void {
    const from = this.at;
    super.step(dt);
    // Num quadro ele anda mais do que o espaço entre as marcas: preenche o caminho.
    const marks = Math.ceil(distance(from, this.at) / GAP);
    const passed = Array.from({ length: marks }, (_, i): Mark => {
      const k = (i + 1) / marks;
      return { at: { x: from.x + (this.x - from.x) * k, y: from.y + (this.y - from.y) * k }, since: this.time };
    });
    this.line = [...this.line, ...passed];
  }

  /** Só o traço: a cauda reta das outras estrelas sairia da curva. O começo dele fica um pouco mais fraco que o fim. */
  protected override behind(): readonly Glow[] {
    const lit = 1 - (this.time - FLIGHT_S) / FADE_S;
    if (lit <= 0) return [];
    return this.line.map(({ at, since }) => {
      const fresh = 1 - 0.5 * ((this.time - since) / (FLIGHT_S + FADE_S));
      return { kind: 'trail', at, width: LINE, height: LINE, opacity: 0.6 * fresh * Math.min(1, lit) };
    });
  }

  /** Um brilho que sai da borda dele, no sentido do giro, e se afasta. */
  private sparkle(): void {
    const angle = this.between(0, 2 * Math.PI);
    const out: Point = { x: Math.cos(angle), y: Math.sin(angle) };
    const along = this.between(160, 260);
    const away = this.between(90, 190);
    this.sparks.push({
      at: this.at,
      x: (out.x * BALL) / 2,
      y: (out.y * BALL) / 2,
      vx: out.x * away - out.y * along,
      vy: out.y * away + out.x * along,
      age: 0,
      life: this.between(0.35, 0.6),
      size: this.between(7, 16),
      drag: 2,
    });
  }
}
