import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * O anel de fogo: o concierge ouve e responde. Adaptado do loader de YarikZhukovDesigner
 * (https://uiverse.io/YarikZhukovDesigner/neat-mole-44).
 */
@Component({
  selector: 'app-forma-fogo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-forma-fogo' },
  template: `
    <span class="cc-forma-fogo__anel">
      <span class="cc-forma-fogo__chama cc-forma-fogo__chama--longe"></span>
      <span class="cc-forma-fogo__chama cc-forma-fogo__chama--perto"></span>
      <span class="cc-forma-fogo__chama"></span>
    </span>
    <span class="cc-forma-fogo__miolo"></span>
  `,
  styleUrl: './forma-fogo.scss',
})
export class FormaFogo {}
