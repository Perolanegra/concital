/** O corpo do Conci. O nome diz o que se vê, não o que ele sente: qualquer estado pode usar qualquer forma. */
export const Shape = {
  Sun: 'sun',
  Sun2d: 'sun2d',
  Universe: 'universe',
  Neutrons: 'neutrons',
  BlackHole: 'black-hole',
  PixelSunConfused: 'pixel-sun-confused',
  PixelSunSad: 'pixel-sun-sad',
} as const;

export type Shape = (typeof Shape)[keyof typeof Shape];

interface ShapeRule {
  /** É de luz clara: só aparece num cenário escuro. */
  readonly darkOnly: boolean;
  /** Tem lugar para palavras em cima. */
  readonly canHoldText: boolean;
}

export const SHAPE_RULES: Readonly<Record<Shape, ShapeRule>> = {
  [Shape.Sun]: { darkOnly: false, canHoldText: true },
  [Shape.Sun2d]: { darkOnly: false, canHoldText: true },
  [Shape.Universe]: { darkOnly: true, canHoldText: false },
  [Shape.Neutrons]: { darkOnly: true, canHoldText: false },
  [Shape.BlackHole]: { darkOnly: true, canHoldText: false },
  [Shape.PixelSunConfused]: { darkOnly: true, canHoldText: false },
  [Shape.PixelSunSad]: { darkOnly: false, canHoldText: false },
};
