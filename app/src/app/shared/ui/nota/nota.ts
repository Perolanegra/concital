import { ChangeDetectionStrategy, Component, model } from '@angular/core';

/** Nota: a pessoa escolhe de 1 a 5 estrelas. São botões de rádio: o teclado e o leitor de tela já sabem usar. */
@Component({
  selector: 'app-nota',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-nota', role: 'radiogroup', 'aria-label': 'Nota de 1 a 5' },
  template: `
    @for (n of notes; track n) {
      <label class="cc-nota__option">
        <input class="cc-nota__input" type="radio" name="nota" [value]="n" [checked]="value() === n" [attr.aria-label]="n === 1 ? '1 estrela' : n + ' estrelas'" (change)="value.set(n)" />
        <svg class="cc-nota__star" [class.cc-nota__star--full]="n <= (value() ?? 0)" width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z" />
        </svg>
      </label>
    }
  `,
  styles: `
    // Bloco cc-nota (BEM).
    :host {
      display: flex;
      margin-left: calc((var(--size-toque) - 32px) / -2); // a primeira estrela alinha com o texto
    }

    .cc-nota {
      &__option {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--size-toque);
        height: var(--size-toque);
        cursor: pointer;
      }

      // O rádio cobre a estrela, invisível; só o anel de foco dele aparece.
      &__input {
        position: absolute;
        inset: 4px;
        margin: 0;
        appearance: none;
        border-radius: var(--radius-pill);
        cursor: pointer;
      }

      &__star {
        fill: transparent;
        stroke: var(--dende);
        stroke-width: 1.5;
        stroke-linejoin: round;
      }

      &__star--full {
        fill: var(--dende-fill);
      }
    }
  `,
})
export class Nota {
  readonly value = model<number | null>(null);
  protected readonly notes = [1, 2, 3, 4, 5];
}
