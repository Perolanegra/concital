/** Regra de domínio violada (dado inválido ao criar uma entidade). */
export class DomainError extends Error {
  override readonly name = 'DomainError';
}

/** Texto obrigatório: sem espaços nas pontas e não vazio. */
export function requiredText(value: string, field: string): string {
  const text = value.trim();
  if (!text) throw new DomainError(`${field} é obrigatório`);
  return text;
}

/** Texto opcional: vazio vira null. */
export function optionalText(value: string | null | undefined): string | null {
  const text = value?.trim();
  return text ? text : null;
}
