import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

/**
 * CampoResposta (design system): o campo do rodapé do painel de relatos, com enviar e limpar dentro dele. Ao
 * responder um post, a citação "Respondendo a …" aparece acima, com um X para cancelar.
 */
@Component({
  selector: 'app-campo-resposta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'cc-reply' },
  template: `
    @if (replyingTo(); as author) {
      <div class="cc-reply__quote">
        <span class="cc-reply__quote-text">Respondendo a <b class="cc-reply__quote-author">{{ author }}</b></span>
        <button type="button" class="cc-reply__icon" aria-label="Cancelar resposta" (click)="cancelReply.emit()">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-reply__stroke" d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    }
    <form class="cc-reply__field" (submit)="submit($event)">
      <input
        class="cc-reply__input"
        type="text"
        enterkeyhint="send"
        [attr.aria-label]="placeholder()"
        [placeholder]="placeholder()"
        [value]="text()"
        (input)="text.set(field.value)"
        #field
      />
      @if (hasText()) {
        <button type="button" class="cc-reply__icon cc-reply__icon--muted" aria-label="Limpar" (click)="text.set(''); field.focus()">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-reply__stroke" d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      }
      <button type="submit" class="cc-reply__icon" aria-label="Enviar" [disabled]="!hasText()">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path class="cc-reply__stroke" d="M4 12l16-8-6 16-2.5-6.5z" /></svg>
      </button>
    </form>
  `,
  styles: `
    // Bloco cc-reply (BEM): as regras do bloco no :host, que leva a classe.
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .cc-reply {
      &__quote {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
        padding: 2px 4px 2px 12px;
        border-left: 3px solid var(--destaque);
        border-radius: var(--radius-xs);
        background: var(--soft);
      }

      &__quote-text {
        font: var(--text-caption);
        color: var(--ink-muted);
      }

      &__quote-author {
        color: var(--destaque);
        font-weight: 600;
      }

      &__field {
        display: flex;
        align-items: center;
        gap: 2px;
        box-sizing: border-box;
        height: 48px;
        margin: 0;
        padding: 0 4px 0 14px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--surface-raised);
      }

      &__input {
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        color: var(--ink);
        font: var(--text-body);
        outline: none;
      }

      &__input::placeholder {
        color: var(--ink-muted);
      }

      // Botão de ícone sem fundo nem contorno: no hover surge um círculo soft, ao pressionar line (160 ms).
      &__icon {
        display: flex;
        flex: none;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        padding: 0;
        border: 0;
        border-radius: var(--radius-pill);
        background: transparent;
        color: var(--destaque);
        cursor: pointer;
        transition: background-color 160ms ease;
      }

      &__icon:hover {
        background: var(--soft);
      }

      &__icon:active {
        background: var(--line);
      }

      &__icon:disabled {
        opacity: 0.4;
        cursor: default;
      }

      &__icon--muted {
        color: var(--ink-muted);
      }

      &__stroke {
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
    }
  `,
})
export class CampoResposta {
  /** Autor do post que está sendo respondido, ou null. */
  readonly replyingTo = input<string | null>(null);
  readonly send = output<string>();
  readonly cancelReply = output<void>();

  protected readonly text = signal('');
  protected readonly hasText = computed(() => this.text().trim().length > 0);
  protected readonly placeholder = computed(() => (this.replyingTo() ? 'Escreva sua resposta' : 'Conte como foi'));

  protected submit(event: Event): void {
    event.preventDefault();
    const text = this.text().trim();
    if (!text) return;
    this.send.emit(text);
    this.text.set('');
  }
}
