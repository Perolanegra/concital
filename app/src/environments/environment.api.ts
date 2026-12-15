import type { Environment } from './environment.model';

/** `npm run start:api`: o catálogo vem da API em Go (o ng serve encaminha /api para localhost:8080). */
export const environment: Environment = {
  production: false,
  catalogUrl: 'api/v1/catalog',
  apiUrl: 'api/v1',
};
