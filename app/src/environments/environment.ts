import type { Environment } from './environment.model';

/** Padrão: o catálogo semente, servido junto com o app (não depende da API no ar). */
export const environment: Environment = {
  production: false,
  catalogUrl: 'catalogo/salvador.json',
  apiUrl: null,
};
