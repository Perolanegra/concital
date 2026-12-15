// Catálogo semente do app: docs/catalogo/salvador-pratos.csv → public/catalogo/salvador.json.
//   npm run seed
// Segue o modelo de dados do plano (Lugar, Prato, Relato, Lista). O que a planilha ainda não tem
// (bairro, endereço, pagamento, bom saber, preço, porção) fica null. O texto de cada prato vira o
// primeiro relato dele, assinado pela equipe. Quando o backend em Go existir, ele importa o mesmo CSV.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SOURCE = here('../../docs/catalogo/salvador-pratos.csv');
const TARGET = here('../public/catalogo/salvador.json');
const SEED_AUTHOR = 'Equipe Concital';

/** CSV com aspas (RFC 4180): campos entre aspas podem ter vírgula e "" vira ". */
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') row.push(field), (field = '');
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field), rows.push(row), (row = []), (field = '');
    } else field += c;
  }
  if (field || row.length) row.push(field), rows.push(row);
  return rows.filter((r) => r.some((v) => v.trim()));
}

export const slug = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Linhas da aba Pratos (Prato, Lugar, Carro-chefe, Relato, Listas) → catálogo. */
export function buildCatalog(rows) {
  const [head, ...body] = rows;
  const col = (name) => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`coluna "${name}" não encontrada no CSV (colunas: ${head.join(', ')})`);
    return i;
  };
  const [cDish, cPlace, cSig, cReport, cLists] = ['Prato', 'Lugar', 'Carro-chefe', 'Relato', 'Listas'].map(col);
  const places = new Map(), lists = new Map(), dishes = [];
  for (const r of body) {
    const placeName = r[cPlace].trim();
    const placeId = slug(placeName);
    if (!places.has(placeId))
      places.set(placeId, { id: placeId, name: placeName, aliases: [], neighborhood: null, address: null, payment: null, goodToKnow: null });
    const id = `${placeId}--${slug(r[cDish])}`;
    const listNames = r[cLists].split(/[;,]/).map((s) => s.trim()).filter(Boolean);
    for (const name of listNames) {
      const lid = slug(name);
      if (!lists.has(lid)) lists.set(lid, { id: lid, name, description: null, dishIds: [] });
      lists.get(lid).dishIds.push(id);
    }
    const text = r[cReport].trim();
    dishes.push({
      id,
      name: r[cDish].trim(),
      placeId,
      signature: r[cSig].trim().toUpperCase() === 'TRUE',
      priceApprox: null,
      portion: null,
      tags: [],
      listIds: listNames.map(slug),
      reports: text ? [{ id: `${id}--1`, text, author: SEED_AUTHOR, stars: 0 }] : [],
    });
  }
  return { city: 'Salvador', places: [...places.values()], dishes, lists: [...lists.values()] };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const catalog = buildCatalog(parseCsv(readFileSync(SOURCE, 'utf8').replace(/^﻿/, '')));
  mkdirSync(dirname(TARGET), { recursive: true });
  writeFileSync(TARGET, JSON.stringify(catalog, null, 2) + '\n');
  console.log(`catálogo: ${catalog.dishes.length} pratos, ${catalog.places.length} lugares, ${catalog.lists.length} listas → public/catalogo/salvador.json`);
}
