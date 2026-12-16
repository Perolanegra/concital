import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * ConciIcone (design system): o Conci em miniatura, como linhas de voz. Parado, elas respiram; com o ponteiro em cima ou no
 * toque, o sol acende atrás delas e elas dançam. É só o desenho: o botão em volta diz o que ele faz.
 */
@Component({
  selector: 'app-conci-icone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-conci-icone', 'aria-hidden': 'true' },
  template: `
    <span class="cc-conci-icone__sol"></span>
    <span class="cc-conci-icone__linhas">
      @for (height of heights; track $index) {
        <span class="cc-conci-icone__danca" [style.--i]="$index"><span class="cc-conci-icone__linha" [style.height.%]="height"></span></span>
      }
    </span>
  `,
  styleUrl: './conci-icone.scss',
})
export class ConciIcone {
  /** A altura de cada linha, em % do desenho: o contorno de uma fala. */
  protected readonly heights = [36, 68, 100, 60, 32];
}
