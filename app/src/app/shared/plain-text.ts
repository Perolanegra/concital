/** O texto para comparar: sem acento, sem pontuação e em minúsculas. */
export function plainText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .toLowerCase()
    .trim();
}

/** Todas as palavras procuradas estão no texto, em qualquer ordem ("boteco franca" acha "Boteco do França"). */
export function matchesWords(text: string, query: string): boolean {
  const plain = plainText(text);
  return plainText(query)
    .split(/\s+/)
    .every((word) => plain.includes(word));
}
