import { Injectable, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, interval, map, timer } from 'rxjs';
import { CatalogFacade, type CatalogState } from '../../catalog/application/catalog.facade';
import { ConciergeFacade } from '../../concierge/application/concierge.facade';
import { screenOwner } from '../../concierge/application/screen-owner';
import type { BehaviorState } from '../../concierge/domain/behavior';
import { BEHAVIORS } from '../../concierge/domain/behaviors.seed';
import { ConciOwner } from '../../concierge/domain/owner';
import { IdentityFacade } from '../../identity/application/identity.facade';
import { REDUCED_MOTION } from '../../shared/reduced-motion';
import type { BallPhase } from '../../shared/ui/bola-concierge/bola-concierge';
import { salutationAt } from './salutation';

/** Cada sugestão dura um ciclo de 9 s (design system): metade na frase, metade com os dados dentro da bola. */
const PHASE_MS = 4500;
/** A saudação confere a hora a cada minuto. */
const SALUTATION_MS = 60_000;

/** O que o Conci faz aqui, por enquanto. O raciocínio (Fase 4) entra por `ConciergeFacade.follow`. */
const CONCI_DOES: Readonly<Record<CatalogState['status'], BehaviorState>> = { loading: BEHAVIORS.cometSearch, ready: BEHAVIORS.calmDrift, error: BEHAVIORS.fallingLeaf };

/** A tela inicial: a saudação e a sugestão da vez. Registrada pela tela. */
@Injectable()
export class HomeFacade {
  private readonly catalog = inject(CatalogFacade);
  private readonly identity = inject(IdentityFacade);
  private readonly conci = inject(ConciergeFacade);
  private readonly owner = screenOwner(ConciOwner.Home);
  private readonly still = inject(REDUCED_MOTION);
  /** Quantas fases já passaram: um fluxo do tempo, não um setInterval. */
  private readonly tick = toSignal(interval(PHASE_MS), { initialValue: 0 });
  /** Bom dia, boa tarde ou boa noite, acompanhando o relógio. */
  private readonly salutation = toSignal(
    timer(SALUTATION_MS, SALUTATION_MS).pipe(
      map(() => salutationAt(new Date())),
      distinctUntilChanged(),
    ),
    { initialValue: salutationAt(new Date()) },
  );

  /** "Boa noite, Igor · Salvador"; sem login, sem o nome. */
  readonly greeting = computed(() => {
    const firstName = this.identity.user()?.name.split(' ')[0];
    const hello = firstName ? `${this.salutation()}, ${firstName}` : this.salutation();
    return [hello, this.catalog.city()].filter(Boolean).join(' · ');
  });

  readonly suggestion = computed(() => {
    const list = this.catalog.signatures();
    return list.length ? list[Math.floor(this.tick() / 2) % list.length] : null;
  });

  /** Com "reduzir movimento", a bola fica na frase: os dados do prato já estão todos do lado de fora. */
  readonly phase = computed((): BallPhase => (this.tick() % 2 === 1 && !this.still ? 'facts' : 'phrase'));

  readonly waiting = computed(() => this.catalog.error() ?? 'Abrindo o catálogo');

  readonly conciNow = this.conci.current;
  /** O corpo terminou o movimento: o motor solta a trava, se houver. */
  motionEnded(ended: BehaviorState): void {
    this.conci.motionEnded(ended);
  }
  private readonly steps = toObservable(computed(() => CONCI_DOES[this.catalog.state().status]));

  /** A tela está na frente: o Conci passa a acompanhar o catálogo. */
  enter(): void {
    this.conci.follow(this.steps, this.owner);
  }
}
