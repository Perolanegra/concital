// npm run test:scripts — o conversor do CSV do catálogo.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCatalog, parseCsv, slug } from './seed-catalog.mjs';

const CSV = `Prato,Lugar,Carro-chefe,Relato,Listas
Lambreta,Piauí,TRUE,"Sinistra, muito boa.",Lambretas de Salvador
Caranguejo,Piauí,FALSE,"Disse ""ótimo"".",
Feijoada,Gilson's,TRUE,,`;

test('CSV com aspas, vírgula e aspas dobradas', () => {
  const rows = parseCsv(CSV);
  assert.equal(rows.length, 4);
  assert.equal(rows[1][3], 'Sinistra, muito boa.');
  assert.equal(rows[2][3], 'Disse "ótimo".');
});

test('lugares, pratos, listas e relatos; o que falta fica null', () => {
  const c = buildCatalog(parseCsv(CSV));
  assert.deepEqual(c.places.map((p) => p.id), ['piaui', 'gilson-s']);
  assert.equal(c.places[0].neighborhood, null);
  assert.equal(c.dishes[0].id, 'piaui--lambreta');
  assert.equal(c.dishes[0].signature, true);
  assert.deepEqual(c.lists, [{ id: 'lambretas-de-salvador', name: 'Lambretas de Salvador', description: null, dishIds: ['piaui--lambreta'] }]);
  assert.equal(c.dishes[0].reports[0].author, 'Equipe Concital');
  assert.deepEqual(c.dishes[2].reports, []); // sem relato no CSV, sem relato inventado
});

test('coluna faltando: erro claro', () => {
  assert.throws(() => buildCatalog(parseCsv('Prato,Lugar\nX,Y')), /coluna "Carro-chefe" não encontrada/);
});

test('slug sem acento', () => assert.equal(slug('Boteco da TêTê'), 'boteco-da-tete'));
