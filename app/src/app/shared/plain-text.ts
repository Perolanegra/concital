/** Sem acento, sem pontuação e em minúsculas. */
function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .toLowerCase();
}

/** O texto para comparar: sem acento, sem pontuação e em minúsculas. */
export function plainText(text: string): string {
  return fold(text).trim();
}

/** As palavras procuradas; nenhuma quando só há espaço ou pontuação. */
export function wordsOf(query: string): readonly string[] {
  return plainText(query).split(/\s+/).filter(Boolean);
}

/** Todas as palavras procuradas estão no texto, em qualquer ordem ("boteco franca" acha "Boteco do França"). */
export function matchesWords(text: string, query: string): boolean {
  const plain = plainText(text);
  return wordsOf(query).every((word) => plain.includes(word));
}

/** Um pedaço do texto, e se ele é o que a pessoa procurou. */
export interface TextPart {
  readonly text: string;
  readonly match: boolean;
}

/** Corta o texto em pedaços, marcando a primeira vez que cada palavra procurada aparece, com os acentos no lugar. */
export function splitMatches(text: string, query: string): readonly TextPart[] {
  const letters = [...text];
  // Para cada letra do texto dobrado, a posição dela no original.
  const folded = letters.flatMap((letter, index) => [...fold(letter)].map((char) => ({ char, index })));
  const plain = folded.map((f) => f.char).join('');
  const marked = new Set<number>();
  for (const word of wordsOf(query)) {
    const start = plain.indexOf(word);
    if (start >= 0) folded.slice(start, start + word.length).forEach((f) => marked.add(f.index));
  }
  return letters.reduce<TextPart[]>((parts, letter, index) => {
    const match = marked.has(index);
    const last = parts.at(-1);
    if (last?.match === match) return [...parts.slice(0, -1), { text: last.text + letter, match }];
    return [...parts, { text: letter, match }];
  }, []);
}
