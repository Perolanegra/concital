import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * O fundo vivo da bola do concierge: um sol que gira, com a coroa que pulsa e estrelas que piscam em volta. Igual em
 * qualquer tamanho. Dentro do movimento do concierge, a superfície também gira e rola com ele. Adaptado de "Major Sun", de reyrojo2 (https://uiverse.io/reyrojo2/afraid-horse-8, licença MIT).
 */
@Component({
  selector: 'app-bola-fundo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-bola-fundo', 'aria-hidden': 'true' },
  template: `
    <span class="cc-bola-fundo__disco"><span class="cc-bola-fundo__giro"><span class="cc-bola-fundo__superficie"></span></span></span>
    <span class="cc-bola-fundo__coroa"></span>
    <span class="cc-bola-fundo__coroa cc-bola-fundo__coroa--cheia"></span>
    @for (star of stars; track $index) {
      <svg class="cc-bola-fundo__estrela" viewBox="0 0 8 10" [style.left.%]="star.left / 3" [style.top.%]="star.top / 3" [style.animation-duration.s]="star.seconds">
        <path d="M4 0A4 5 0 0 0 8 5A4 5 0 0 0 4 10A4 5 0 0 0 0 5A4 5 0 0 0 4 0Z" />
      </svg>
    }
  `,
  styleUrl: './bola-fundo.scss',
})
export class BolaFundo {
  /** Onde fica cada estrela, em px do desenho (a bola tem 300), e em quanto tempo ela pisca. */
  protected readonly stars = [
    { left: -20, top: 0, seconds: 3 },
    { left: -40, top: 30, seconds: 2 },
    { left: 350, top: 90, seconds: 4 },
    { left: 200, top: 290, seconds: 3 },
    { left: 50, top: 270, seconds: 1.5 },
    { left: 250, top: -50, seconds: 4 },
    { left: 290, top: 60, seconds: 2 },
  ];
}
