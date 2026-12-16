/** Forma do JSON do catálogo (semente hoje, API em Go depois). Não use fora da infraestrutura. */
export interface ReportDto {
  id: string;
  text: string;
  author: string;
  stars: number;
  /** Ausentes na semente. */
  starred?: boolean;
  rating?: number | null;
  neighborhood?: string | null;
  /** ISO 8601; ausente ou null na semente. */
  createdAt?: string | null;
}

export interface PlaceDto {
  id: string;
  name: string;
  aliases: string[];
  neighborhood: string | null;
  address: string | null;
  payment: string | null;
  goodToKnow: string | null;
  /** Os relatos só do lugar; ausente na semente. */
  reports?: ReportDto[];
}

export interface DishDto {
  id: string;
  name: string;
  placeId: string;
  signature: boolean;
  priceApprox: string | null;
  portion: string | null;
  tags: string[];
  listIds: string[];
  reports: ReportDto[];
}

export interface DishListDto {
  id: string;
  name: string;
  description: string | null;
  dishIds: string[];
}

export interface CatalogDto {
  city: string;
  places: PlaceDto[];
  dishes: DishDto[];
  lists: DishListDto[];
}
