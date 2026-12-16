import { type Observable, concat, concatMap, from, ignoreElements, of, repeat, startWith, timer } from 'rxjs';
import { typingMs } from '../texto-digitado/texto-digitado';

/** Como está a abertura: a saudação já encolheu para o canto? Que frase ele diz agora? */
export interface Conversa {
  readonly settled: boolean;
  readonly phrase: string | null;
}

/** A bola chega antes de ele falar. */
export const ARRIVAL_MS = 560;
const GREETING_MS = 900;
/** Sem frase: o tempo de a saudação encolher, ou de a frase anterior sumir. */
const PAUSE_MS = 640;
const READING_MS = 2600;

const during = (moment: Conversa, ms: number): Observable<Conversa> => timer(ms).pipe(ignoreElements(), startWith(moment));

/** Ele digita a saudação, ela encolhe, e as frases se revezam embaixo até a pessoa responder. Sem movimento, fica a primeira. */
export function conversa(saudacao: string, frases: readonly string[], still: boolean): Observable<Conversa> {
  if (still) return of({ settled: true, phrase: frases[0] ?? null });
  return concat(
    during({ settled: false, phrase: null }, ARRIVAL_MS + typingMs(saudacao) + GREETING_MS),
    from(frases).pipe(
      concatMap((phrase) => concat(during({ settled: true, phrase: null }, PAUSE_MS), during({ settled: true, phrase }, typingMs(phrase) + READING_MS))),
      repeat(),
    ),
  );
}
