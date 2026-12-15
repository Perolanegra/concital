import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton } from '@ionic/angular/ion-back-button';
import { IonContent } from '@ionic/angular/ion-content';
import { IonModal } from '@ionic/angular/ion-modal';
import { ToastController } from '@ionic/angular/toast-controller';
import { map } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import type { DishAtPlace } from '../../catalog/domain/catalog';
import { Chip, type ChipTone } from '../../shared/ui/chip/chip';
import { RelatoDestaque } from '../../shared/ui/relato-destaque/relato-destaque';
import { RelatosSheet } from './relatos-sheet';

interface InfoChip {
  readonly tone: ChipTone;
  readonly text: string;
}

/** O que a tela mostra: carregando, o prato, ou que ele não está no catálogo. */
type View = { readonly status: 'loading' } | { readonly status: 'missing'; readonly message: string } | { readonly status: 'ready'; readonly item: DishAtPlace };

/** Altura do painel de relatos aberto (fração da tela) e os pontos em que ele para. */
const SHEET_OPEN = 0.92;
const SHEET_STOPS = [0, SHEET_OPEN];

/**
 * Detalhe do prato: aberto pelo card do concierge ou do Explorar. O relato com mais estrelas abre o painel
 * de relatos. Só aparece o que o catálogo tem: sem endereço, sem seção de endereço.
 */
@Component({
  selector: 'app-prato-page',
  imports: [IonContent, IonBackButton, IonModal, Chip, RelatoDestaque, RelatosSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'prato-page', 'data-screen': 'detail' },
  template: `
    <ion-content>
      <div class="page">
        <div class="prato-page__bar">
          <ion-back-button class="prato-page__back" defaultHref="/concierge" text="" aria-label="Voltar" />
          @if (view().status === 'ready') {
            <button type="button" class="prato-page__save" aria-label="Salvar prato" (click)="soon('Salvar')">
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path class="prato-page__stroke" d="M6 3h12v18l-6-4-6 4z" /></svg>
            </button>
          }
        </div>

        @switch (view().status) {
          @case ('loading') {
            <p class="page__empty">Carregando o prato</p>
          }
          @case ('missing') {
            <p class="page__empty">{{ missing() }}</p>
          }
        }

        @if (item(); as item) {
          <div class="prato-page__photo" aria-hidden="true">Foto do prato</div>

          <header class="prato-page__identity">
            @if (item.dish.signature) {
              <span class="prato-page__badge">Carro-chefe</span>
            }
            <h1 class="prato-page__dish">{{ item.dish.name }}</h1>
            <p class="prato-page__place">
              {{ item.place.name }}
              @if (item.place.neighborhood; as hood) {
                <span class="prato-page__hood">· {{ hood }}</span>
              }
            </p>
          </header>

          @if (chips().length) {
            <div class="prato-page__chips">
              @for (chip of chips(); track chip.text) {
                <app-chip [tone]="chip.tone">{{ chip.text }}</app-chip>
              }
            </div>
          }

          @if (top(); as top) {
            <app-relato-destaque [report]="top" [total]="item.dish.reports.length" (open)="sheetOpen.set(true)" />
          }

          @if (address(); as lines) {
            <section class="prato-page__section" aria-labelledby="prato-endereco">
              <h2 class="prato-page__section-title" id="prato-endereco">Endereço</h2>
              @for (line of lines; track line) {
                <p class="prato-page__line">{{ line }}</p>
              }
            </section>
          }

          <ion-modal class="prato-page__sheet" [isOpen]="sheetOpen()" [initialBreakpoint]="sheetOpenAt" [breakpoints]="sheetStops" [handle]="true" [expandToScroll]="false" (didDismiss)="sheetOpen.set(false)">
            <ng-template>
              <app-relatos-sheet [dish]="item.dish" />
            </ng-template>
          </ion-modal>
        }
      </div>
    </ion-content>
  `,
  styleUrls: ['../page.scss', './prato-page.scss'],
})
export class PratoPage {
  private readonly catalog = inject(CatalogFacade);
  private readonly toasts = inject(ToastController);
  private readonly route = inject(ActivatedRoute);
  /** O id do prato na rota. No outlet do Ionic o paramMap não emite na hora: o valor inicial vem do snapshot. */
  private readonly dishId = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('id') ?? '',
  });

  protected readonly sheetOpenAt = SHEET_OPEN;
  protected readonly sheetStops = SHEET_STOPS;
  protected readonly sheetOpen = signal(false);

  protected readonly view = computed((): View => {
    const state = this.catalog.state();
    if (state.status === 'loading') return { status: 'loading' };
    if (state.status === 'error') return { status: 'missing', message: state.message };
    const item = this.catalog.find(this.dishId());
    return item ? { status: 'ready', item } : { status: 'missing', message: 'Esse prato não está no catálogo.' };
  });

  protected readonly item = computed(() => {
    const view = this.view();
    return view.status === 'ready' ? view.item : null;
  });

  protected readonly missing = computed(() => {
    const view = this.view();
    return view.status === 'missing' ? view.message : null;
  });

  protected readonly top = computed(() => this.item()?.dish.topReport() ?? null);

  /** O bom saber primeiro (o que pode estragar a ida), depois pagamento, porção e preço, o que houver. */
  protected readonly chips = computed((): readonly InfoChip[] => {
    const item = this.item();
    if (!item) return [];
    const info = [item.place.payment, item.dish.portion, item.dish.priceApprox].flatMap((text): InfoChip[] => (text ? [{ tone: 'info', text }] : []));
    return item.place.goodToKnow ? [{ tone: 'aviso', text: item.place.goodToKnow }, ...info] : info;
  });

  /** Rua e número, e o bairro com a cidade; null quando o catálogo não tem nenhum dos dois. */
  protected readonly address = computed((): readonly string[] | null => {
    const item = this.item();
    if (!item) return null;
    const city = this.catalog.city();
    const area = item.place.neighborhood ? [item.place.neighborhood, city].filter(Boolean).join(', ') : null;
    const lines = [item.place.address, area].filter((line): line is string => Boolean(line));
    return lines.length ? lines : null;
  });

  /** Salvar precisa do login: por enquanto, avisa. */
  protected async soon(action: string): Promise<void> {
    const toast = await this.toasts.create({ message: `${action} chega com o login.`, duration: 2500, position: 'top' });
    await toast.present();
  }
}
