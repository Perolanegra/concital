import type { Type } from '@angular/core';
import { Shape } from '../../../concierge/domain/shape';
import { BolaFundo } from '../bola-fundo/bola-fundo';
import { FormaBuraco } from './formas/forma-buraco';
import { FormaFogo } from './formas/forma-fogo';
import { FormaNeutrons } from './formas/forma-neutrons';
import { FormaSolzinho, type SolzinhoMood } from './formas/forma-solzinho';
import { FormaUniverso } from './formas/forma-universo';

interface ShapeView {
  readonly component: Type<unknown>;
  readonly inputs?: Readonly<Record<string, unknown>>;
}

const pixelSun = (mood: SolzinhoMood): ShapeView => ({ component: FormaSolzinho, inputs: { mood } });

/** O componente que desenha cada forma, pelo nome. Uma forma nova não compila até ganhar uma linha aqui. */
export const SHAPES: Readonly<Record<Shape, ShapeView>> = {
  [Shape.Sun]: { component: BolaFundo },
  [Shape.Sun2d]: { component: FormaFogo },
  [Shape.Universe]: { component: FormaUniverso },
  [Shape.Neutrons]: { component: FormaNeutrons },
  [Shape.BlackHole]: { component: FormaBuraco },
  [Shape.PixelSunConfused]: pixelSun('confused'),
  [Shape.PixelSunSad]: pixelSun('sad'),
};
