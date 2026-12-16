import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { type Observable, catchError, map, of, throwError, timeout } from 'rxjs';
import { API_URL } from '../../shared/api-url';
import { CommunityRepository, type Match, type PublishResult } from '../domain/community.repository';
import type { NewReport, Subject } from '../domain/new-report';

const TIMEOUT_MS = 10_000;

interface PublishedDto {
  placeId: string;
  dishId: string | null;
}

interface SimilarDto {
  code: 'similar';
  places: Match[];
  dishes: Match[];
}

const toRef = (subject: Subject): { id: string } | { name: string } => (subject.kind === 'known' ? { id: subject.id } : { name: subject.name });

function isSimilar(body: unknown): body is SimilarDto {
  return typeof body === 'object' && body !== null && 'code' in body && body.code === 'similar';
}

/** Os relatos da comunidade pela API em Go. */
@Injectable()
export class HttpCommunityRepository extends CommunityRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/reports`;

  publish(report: NewReport, confirmed: boolean): Observable<PublishResult> {
    const body = {
      place: toRef(report.place),
      kind: report.experience,
      dish: report.dish && toRef(report.dish),
      neighborhood: report.neighborhood ?? '',
      text: report.text,
      rating: report.rating,
      priceCents: report.priceCents,
      confirmed,
    };
    return this.http.post<PublishedDto>(this.url, body).pipe(
      timeout(TIMEOUT_MS),
      map(({ placeId, dishId }): PublishResult => ({ kind: 'published', placeId, dishId })),
      catchError((e: unknown) => {
        if (!(e instanceof HttpErrorResponse)) return throwError(() => e);
        const body: unknown = e.error;
        return isSimilar(body) ? of<PublishResult>({ kind: 'similar', places: body.places, dishes: body.dishes }) : throwError(() => e);
      }),
    );
  }

  setStar(reportId: string, on: boolean): Observable<void> {
    const url = `${this.url}/${encodeURIComponent(reportId)}/star`;
    return (on ? this.http.put<void>(url, null) : this.http.delete<void>(url)).pipe(timeout(TIMEOUT_MS));
  }
}
