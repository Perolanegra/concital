/** Configuração por ambiente (trocada pelo angular.json em fileReplacements). */
export interface Environment {
  readonly production: boolean;
  /** De onde vem o catálogo: o JSON semente ou a API em Go (mesmo formato). */
  readonly catalogUrl: string;
  /** A API em Go; null quando não há API no ar: não dá para entrar nem publicar. */
  readonly apiUrl: string | null;
}
