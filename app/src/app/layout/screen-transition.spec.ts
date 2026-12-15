import { TestBed } from '@angular/core/testing';
import { SCREEN_MOTION } from './screen-motion';
import { ScreenTransition, screenChange } from './screen-transition';

function screen(detail = false): HTMLElement {
  const el = document.createElement('div');
  if (detail) el.dataset['screen'] = 'detail';
  return el;
}

describe('transição entre telas', () => {
  it('distingue áreas irmãs, abrir o detalhe e voltar dele', () => {
    const area = screen();
    const detail = screen(true);
    expect(screenChange({ mode: 'ios', direction: 'forward', enteringEl: screen(), leavingEl: area })).toBe('sibling');
    expect(screenChange({ mode: 'ios', direction: 'back', enteringEl: screen(), leavingEl: area })).toBe('sibling');
    expect(screenChange({ mode: 'ios', direction: 'forward', enteringEl: detail, leavingEl: area })).toBe('push');
    expect(screenChange({ mode: 'ios', direction: 'back', enteringEl: area, leavingEl: detail })).toBe('pop');
  });

  it('onde as telas não deslizam, a nova só aparece depois que a antiga sumiu', () => {
    for (const motion of [SCREEN_MOTION.ios.sibling, ...Object.values(SCREEN_MOTION.md)]) {
      expect(motion.leave.awayOpacity).toBe(0);
      expect(motion.enterDelayMs).toBeGreaterThanOrEqual(motion.leave.durationMs);
    }
  });

  it('anima as duas telas com o movimento da plataforma', () => {
    const [enteringEl, leavingEl] = [screen(true), screen()];
    const transition = TestBed.inject(ScreenTransition).builder(screen(), { mode: 'ios', direction: 'forward', enteringEl, leavingEl });
    const entering = transition.childAnimations.find((a) => a.elements.includes(enteringEl));
    const leaving = transition.childAnimations.find((a) => a.elements.includes(leavingEl));
    expect(entering?.getKeyframes()[0]).toMatchObject({ transform: 'translateX(100%)' });
    expect(leaving?.getKeyframes().at(-1)).toMatchObject({ transform: 'translateX(-33%)' });
  });
});
