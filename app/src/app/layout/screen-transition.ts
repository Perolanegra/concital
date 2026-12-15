import { Injectable, inject } from '@angular/core';
import { AnimationController } from '@ionic/angular/animation-controller';
import { type PlatformMode, SCREEN_MOTION, type ScreenChange } from './screen-motion';

type Animation = ReturnType<AnimationController['create']>;

/** O que o ion-router-outlet informa a cada troca de tela. */
export interface ScreenTransitionOptions {
  readonly mode: PlatformMode;
  readonly direction?: 'forward' | 'back';
  readonly enteringEl: HTMLElement;
  readonly leavingEl?: HTMLElement;
}

/** Uma tela que se empilha sobre as áreas do menu se marca com `data-screen="detail"` no host. */
const isDetail = (screen: HTMLElement | undefined): boolean => screen?.dataset['screen'] === 'detail';

export function screenChange({ direction, enteringEl, leavingEl }: ScreenTransitionOptions): ScreenChange {
  if (direction === 'back' && isDetail(leavingEl)) return 'pop';
  return isDetail(enteringEl) ? 'push' : 'sibling';
}

/**
 * Transição entre as telas do shell, por plataforma. Substitui a padrão do Ionic, que conta com telas opacas:
 * as nossas são transparentes sobre o degradê, e a de baixo aparecia através da de cima.
 */
@Injectable({ providedIn: 'root' })
export class ScreenTransition {
  private readonly animations = inject(AnimationController);

  /** AnimationBuilder para o [animation] do ion-router-outlet. */
  readonly builder = (_outlet: HTMLElement, options: ScreenTransitionOptions): Animation => {
    const { enter, leave, enterDelayMs } = SCREEN_MOTION[options.mode][screenChange(options)];

    const entering = this.animations
      .create()
      .addElement(options.enteringEl)
      .beforeRemoveClass('ion-page-invisible')
      .delay(enterDelayMs)
      .duration(enter.durationMs)
      .easing(enter.easing)
      .fill('both')
      .fromTo('opacity', enter.awayOpacity, 1)
      .fromTo('transform', enter.awayTransform, 'none');

    const transition = this.animations.create().addAnimation(entering);
    const { leavingEl } = options;
    if (!leavingEl) return transition;

    const leaving = this.animations
      .create()
      .addElement(leavingEl)
      .duration(leave.durationMs)
      .easing(leave.easing)
      .fill('both')
      .fromTo('opacity', 1, leave.awayOpacity)
      .fromTo('transform', 'none', leave.awayTransform)
      // O Ionic só esconde a tela antiga um quadro depois de desfazer a animação: sem isto, ela pisca no fim.
      // Passo 0 é o gesto de voltar cancelado: a tela fica.
      .onFinish((step) => {
        if (step === 1) leavingEl.classList.add('ion-page-hidden');
      });
    return transition.addAnimation(leaving);
  };
}
