import { type Conversa, conversa } from './conversa';

describe('conversa', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('saúda, encolhe a saudação e reveza as frases, voltando à primeira', () => {
    const seen: Conversa[] = [];
    const sub = conversa('Oi', ['a', 'b'], false).subscribe((c) => seen.push(c));
    expect(seen).toEqual([{ settled: false, phrase: null }]);
    vi.advanceTimersByTime(12_000);
    sub.unsubscribe();
    expect(seen.slice(1, 7).map((c) => c.phrase)).toEqual([null, 'a', null, 'b', null, 'a']);
    expect(seen.slice(1).every((c) => c.settled)).toBe(true);
  });

  it('com "reduzir movimento", a primeira frase fica parada', () => {
    const seen: Conversa[] = [];
    conversa('Oi', ['a', 'b'], true).subscribe((c) => seen.push(c));
    expect(seen).toEqual([{ settled: true, phrase: 'a' }]);
  });
});
