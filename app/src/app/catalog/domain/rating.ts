import type { Report } from './report';

/** A nota de um prato ou lugar: a soma das notas dividida por quantas pessoas deram. */
export interface Rating {
  readonly average: number;
  readonly people: number;
}

/** Só contam os relatos com nota (os da semente não têm); null se nenhum tiver. */
export function ratingOf(reports: readonly Report[]): Rating | null {
  const notes = reports.flatMap((r) => (r.rating === null ? [] : [r.rating]));
  if (!notes.length) return null;
  return { average: notes.reduce((sum, n) => sum + n, 0) / notes.length, people: notes.length };
}
