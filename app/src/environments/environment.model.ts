/** Configuração por ambiente (trocada pelo angular.json em fileReplacements). */
export interface Environment {
  readonly production: boolean;
  /** De onde vem o catálogo: o JSON semente ou a API em Go (mesmo formato). */
  readonly catalogUrl: string;
}
