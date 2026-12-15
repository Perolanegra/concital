import { salutationAt } from './salutation';

const at = (hour: number, minute = 0): Date => new Date(2026, 11, 15, hour, minute);

describe('salutationAt', () => {
  it('muda nas viradas de 5h, 12h e 18h', () => {
    expect(salutationAt(at(4, 59))).toBe('Boa noite');
    expect(salutationAt(at(5))).toBe('Bom dia');
    expect(salutationAt(at(11, 59))).toBe('Bom dia');
    expect(salutationAt(at(12))).toBe('Boa tarde');
    expect(salutationAt(at(17, 59))).toBe('Boa tarde');
    expect(salutationAt(at(18))).toBe('Boa noite');
    expect(salutationAt(at(0))).toBe('Boa noite');
  });
});
