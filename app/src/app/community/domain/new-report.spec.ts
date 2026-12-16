import { NewReport, type NewReportProps, parsePrice, problemIn } from './new-report';

const valid: NewReportProps = {
  place: { kind: 'new', name: 'Mar de Dentro' },
  neighborhood: ' Ribeira ',
  experience: 'food',
  dish: { kind: 'new', name: 'Moqueca' },
  price: '59,90',
  text: 'Veio fervendo.',
  rating: 5,
};

describe('NewReport', () => {
  it('guarda o preço em centavos e o bairro, em lugar novo ou conhecido', () => {
    const report = NewReport.create(valid);
    expect(report.priceCents).toBe(5990);
    expect(report.neighborhood).toBe('Ribeira');
    expect(NewReport.create({ ...valid, place: { kind: 'known', id: 'piaui' } }).neighborhood).toBe('Ribeira');
    expect(NewReport.create({ ...valid, neighborhood: ' ' }).neighborhood).toBeNull();
  });

  it('só a experiência gastronômica tem prato e valor', () => {
    expect(NewReport.create({ ...valid, experience: 'service', price: 'abc' })).toMatchObject({ experience: 'service', dish: null, priceCents: null });
  });

  it('diz o que falta em cada pergunta, na língua de quem preenche', () => {
    expect(problemIn('place', { ...valid, place: null })).toBe('Diga em que lugar foi.');
    expect(problemIn('experience', { ...valid, experience: null })).toBe('Escolha o tipo da experiência.');
    expect(problemIn('experience', { ...valid, dish: null })).toBe('Diga qual foi o prato.');
    expect(problemIn('experience', { ...valid, price: 'abc' })).toContain('Confira o valor');
    expect(problemIn('experience', { ...valid, experience: 'custom', dish: null })).toBeNull();
    expect(problemIn('story', { ...valid, text: '  ' })).toContain('Conte como foi');
    expect(problemIn('rating', { ...valid, rating: null })).toBe('Dê uma nota de 1 a 5.');
    expect(() => NewReport.create({ ...valid, rating: null })).toThrow('Dê uma nota de 1 a 5.');
  });
});

describe('parsePrice', () => {
  it.each([
    ['', null],
    ['60', 6000],
    ['R$ 59,9', 5990],
    ['59.90', 5990],
    ['1.200', 120_000],
  ])('%s → %s', (text, cents) => expect(parsePrice(text)).toBe(cents));

  it.each(['abc', '0', '-5', '5,999', '99999'])('recusa %s', (text) => expect(parsePrice(text)).toBe('invalid'));
});
