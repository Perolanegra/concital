/** Saudação pela hora local: bom dia (5h–11h), boa tarde (12h–17h), boa noite (18h–4h). */
export type Salutation = 'Bom dia' | 'Boa tarde' | 'Boa noite';

export function salutationAt(date: Date): Salutation {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}
