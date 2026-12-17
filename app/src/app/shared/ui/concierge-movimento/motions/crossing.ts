import type { Glow, Point } from './glow';
import { BALL, CENTER, distance, ease } from './motion';
import { Star } from './star';

const SIDE = 1.6 * BALL;
const HEIGHT = 0.8 * BALL;
const FLIGHT_S = 0.95;
/** Com o desenho pronto, quanto ele leva para apagar, inteiro. */
const FADE_S = 0.25;
/** A largura do traço, e de quanto em quanto ele é marcado: bem mais perto do que a largura, para não falhar. */
const LINE = 0.45 * BALL;
const GAP = 18;

interface Mark {
  readonly at: Point;
  readonly since: number;
}

/**
 * Travessia: ele desenha um infinito com a própria luz, numa curva só. Sai do meio, dá a volta pela esquerda, cruza, dá a volta
 * pela direita e pousa no meio. O traço fica aceso até o símbolo se completar, e então apaga. É com ele pequeno.
 */
export class Crossing extends Star {
  protected override readonly shower = 1;
  private line: readonly Mark[] = [];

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
}
