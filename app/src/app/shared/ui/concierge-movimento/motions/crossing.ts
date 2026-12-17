import type { Glow, Point } from './glow';
import { BALL, CENTER, distance, ease } from './motion';
import { Star } from './star';

const SIDE = 1.5 * BALL;
const HEIGHT = 2.3 * BALL;
const FLIGHT_S = 0.95;
/** Quanto o rastro leva para apagar, e de quanto em quanto ele é marcado: mais perto do que a largura dele, para não falhar. */
const TRAIL_S = 0.38;
const TRAIL_GAP = 30;

interface Mark {
  readonly at: Point;
  readonly since: number;
}

/**
 * Travessia: um oito numa curva só, sem quinas. Sai do meio, desce para a esquerda, sobe pelo lado, cruza a tela descendo para
 * a direita, sobe e pousa no meio. O rastro segue a curva e apaga aos poucos. É para uma tela em pé, com ele pequeno.
 */
export class Crossing extends Star {
  protected override readonly shower = 1;
  private trail: readonly Mark[] = [];

  protected phase = (dt: number): void => {
    const turn = 2 * Math.PI * ease(Math.min(1, this.time / FLIGHT_S));
    this.x = CENTER.x - SIDE * Math.sin(turn);
    this.y = CENTER.y + HEIGHT * Math.sin(2 * turn);
    this.burn(dt);
  };

  protected override step(dt: number): void {
    const from = this.at;
    super.step(dt);
    // Num quadro ele anda mais do que o espaço entre as marcas: preenche o caminho.
    const marks = Math.ceil(distance(from, this.at) / TRAIL_GAP);
    const passed = Array.from({ length: marks }, (_, i): Mark => {
      const k = (i + 1) / marks;
      return { at: { x: from.x + (this.x - from.x) * k, y: from.y + (this.y - from.y) * k }, since: this.time };
    });
    this.trail = [...this.trail.filter((mark) => this.time - mark.since < TRAIL_S), ...passed];
  }

  /** Só o rastro: a cauda reta das outras estrelas sairia da curva. */
  protected override behind(): readonly Glow[] {
    return this.trail.map(({ at, since }) => {
      const left = Math.max(0, 1 - (this.time - since) / TRAIL_S);
      const size = BALL * (0.25 + 0.65 * left);
      return { kind: 'trail', at, width: size, height: size, opacity: 0.55 * left * left };
    });
  }
}
