import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { EMPTY, type Observable, Subject, catchError, concatMap, tap } from 'rxjs';
import { CatalogFacade } from '../../catalog/application/catalog.facade';
import type { Report } from '../../catalog/domain/report';
import { CommunityRepository, type PublishResult } from '../domain/community.repository';
import type { NewReport } from '../domain/new-report';

/** O que a pessoa logada faz: publicar um relato e dar estrela. Depois, o catálogo é lido de novo. */
@Injectable()
export class CommunityFacade {
  private readonly repository = inject(CommunityRepository);
  private readonly catalog = inject(CatalogFacade);
  private readonly stars = new Subject<Report>();

  constructor() {
    this.stars
      .pipe(
        concatMap((report) =>
          this.repository.setStar(report.id, !report.starred).pipe(
            catchError((e: unknown) => {
              console.error('estrela', e);
              return EMPTY;
            }),
            tap(() => this.catalog.reload()),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  publish(report: NewReport, confirmed: boolean): Observable<PublishResult> {
    return this.repository.publish(report, confirmed).pipe(
      tap((result) => {
        if (result.kind === 'published') this.catalog.reload();
      }),
    );
  }

  /** Dá ou tira a estrela, com uma vibração leve ao dar. */
  toggleStar(report: Report): void {
    if (!report.starred) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined);
    this.stars.next(report);
  }
}
