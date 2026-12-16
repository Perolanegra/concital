import { ChangeDetectionStrategy, Component } from '@angular/core';

/** O fundo vivo da bola do concierge, igual em qualquer tamanho. */
@Component({
  selector: 'app-bola-fundo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-bola-fundo', 'aria-hidden': 'true' },
  template: `
    <span class="cc-bola-fundo__tom cc-bola-fundo__tom--cobre"></span>
    <span class="cc-bola-fundo__tom cc-bola-fundo__tom--acafrao"></span>
    <span class="cc-bola-fundo__giro"></span>
    <span class="cc-bola-fundo__brilho"></span>
    <span class="cc-bola-fundo__luz"></span>
  `,
  styleUrl: './bola-fundo.scss',
})
export class BolaFundo {}
