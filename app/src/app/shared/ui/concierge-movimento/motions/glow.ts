export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Os rastros de luz que um movimento deixa. O desenho de cada um está em `concierge-movimento.scss`. */
export type GlowKind = 'spark' | 'trail' | 'ring' | 'streak' | 'halo' | 'target' | 'dot' | 'tail' | 'core';

/** Uma luz num instante, nas medidas do palco. */
export interface Glow {
  readonly kind: GlowKind;
  /** O ponto do palco a que ela pertence. */
  readonly at: Point;
  /** O quanto ela está longe desse ponto, em relação ao tamanho da bola. */
  readonly offset?: Point;
  readonly width: number;
  readonly height: number;
  /** Em graus. */
  readonly angle?: number;
  readonly opacity: number;
}

/** Uma faísca solta, que anda sozinha até apagar. */
export interface Spark {
  readonly at: Point;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  readonly life: number;
  readonly size: number;
  readonly drag?: number;
  readonly gravity?: number;
}

/** Uma onda: um anel que abre (ou fecha), ou o risco de um salto. */
export type Wave =
  | { readonly kind: 'ring'; readonly at: Point; readonly from: number; readonly to: number; readonly life: number; readonly opacity: number; age: number }
  | { readonly kind: 'streak'; readonly at: Point; readonly length: number; readonly angle: number; readonly life: number; readonly opacity: number; age: number };
