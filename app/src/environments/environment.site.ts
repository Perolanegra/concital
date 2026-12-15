import type { Environment } from './environment.model';

const API = 'https://concital.sacpp.site/api/v1';

/** O site publicado com a API no ar. As prévias de PR seguem no padrão (a semente), para não publicar relato de teste. */
export const environment: Environment = {
  production: true,
  catalogUrl: `${API}/catalog`,
  apiUrl: API,
};
