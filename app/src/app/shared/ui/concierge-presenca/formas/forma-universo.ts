import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * O universo: os planetas giram em volta da estrela, que vira um buraco negro e volta. O concierge junta as pontas.
 * Adaptado de "Black Hole Loader", de BlackisPlay (https://uiverse.io/BlackisPlay/nervous-panda-86).
 */
@Component({
  selector: 'app-forma-universo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-forma-universo' },
  template: `
    <span class="cc-forma-universo__orbita"></span>
    <span class="cc-forma-universo__orbita cc-forma-universo__orbita--meio"></span>
    <span class="cc-forma-universo__orbita cc-forma-universo__orbita--fora"></span>
    <span class="cc-forma-universo__sombra"></span>
    <span class="cc-forma-universo__estrela"></span>
    <span class="cc-forma-universo__buraco">
      <span class="cc-forma-universo__disco cc-forma-universo__disco--atras"></span>
      <span class="cc-forma-universo__vazio"></span>
      <span class="cc-forma-universo__disco"></span>
    </span>
    <span class="cc-forma-universo__cometa"></span>
  `,
  styleUrl: './forma-universo.scss',
})
export class FormaUniverso {}
