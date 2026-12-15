import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

/** Um cadastro que a pessoa pode escolher, com o que ajuda a reconhecer (ex.: o bairro). */
export interface Suggestion {
  readonly id: string;
  readonly name: string;
  readonly detail: string | null;
}

/**
 * CampoSugestao: a pessoa digita e os cadastros que já existem aparecem embaixo. Escolher um fixa o campo, com um X
 * para trocar; seguir sem escolher quer dizer que é novo.
 */
@Component({
  selector: 'app-campo-sugestao',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-sugestao' },
  template: `
    @if (chosen(); as item) {
      <div class="cc-sugestao__field">
        <span class="cc-sugestao__chosen">
          {{ item.name }}
          @if (item.detail; as detail) {
            <span class="cc-sugestao__detail">· {{ detail }}</span>
          }
        </span>
        <button type="button" class="cc-sugestao__clear" [attr.aria-label]="'Trocar ' + item.name" (click)="chosen.set(null); text.set('')">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-sugestao__stroke" d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    } @else {
      <input
        #field
        class="cc-sugestao__field cc-sugestao__input"
        type="text"
        autocomplete="off"
        maxlength="80"
        [id]="inputId()"
        [placeholder]="placeholder()"
        [value]="text()"
        (input)="text.set(field.value)"
      />
      @if (visible().length) {
        <ul class="cc-sugestao__list" aria-label="Já existem">
          @for (option of visible(); track option.id) {
            <li>
              <button type="button" class="cc-sugestao__option" (click)="chosen.set(option)">
                {{ option.name }}
                @if (option.detail; as detail) {
                  <span class="cc-sugestao__detail">· {{ detail }}</span>
                }
              </button>
            </li>
          }
        </ul>
      }
    }
  `,
  styles: `
    // Bloco cc-sugestao (BEM).
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .cc-sugestao {
      &__field {
        display: flex;
        align-items: center;
        box-sizing: border-box;
        width: 100%;
        min-height: 48px;
        padding: 0 4px 0 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--surface-raised);
        color: var(--ink);
        font: 400 16px/22px var(--font-sans); // 16 px: abaixo disso o iPhone dá zoom ao focar
      }

      &__input::placeholder {
        color: var(--ink-muted);
        opacity: 1;
      }

      &__chosen {
        flex: 1;
        min-width: 0;
        font-weight: 600;
      }

      &__detail {
        color: var(--ink-muted);
        font-weight: 400;
      }

      &__clear {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        padding: 0;
        border: 0;
        border-radius: var(--radius-pill);
        background: none;
        color: var(--ink-muted);
        cursor: pointer;
      }

      &__stroke {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
      }

      &__list {
        margin: 0;
        padding: var(--space-1);
        border-radius: var(--radius-md);
        background: var(--surface-raised);
        box-shadow: var(--shadow-card);
        list-style: none;
      }

      &__option {
        width: 100%;
        min-height: 44px;
        padding: var(--space-2) 10px;
        border: 0;
        border-radius: var(--radius-sm);
        background: none;
        color: var(--ink);
        font: 600 15px/22px var(--font-sans);
        text-align: left;
        cursor: pointer;
      }

      &__option:active {
        background: var(--soft);
      }
    }
  `,
})
export class CampoSugestao {
  /** Liga o campo ao rótulo, que é de quem usa. */
  readonly inputId = input.required<string>();
  readonly placeholder = input('');
  /** Os que combinam com o texto; aparecem até cinco. */
  readonly options = input.required<readonly Suggestion[]>();
  readonly text = model('');
  readonly chosen = model<Suggestion | null>(null);

  protected readonly visible = computed(() => (this.text().trim() ? this.options().slice(0, 5) : []));
}
