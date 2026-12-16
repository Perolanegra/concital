import { NewReport, type NewReportProps, parsePrice } from './new-report';

const valid: NewReportProps = {
  place: { kind: 'new', name: 'Mar de Dentro' },
  neighborhood: ' Ribeira ',
  dish: { kind: 'new', name: 'Moqueca' },
  text: 'Veio fervendo.',
  rating: 5,
  price: '59,90',
};

describe('NewReport', () => {
  it('guarda o preço em centavos e o bairro, em lugar novo ou conhecido', () => {
    const report = NewReport.create(valid);
    expect(report.priceCents).toBe(5990);
    expect(report.neighborhood).toBe('Ribeira');
    expect(NewReport.create({ ...valid, place: { kind: 'known', id: 'piaui' } }).neighborhood).toBe('Ribeira');
    expect(NewReport.create({ ...valid, neighborhood: ' ' }).neighborhood).toBeNull();
  });

  it('sem prato, é um relato do lugar, sem preço', () => {
    expect(NewReport.create({ ...valid, dish: null }).priceCents).toBeNull();
  });

  it('diz o que falta, na língua de quem preenche', () => {
    expect(() => NewReport.create({ ...valid, place: null })).toThrow('Diga em que lugar foi.');
    expect(() => NewReport.create({ ...valid, rating: null })).toThrow('Dê uma nota de 1 a 5.');
    expect(() => NewReport.create({ ...valid, text: '  ' })).toThrow('Conte como foi');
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

  it.each(['abc', '0', '-5', '5,999', '99999'])('recusa %s', (text) => expect(() => parsePrice(text)).toThrow('Confira o preço'));
});
