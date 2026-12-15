import type { Observable } from 'rxjs';
import type { NewReport } from './new-report';

/** Um cadastro parecido com o que a pessoa quer criar. */
export interface Match {
  readonly id: string;
  readonly name: string;
  readonly neighborhood: string | null;
}

/** Publicou, ou achou cadastros parecidos e pede confirmação antes de criar outro. */
export type PublishResult =
  | { readonly kind: 'published'; readonly placeId: string; readonly dishId: string | null }
  | { readonly kind: 'similar'; readonly places: readonly Match[]; readonly dishes: readonly Match[] };

/** Porta da comunidade. */
export abstract class CommunityRepository {
  /** confirmed: a pessoa já viu os parecidos e é mesmo outro. */
  abstract publish(report: NewReport, confirmed: boolean): Observable<PublishResult>;
  abstract setStar(reportId: string, on: boolean): Observable<void>;
}
