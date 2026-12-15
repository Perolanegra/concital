/** Como uma tela dá lugar a outra: áreas irmãs do menu, abrir um detalhe, ou voltar dele. */
export type ScreenChange = 'sibling' | 'push' | 'pop';
export type PlatformMode = 'ios' | 'md';

/** Um lado da transição. "away" é a tela fora de cena: de onde a nova vem ou para onde a antiga vai. */
interface Side {
  readonly durationMs: number;
  readonly easing: string;
  readonly awayOpacity: number;
  readonly awayTransform: string;
}

export interface ScreenMotion {
  readonly leave: Side;
  readonly enter: Side;
  /** Espera antes de a nova aparecer. */
  readonly enterDelayMs: number;
}

/** A curva do design system: entra rápido e assenta devagar. */
const SETTLE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const IN_PLACE = 'translateX(0)';

/** A antiga some por completo e só então a nova surge: as duas nunca aparecem juntas. */
function through(leaveMs: number, enterMs: number, enterFrom: string, leaveTo = IN_PLACE): ScreenMotion {
  return {
    leave: { durationMs: leaveMs, easing: 'linear', awayOpacity: 0, awayTransform: leaveTo },
    enter: { durationMs: enterMs, easing: SETTLE, awayOpacity: 0, awayTransform: enterFrom },
    enterDelayMs: leaveMs,
  };
}

/** O detalhe, opaco, desliza por cima (ou sai de cima) da tela de baixo, que anda um terço. */
function slide(enterFrom: string, leaveTo: string): ScreenMotion {
  return {
    leave: { durationMs: 320, easing: SETTLE, awayOpacity: 1, awayTransform: leaveTo },
    enter: { durationMs: 320, easing: SETTLE, awayOpacity: 1, awayTransform: enterFrom },
    enterDelayMs: 0,
  };
}

/** O movimento de cada plataforma. */
export const SCREEN_MOTION: Readonly<Record<PlatformMode, Readonly<Record<ScreenChange, ScreenMotion>>>> = {
  ios: {
    sibling: through(60, 180, IN_PLACE), // dissolução curta, sem deslocar nada
    push: slide('translateX(100%)', 'translateX(-33%)'),
    pop: slide('translateX(-33%)', 'translateX(100%)'),
  },
  // Material 3: "fade through" entre irmãs e "shared axis" ao abrir e voltar.
  md: {
    sibling: through(90, 210, 'scale(0.92)'),
    push: through(90, 210, 'translateX(30px)', 'translateX(-30px)'),
    pop: through(90, 210, 'translateX(-30px)', 'translateX(30px)'),
  },
};
